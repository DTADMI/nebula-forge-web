"use client";

import { useMemo } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
  useSuspenseQuery,
  type QueryKey,
} from "@tanstack/react-query";
import {
  DEFAULT_FEATURE_FLAGS,
  isFeatureEnabled,
  normalizeFlagId,
  type FeatureFlag,
} from "@/lib/feature-flags";
import { getDefaultUpcomingProjects } from "@/lib/projects";

export interface AdminSettings {
  siteName: string;
  contactEmail: string;
  language: string;
  rateLimit: string;
  sessionTimeout: string;
}

export interface AdminDashboardData {
  stats: {
    featureFlags: { total: number; enabled: number };
    projects: { total: number; enabled: number };
    cmsPages: number;
    openInquiries: number;
  };
  categoryStats: Array<{
    category: "core" | "project" | "admin" | "experimental";
    total: number;
    enabled: number;
  }>;
}

export interface CMSPage {
  id: string;
  slug: string;
  title: string;
  locale: string;
  published: boolean;
  updated_at: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}

export interface PartnerInquiry {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  company: string;
  partner_type: string;
  location: string | null;
  message: string | null;
  status: string;
  created_at: string;
}

const DEFAULT_SETTINGS: AdminSettings = {
  siteName: "Nebula Forge Digital Studio",
  contactEmail: "contact@nebulaforge.com",
  language: "English",
  rateLimit: "30",
  sessionTimeout: "24",
};

const queryKeys = {
  publicFeatureFlags: ["feature-flags", "public"] as const,
  adminDashboard: ["admin", "dashboard"] as const,
  adminFeatureFlags: ["admin", "feature-flags"] as const,
  adminSettings: ["admin", "settings"] as const,
  adminCms: ["admin", "cms"] as const,
  adminContactInquiries: ["admin", "inquiries", "contact"] as const,
  adminPartnerInquiries: ["admin", "inquiries", "partners"] as const,
};

async function requestJson<T>(input: string, init?: RequestInit): Promise<T> {
  const response = await fetch(input, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  const payload = (await response.json().catch(() => ({}))) as { error?: string };
  if (!response.ok) {
    throw new Error(payload.error || "Request failed.");
  }

  return payload as T;
}

function normalizeFlagRows(rows: Array<Partial<FeatureFlag> & Record<string, unknown>>) {
  const now = new Date().toISOString();
  const defaults = DEFAULT_FEATURE_FLAGS.map((flag) => ({
    ...flag,
    createdAt: now,
    updatedAt: now,
  }));

  const merged = new Map(defaults.map((flag) => [flag.id, flag]));
  for (const row of rows) {
    const id = normalizeFlagId(String(row.id ?? row.name ?? ""));
    if (!id) {
      continue;
    }

    const current = merged.get(id);
    merged.set(id, {
      id,
      name: String(row.name ?? current?.name ?? id),
      description: String(row.description ?? current?.description ?? ""),
      type: (row.type as FeatureFlag["type"]) ?? current?.type ?? "boolean",
      enabled: Boolean(row.enabled ?? current?.enabled ?? false),
      value: (row.value as FeatureFlag["value"]) ?? current?.value ?? true,
      category: (row.category as FeatureFlag["category"]) ?? current?.category ?? "core",
      createdAt: String(row.createdAt ?? row.created_at ?? current?.createdAt ?? now),
      updatedAt: String(row.updatedAt ?? row.updated_at ?? current?.updatedAt ?? now),
    });
  }

  return Object.fromEntries(Array.from(merged.values()).map((flag) => [flag.id, flag])) as Record<
    string,
    FeatureFlag
  >;
}

function updateFlagCache(
  queryClient: ReturnType<typeof useQueryClient>,
  queryKey: QueryKey,
  updater: (current: Record<string, FeatureFlag>) => Record<string, FeatureFlag>
) {
  queryClient.setQueryData<Record<string, FeatureFlag>>(queryKey, (current) =>
    updater(current ?? normalizeFlagRows([]))
  );
}

export function usePublicFeatureFlags() {
  return useQuery({
    queryKey: queryKeys.publicFeatureFlags,
    queryFn: async () => {
      const payload = await requestJson<{ flags: Array<Partial<FeatureFlag> & Record<string, unknown>> }>(
        "/api/feature-flags"
      );
      return normalizeFlagRows(payload.flags ?? []);
    },
    staleTime: 60_000,
  });
}

export function useFeatureFlags() {
  const query = usePublicFeatureFlags();

  return {
    flags: query.data ?? null,
    loading: query.isPending,
    error: query.error,
    check(flagId: string) {
      if (!query.data) {
        return false;
      }

      return isFeatureEnabled(query.data, flagId);
    },
  };
}

export function useAdminDashboard() {
  return useSuspenseQuery({
    queryKey: queryKeys.adminDashboard,
    queryFn: async () => requestJson<AdminDashboardData>("/api/admin/dashboard"),
    staleTime: 15_000,
  });
}

export function useAdminFeatureFlags() {
  return useSuspenseQuery({
    queryKey: queryKeys.adminFeatureFlags,
    queryFn: async () => {
      const payload = await requestJson<{ flags: Array<Partial<FeatureFlag> & Record<string, unknown>> }>(
        "/api/admin/feature-flags"
      );
      return normalizeFlagRows(payload.flags ?? []);
    },
    staleTime: 15_000,
  });
}

export function useToggleAdminFeatureFlag() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ flagId, enabled }: { flagId: string; enabled: boolean }) =>
      requestJson<{ success: boolean; flagId: string; enabled: boolean; updatedAt: string }>(
        "/api/admin/feature-flags",
        {
          method: "POST",
          body: JSON.stringify({ flagId, enabled }),
        }
      ),
    onMutate: async ({ flagId, enabled }) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: queryKeys.adminFeatureFlags }),
        queryClient.cancelQueries({ queryKey: queryKeys.publicFeatureFlags }),
      ]);

      const previousAdminFlags =
        queryClient.getQueryData<Record<string, FeatureFlag>>(queryKeys.adminFeatureFlags) ?? null;
      const previousPublicFlags =
        queryClient.getQueryData<Record<string, FeatureFlag>>(queryKeys.publicFeatureFlags) ?? null;
      const updatedAt = new Date().toISOString();

      updateFlagCache(queryClient, queryKeys.adminFeatureFlags, (current) => ({
        ...current,
        [flagId]: {
          ...(current[flagId] ?? normalizeFlagRows([])[flagId]),
          id: flagId,
          enabled,
          value: enabled,
          updatedAt,
        },
      }));

      updateFlagCache(queryClient, queryKeys.publicFeatureFlags, (current) => {
        if (!current[flagId]) {
          return current;
        }

        return {
          ...current,
          [flagId]: {
            ...current[flagId],
            enabled,
            value: enabled,
            updatedAt,
          },
        };
      });

      return { previousAdminFlags, previousPublicFlags };
    },
    onError: (_error, _variables, context) => {
      if (context?.previousAdminFlags) {
        queryClient.setQueryData(queryKeys.adminFeatureFlags, context.previousAdminFlags);
      }

      if (context?.previousPublicFlags) {
        queryClient.setQueryData(queryKeys.publicFeatureFlags, context.previousPublicFlags);
      }
    },
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.adminFeatureFlags }),
        queryClient.invalidateQueries({ queryKey: queryKeys.publicFeatureFlags }),
        queryClient.invalidateQueries({ queryKey: queryKeys.adminDashboard }),
      ]);
    },
  });
}

export function useAdminUpcomingProjects() {
  const featureFlagsQuery = useAdminFeatureFlags();

  const projects = useMemo(
    () =>
      getDefaultUpcomingProjects().map((project) => ({
        ...project,
        isActive: isFeatureEnabled(featureFlagsQuery.data, project.featureFlagId),
      })),
    [featureFlagsQuery.data]
  );

  return {
    ...featureFlagsQuery,
    projects,
  };
}

export function useAdminSettings() {
  return useSuspenseQuery({
    queryKey: queryKeys.adminSettings,
    queryFn: async () => {
      const payload = await requestJson<{ settings: AdminSettings }>("/api/admin/settings");
      return payload.settings ?? DEFAULT_SETTINGS;
    },
    staleTime: 15_000,
  });
}

export function useSaveAdminSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (settings: AdminSettings) =>
      requestJson<{ success: boolean; settings: AdminSettings }>("/api/admin/settings", {
        method: "POST",
        body: JSON.stringify(settings),
      }),
    onMutate: async (settings) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.adminSettings });
      const previousSettings =
        queryClient.getQueryData<AdminSettings>(queryKeys.adminSettings) ?? DEFAULT_SETTINGS;
      queryClient.setQueryData(queryKeys.adminSettings, settings);
      return { previousSettings };
    },
    onError: (_error, _variables, context) => {
      if (context?.previousSettings) {
        queryClient.setQueryData(queryKeys.adminSettings, context.previousSettings);
      }
    },
    onSuccess: (payload) => {
      queryClient.setQueryData(queryKeys.adminSettings, payload.settings);
    },
  });
}

export function useAdminCmsPages() {
  return useSuspenseQuery({
    queryKey: queryKeys.adminCms,
    queryFn: async () => {
      const payload = await requestJson<{ pages: CMSPage[] }>("/api/admin/cms");
      return payload.pages ?? [];
    },
    staleTime: 15_000,
  });
}

export function useAdminContactInquiries() {
  return useSuspenseQuery({
    queryKey: queryKeys.adminContactInquiries,
    queryFn: async () => {
      const payload = await requestJson<{ inquiries: ContactInquiry[] }>(
        "/api/admin/inquiries/contact"
      );
      return payload.inquiries ?? [];
    },
    staleTime: 15_000,
  });
}

export function useUpdateContactInquiryStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) =>
      requestJson<{ success: boolean; id: string; status: string }>(
        "/api/admin/inquiries/contact",
        {
          method: "PATCH",
          body: JSON.stringify({ id, status }),
        }
      ),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.adminContactInquiries });
      const previous =
        queryClient.getQueryData<ContactInquiry[]>(queryKeys.adminContactInquiries) ?? [];

      queryClient.setQueryData<ContactInquiry[]>(queryKeys.adminContactInquiries, (current = []) =>
        current.map((item) => (item.id === id ? { ...item, status } : item))
      );

      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.adminContactInquiries, context.previous);
      }
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.adminDashboard });
    },
  });
}

export function useAdminPartnerInquiries() {
  return useSuspenseQuery({
    queryKey: queryKeys.adminPartnerInquiries,
    queryFn: async () => {
      const payload = await requestJson<{ inquiries: PartnerInquiry[] }>(
        "/api/admin/inquiries/partners"
      );
      return payload.inquiries ?? [];
    },
    staleTime: 15_000,
  });
}

export function useUpdatePartnerInquiryStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) =>
      requestJson<{ success: boolean; id: string; status: string }>(
        "/api/admin/inquiries/partners",
        {
          method: "PATCH",
          body: JSON.stringify({ id, status }),
        }
      ),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.adminPartnerInquiries });
      const previous =
        queryClient.getQueryData<PartnerInquiry[]>(queryKeys.adminPartnerInquiries) ?? [];

      queryClient.setQueryData<PartnerInquiry[]>(queryKeys.adminPartnerInquiries, (current = []) =>
        current.map((item) => (item.id === id ? { ...item, status } : item))
      );

      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.adminPartnerInquiries, context.previous);
      }
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.adminDashboard });
    },
  });
}

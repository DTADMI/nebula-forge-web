import { createAdminClient } from "@/lib/supabase/admin";

export type FeatureFlagType = "boolean" | "percentage" | "user_list";

export interface FeatureFlag {
  id: string;
  name: string;
  description: string;
  type: FeatureFlagType;
  enabled: boolean;
  value: boolean | number | string[];
  createdAt: string;
  updatedAt: string;
  category: "core" | "project" | "admin" | "experimental";
}

interface FeatureFlagRow {
  id?: string;
  name: string;
  description?: string | null;
  type?: string;
  enabled?: boolean;
  value?: unknown;
  category?: string | null;
  created_at?: string;
  updated_at?: string;
}

export function normalizeFlagId(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, "_");
}

function rowToFlag(row: FeatureFlagRow): FeatureFlag {
  return {
    id: normalizeFlagId(row.id || row.name),
    name: row.name,
    description: row.description || "",
    type: (row.type as FeatureFlagType) || "boolean",
    enabled: row.enabled ?? true,
    value: (row.value as boolean | number | string[]) ?? true,
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || new Date().toISOString(),
    category: (row.category as FeatureFlag["category"]) || "core",
  };
}

export const DEFAULT_FEATURE_FLAGS: Omit<FeatureFlag, "createdAt" | "updatedAt">[] = [
  {
    id: "home_page",
    name: "Home Page",
    description: "Public home page with company and product overview",
    type: "boolean",
    enabled: true,
    value: true,
    category: "core",
  },
  {
    id: "about_page",
    name: "About Page",
    description: "Public about page with company story and team",
    type: "boolean",
    enabled: true,
    value: true,
    category: "core",
  },
  {
    id: "contact_page",
    name: "Contact Page",
    description: "Public contact page with support and inquiry channels",
    type: "boolean",
    enabled: true,
    value: true,
    category: "core",
  },
  {
    id: "careers_page",
    name: "Careers Page",
    description: "Public careers page with job listings and application intake",
    type: "boolean",
    enabled: false,
    value: false,
    category: "core",
  },
  {
    id: "partners_page",
    name: "Partners Page",
    description: "Public partners page and inquiry form",
    type: "boolean",
    enabled: true,
    value: true,
    category: "core",
  },
  {
    id: "blog_page",
    name: "Blog Page",
    description: "Public blog page and articles",
    type: "boolean",
    enabled: true,
    value: true,
    category: "core",
  },
  {
    id: "upcoming_page",
    name: "Upcoming Projects Page",
    description: "Public upcoming projects page",
    type: "boolean",
    enabled: true,
    value: true,
    category: "core",
  },
  {
    id: "dark_mode",
    name: "Dark Mode",
    description: "Dark theme support",
    type: "boolean",
    enabled: true,
    value: true,
    category: "core",
  },
  {
    id: "project_questhunt",
    name: "QuestHunt Project",
    description: "Display QuestHunt in the product showcase",
    type: "boolean",
    enabled: true,
    value: true,
    category: "project",
  },
  {
    id: "project_storyforge",
    name: "StoryForge Project",
    description: "Display StoryForge as an upcoming project",
    type: "boolean",
    enabled: false,
    value: false,
    category: "project",
  },
  {
    id: "project_librakeeper",
    name: "LibraKeeper Project",
    description: "Display LibraKeeper as an upcoming project",
    type: "boolean",
    enabled: false,
    value: false,
    category: "project",
  },
  {
    id: "project_velvetgalaxy",
    name: "VelvetGalaxy Project",
    description: "Display VelvetGalaxy as an upcoming project",
    type: "boolean",
    enabled: false,
    value: false,
    category: "project",
  },
  {
    id: "project_ascentlegacy",
    name: "AscentLegacy Project",
    description: "Display AscentLegacy as an upcoming project",
    type: "boolean",
    enabled: false,
    value: false,
    category: "project",
  },
  {
    id: "project_gamehub",
    name: "GameHub Project",
    description: "Display GameHub as an upcoming project",
    type: "boolean",
    enabled: false,
    value: false,
    category: "project",
  },
  {
    id: "admin_dashboard",
    name: "Admin Dashboard",
    description: "Administrative control panel",
    type: "boolean",
    enabled: true,
    value: true,
    category: "admin",
  },
  {
    id: "admin_feature_flags",
    name: "Admin Feature Flags Management",
    description: "Manage feature flags from admin dashboard",
    type: "boolean",
    enabled: true,
    value: true,
    category: "admin",
  },
  {
    id: "admin_cms",
    name: "Admin CMS",
    description: "Content management system for page content",
    type: "boolean",
    enabled: true,
    value: true,
    category: "admin",
  },
  {
    id: "admin_analytics",
    name: "Admin Analytics",
    description: "Usage and engagement analytics dashboard",
    type: "boolean",
    enabled: false,
    value: false,
    category: "admin",
  },
  {
    id: "admin_settings",
    name: "Admin Settings",
    description: "Admin settings panel for site configuration",
    type: "boolean",
    enabled: true,
    value: true,
    category: "admin",
  },
  {
    id: "i18n_french",
    name: "French Language Support",
    description: "Enable French language translations and locale switcher",
    type: "boolean",
    enabled: true,
    value: true,
    category: "core",
  },
  {
    id: "i18n_extended_locales",
    name: "Extended Locale Support",
    description: "Enable additional language support beyond EN/FR",
    type: "boolean",
    enabled: false,
    value: false,
    category: "experimental",
  },
  {
    id: "newsletter_signup",
    name: "Newsletter Signup",
    description: "Public newsletter signup panel",
    type: "boolean",
    enabled: false,
    value: false,
    category: "experimental",
  },
  {
    id: "sponsors_page",
    name: "Sponsors Page",
    description: "Public sponsors and partners showcase page",
    type: "boolean",
    enabled: false,
    value: false,
    category: "experimental",
  },
];

const memoryFlags: Record<string, FeatureFlag> = {};
let lastFetch = 0;
const CACHE_TTL = 30_000; // 30 seconds

function getFlagsFromMemory(): Record<string, FeatureFlag> {
  if (Object.keys(memoryFlags).length > 0) return memoryFlags;

  const now = new Date().toISOString();
  for (const flag of DEFAULT_FEATURE_FLAGS) {
    memoryFlags[flag.id] = {
      ...flag,
      createdAt: now,
      updatedAt: now,
    };
  }
  return memoryFlags;
}

export async function getFeatureFlags(): Promise<Record<string, FeatureFlag>> {
  // Return cached flags if within TTL
  if (Object.keys(memoryFlags).length > 0 && Date.now() - lastFetch < CACHE_TTL) {
    return memoryFlags;
  }

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("feature_flags")
      .select("*")
      .order("category", { ascending: true });

    if (error || !data || data.length === 0) {
      lastFetch = Date.now();
      return getFlagsFromMemory();
    }

    const flags: Record<string, FeatureFlag> = {};
    for (const row of data) {
      const flag = rowToFlag(row as FeatureFlagRow);
      flags[flag.id] = flag;
    }

    const resolved = Object.keys(flags).length > 0 ? flags : getFlagsFromMemory();
    lastFetch = Date.now();
    return resolved;
  } catch {
    lastFetch = Date.now();
    return getFlagsFromMemory();
  }
}

export function invalidateFeatureFlagsCache() {
  for (const key of Object.keys(memoryFlags)) {
    delete memoryFlags[key];
  }
  lastFetch = 0;
}

export function isFeatureEnabled(
  flags: Record<string, FeatureFlag>,
  flagId: string
): boolean {
  const normalizedId = normalizeFlagId(flagId);
  const flag = flags[normalizedId];
  if (!flag) return false;
  if (!flag.enabled) return false;
  if (flag.type === "boolean") return Boolean(flag.value);
  return true;
}

const ALIASES: Record<string, string> = {
  hiring_portal: "careers_page",
  partners: "partners_page",
  blog: "blog_page",
};

export function resolveFlagId(flagId: string): string {
  const normalized = normalizeFlagId(flagId);
  return ALIASES[normalized] || normalized;
}

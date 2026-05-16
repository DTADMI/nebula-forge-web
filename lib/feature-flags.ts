import { createAdminClient } from "@/lib/supabase/admin";

const REDIS_TIMEOUT_MS = 2000;
const REDIS_FAILURE_COOLDOWN_MS = 30_000;
const REDIS_DISABLED = process.env.FEATURE_FLAGS_DISABLE_REDIS === "1";

let redisUnavailableUntil = 0;

// Feature flag types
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

function normalizeFlagId(value: string) {
  return value.trim().toLowerCase().replace(/\\s+/g, "_");
}

// Default feature flags
export const DEFAULT_FEATURE_FLAGS: Omit<FeatureFlag, "createdAt" | "updatedAt">[] = [
  // Core features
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

  // Project feature flags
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

  // Admin features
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

  // Experimental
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

// In-memory cache fallback
const memoryFlags: Record<string, FeatureFlag> = {};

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
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("feature_flags")
      .select("*")
      .order("category", { ascending: true });

    if (error || !data || data.length === 0) {
      return getFlagsFromMemory();
    }

    const flags: Record<string, FeatureFlag> = {};
    for (const row of data) {
      const normalizedId = normalizeFlagId(row.id || row.name);
      flags[normalizedId] = {
        id: normalizedId,
        name: row.name,
        description: row.description || "",
        type: row.type || "boolean",
        enabled: row.enabled ?? true,
        value: row.value ?? true,
        createdAt: row.created_at || new Date().toISOString(),
        updatedAt: row.updated_at || new Date().toISOString(),
        category: row.category || "core",
      };
    }

    return Object.keys(flags).length > 0 ? flags : getFlagsFromMemory();
  } catch {
    return getFlagsFromMemory();
  }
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

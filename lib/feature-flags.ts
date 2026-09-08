export type FeatureFlagType = "boolean";

export interface FeatureFlag {
  id: string;
  name: string;
  description: string;
  type: FeatureFlagType;
  enabled: boolean;
  value: boolean;
  createdAt: string;
  updatedAt: string;
  category: "core" | "project" | "experimental";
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
    enabled: true,
    value: true,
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
    enabled: true,
    value: true,
    category: "project",
  },
  {
    id: "project_librakeeper",
    name: "LibraKeeper Project",
    description: "Display LibraKeeper as an upcoming project",
    type: "boolean",
    enabled: true,
    value: true,
    category: "project",
  },
  {
    id: "project_velvetgalaxy",
    name: "VelvetGalaxy Project",
    description: "Display VelvetGalaxy as an upcoming project",
    type: "boolean",
    enabled: true,
    value: true,
    category: "project",
  },
  {
    id: "project_glyphweaver",
    name: "Glyph Weaver Project",
    description: "Display Glyph Weaver as an upcoming project",
    type: "boolean",
    enabled: true,
    value: true,
    category: "project",
  },
  {
    id: "project_ascentlegacy",
    name: "AscentLegacy Project",
    description: "Display AscentLegacy as an upcoming project",
    type: "boolean",
    enabled: true,
    value: true,
    category: "project",
  },
  {
    id: "project_gamehub",
    name: "GameHub Project",
    description: "Display GameHub as an upcoming project",
    type: "boolean",
    enabled: true,
    value: true,
    category: "project",
  },
  {
    id: "project_questhuntmobile",
    name: "QuestHunt Mobile Project",
    description: "Display QuestHunt Mobile as an upcoming project",
    type: "boolean",
    enabled: true,
    value: true,
    category: "project",
  },
  {
    id: "project_collectometal",
    name: "Collectometal Project",
    description: "Display Collectometal as an upcoming project",
    type: "boolean",
    enabled: true,
    value: true,
    category: "project",
  },
  {
    id: "project_pi-studio",
    name: "Pi Studio Project",
    description: "Display Pi Studio in the product showcase",
    type: "boolean",
    enabled: true,
    value: true,
    category: "project",
  },
  {
    id: "project_vidnexusdesktop",
    name: "VidNexus Desktop Project",
    description: "Display VidNexus Desktop as a project",
    type: "boolean",
    enabled: true,
    value: true,
    category: "project",
  },
  {
    id: "project_captionforge",
    name: "CaptionForge Project",
    description: "Display CaptionForge as a project",
    type: "boolean",
    enabled: true,
    value: true,
    category: "project",
  },
  {
    id: "project_capitalcompass",
    name: "CapitalCompass Project",
    description: "Display CapitalCompass as a scaffolded local tool",
    type: "boolean",
    enabled: true,
    value: true,
    category: "project",
  },
  {
    id: "project_chordweaver",
    name: "Chord Weaver Project",
    description: "Display Chord Weaver as a scaffolded local tool",
    type: "boolean",
    enabled: true,
    value: true,
    category: "project",
  },
  {
    id: "project_fiscalcompass",
    name: "FiscalCompass Project",
    description: "Display FiscalCompass as a scaffolded local tool",
    type: "boolean",
    enabled: true,
    value: true,
    category: "project",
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
    enabled: true,
    value: true,
    category: "experimental",
  },
  {
    id: "sponsors_page",
    name: "Sponsors Page",
    description: "Public sponsors and partners showcase page",
    type: "boolean",
    enabled: true,
    value: true,
    category: "experimental",
  },
  {
    id: "simulator_page",
    name: "Economic Redistribution Simulator",
    description: "Interactive wealth redistribution simulator for Quebec/Canada",
    type: "boolean",
    enabled: true,
    value: true,
    category: "experimental",
  },
];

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
  return getFlagsFromMemory();
}

export function isFeatureEnabled(
  flags: Record<string, FeatureFlag>,
  flagId: string
): boolean {
  const normalizedId = resolveFlagId(flagId);
  const flag = flags[normalizedId];
  if (!flag) return false;
  if (!flag.enabled) return false;
  if (flag.type === "boolean") return Boolean(flag.value);
  return true;
}

export function resolveFlagId(flagId: string): string {
  const normalized = flagId.trim().toLowerCase().replace(/\s+/g, "_");
  const aliases: Record<string, string> = {
    hiring_portal: "careers_page",
    partners: "partners_page",
    blog: "blog_page",
  };
  return aliases[normalized] || normalized;
}

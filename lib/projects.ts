export interface UpcomingProject {
  id: string;
  name: string;
  slug: string;
  description: string;
  longDescription: string;
  status: "planning" | "development" | "beta" | "launched";
  category: string;
  features: string[];
  technologies: string[];
  links?: { label: string; url: string }[];
  featureFlagId: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export const UPCOMING_PROJECTS_DEFAULTS: Omit<UpcomingProject, "createdAt" | "updatedAt">[] = [
  {
    id: "questhunt",
    name: "QuestHunt",
    slug: "questhunt",
    description: "Transforms traditional geocaching into an engaging, social, and gamified experience through a sophisticated three-tier quest type system supporting virtual, physical, and hybrid experiences.",
    longDescription: "QuestHunt is our flagship product, transforming geocaching into a gamified adventure platform. Players explore Montreal through interactive quests, solving puzzles at real-world locations. Available on web and mobile.",
    status: "launched",
    category: "Gaming & Exploration",
    features: ["Virtual Quests", "Physical Geocaching", "Puzzle Waypoints", "Leaderboards", "Subscription Tiers", "GPS Verification"],
    technologies: ["Next.js", "Supabase", "Expo", "MapLibre", "Stripe"],
    links: [{ label: "Visit QuestHunt", url: "https://questhunt.app" }],
    featureFlagId: "project_questhunt",
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "storyforge",
    name: "StoryForge",
    slug: "storyforge",
    description: "Content authoring platform for immersive, interactive stories with rich media, branching narratives, and collaborative editing.",
    longDescription: "StoryForge empowers creators to build immersive interactive narratives with branching storylines, rich media integration, and collaborative editing tools. Designed for authors, game designers, and content studios.",
    status: "development",
    category: "Content Creation",
    features: ["Branching Narratives", "Rich Media Support", "Collaborative Editing", "Export to Multiple Formats", "Version History"],
    technologies: ["Next.js", "Supabase", "Prisma", "TipTap"],
    featureFlagId: "project_storyforge",
    isActive: false,
    sortOrder: 2,
  },
  {
    id: "librakeeper",
    name: "LibraKeeper",
    slug: "librakeeper",
    description: "Financial management and bookkeeping platform for small businesses and freelancers, with multi-currency support and tax preparation tools.",
    longDescription: "LibraKeeper is a financial management platform designed for small businesses and freelancers. It offers multi-currency bookkeeping, invoice generation, expense tracking, and tax preparation assistance.",
    status: "planning",
    category: "Finance & Business",
    features: ["Multi-Currency", "Invoice Generation", "Expense Tracking", "Tax Preparation", "Financial Reports"],
    technologies: ["Next.js", "Prisma", "Supabase", "PostgreSQL"],
    featureFlagId: "project_librakeeper",
    isActive: false,
    sortOrder: 3,
  },
  {
    id: "velvetgalaxy",
    name: "VelvetGalaxy",
    slug: "velvetgalaxy",
    description: "Social network and marketplace for artists, creators, and collectors with integrated art showcase. Built with Next.js and Supabase.",
    longDescription: "VelvetGalaxy is a social network and marketplace designed for artists, creators, and collectors. It provides a platform for showcasing artwork, connecting with audiences, and transacting on creative works.",
    status: "planning",
    category: "Social & Marketplace",
    features: ["Art Showcase", "Creator Profiles", "Marketplace", "Social Feed", "Media Management"],
    technologies: ["Next.js", "Supabase", "Tailwind CSS"],
    featureFlagId: "project_velvetgalaxy",
    isActive: false,
    sortOrder: 4,
  },
  {
    id: "ascentlegacy",
    name: "AscentLegacy",
    slug: "ascentlegacy",
    description: "Worldbuilding and narrative platform exploring African civilizations, mythology, and cultural heritage through interactive digital experiences.",
    longDescription: "AscentLegacy is a worldbuilding and narrative platform that explores African civilizations, mythology, and cultural heritage. It creates interactive digital experiences that educate and inspire through immersive storytelling.",
    status: "planning",
    category: "Education & Culture",
    features: ["Interactive Narratives", "Cultural Heritage", "Educational Content", "Worldbuilding Tools"],
    technologies: ["Next.js", "WebGPU", "Supabase"],
    featureFlagId: "project_ascentlegacy",
    isActive: false,
    sortOrder: 5,
  },
  {
    id: "gamehub",
    name: "GameHub",
    slug: "gamehub",
    description: "WebGPU-powered gaming platform with a collection of casual and competitive browser games, leaderboards, and social features.",
    longDescription: "GameHub is a WebGPU-powered gaming platform offering a collection of casual and competitive browser games. Features include leaderboards, achievements, social play, and cross-device support.",
    status: "development",
    category: "Gaming & Technology",
    features: ["WebGPU Games", "Leaderboards", "Achievements", "Social Features", "Cross-Device"],
    technologies: ["Next.js", "WebGPU", "Turborepo", "Supabase"],
    featureFlagId: "project_gamehub",
    isActive: false,
    sortOrder: 6,
  },
];

export function getDefaultUpcomingProjects(): UpcomingProject[] {
  const now = new Date().toISOString();
  return UPCOMING_PROJECTS_DEFAULTS.map((p) => ({
    ...p,
    createdAt: now,
    updatedAt: now,
  }));
}

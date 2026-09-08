export interface UpcomingProject {
  id: string;
  name: string;
  slug: string;
  description: string;
  longDescription: string;
  status:
    | "alpha-live"
    | "active-development"
    | "pending-completion"
    | "early-stage"
    | "deployment-blocked"
    | "scaffolded-local"
    | "reference";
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
    description:
      "Gamified geocaching platform — virtual, physical, and hybrid quests. Explore cities through interactive adventures. Live in alpha.",
    longDescription:
      "QuestHunt transforms city exploration through gamified adventures. Players tackle virtual, physical, and hybrid quests — puzzles, GPS hunts, riddles, and cooperative challenges. Alpha live with active development: quest content, puzzle engine, mascot system, campaigns, and i18n (EN/FR). Built with Next.js 16, Supabase, Prisma, and WebGPU.",
    status: "alpha-live",
    category: "Gaming & Geolocation",
    features: [
      "Virtual & Physical Quests",
      "GPS & Geolocation",
      "Puzzle Engine",
      "Mascots & Rewards",
      "EN/FR Bilingual",
      "Campaigns & Events",
    ],
    technologies: ["Next.js 16", "Supabase", "Prisma", "PostGIS", "WebGPU", "Tailwind CSS 4"],
    links: [{ label: "Play QuestHunt", url: "https://questhunt.com" }],
    featureFlagId: "project_questhunt",
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "pi-studio",
    name: "Pi Studio",
    slug: "pi-studio",
    description:
      "Agent coding desktop experience — terminal-based AI coding assistant with skills, hooks, and extensible SDK. Active development.",
    longDescription:
      "Pi Studio is an agent desktop experience built around a terminal-based AI coding assistant. Features skills, hooks, extensions, MCP integration, session memory, and a plugin marketplace. Designed for developers who want AI-augmented workflows with full local control. Built with Rust (Tauri), TypeScript, and React.",
    status: "active-development",
    category: "Developer Tools",
    features: [
      "AI Coding Assistant",
      "Skill System",
      "Extension SDK",
      "Session Memory",
      "MCP Integration",
      "Plugin Marketplace",
    ],
    technologies: ["Rust", "Tauri", "TypeScript", "React", "Node.js"],
    featureFlagId: "project_pi-studio",
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "gamehub",
    name: "GameHub",
    slug: "gamehub",
    description:
      "WebGPU-powered gaming platform with 18 browser games — arcade, board games, 3D puzzles, point-and-click narratives, leaderboards.",
    longDescription:
      "GameHub is a WebGPU-powered gaming platform offering 18 browser games across genres: arcade classics, board games, 3D puzzle adventures, point-and-click narratives. Features global leaderboards, achievements, save/load, and full i18n (EN/FR). Built with Next.js, Three.js, and Supabase.",
    status: "pending-completion",
    category: "Gaming & Technology",
    features: [
      "18 Browser Games",
      "3D Puzzles (WebGPU)",
      "Leaderboards & Achievements",
      "Point-and-Click Adventures",
      "Save/Load System",
      "EN/FR Bilingual",
    ],
    technologies: ["Next.js", "Three.js", "WebGPU", "Supabase", "Canvas 2D"],
    featureFlagId: "project_gamehub",
    isActive: true,
    sortOrder: 3,
  },
  {
    id: "vidnexusdesktop",
    name: "VidNexus Desktop",
    slug: "vidnexus-desktop",
    description:
      "Cross-platform video and media downloader — YouTube, Vimeo, TikTok, SoundCloud. Desktop app with format selection and batch downloads.",
    longDescription:
      "VidNexus Desktop is a cross-platform video and media downloader supporting YouTube, Vimeo, TikTok, SoundCloud, and more. Features format selection, quality options, subtitle extraction, batch downloads, and a clean desktop UI. Built with Electron and React.",
    status: "active-development",
    category: "Media & Tools",
    features: [
      "Multi-Platform Support",
      "Format & Quality Selection",
      "Subtitle Extraction",
      "Batch Downloads",
      "Cross-Platform (Win/Mac/Linux)",
    ],
    technologies: ["Electron", "React", "TypeScript", "yt-dlp", "ffmpeg"],
    featureFlagId: "project_vidnexusdesktop",
    isActive: true,
    sortOrder: 4,
  },
  {
    id: "captionforge",
    name: "CaptionForge",
    slug: "captionforge",
    description:
      "AI subtitle generator using local Whisper + Vosk — fully offline, privacy-respecting. Generate, translate, and burn subtitles into video.",
    longDescription:
      "CaptionForge is a privacy-first AI subtitle generator running fully offline on your machine. Uses OpenAI Whisper and Vosk for speech recognition, supports 100+ languages, subtitle translation, and hard-burning subtitles into video files. No cloud — your media never leaves your computer.",
    status: "active-development",
    category: "AI & Media",
    features: [
      "Local Whisper + Vosk",
      "100+ Languages",
      "Subtitle Translation",
      "Hard-Burn to Video",
      "Fully Offline / Privacy",
      "SRT, VTT, ASS Export",
    ],
    technologies: ["Python", "Whisper", "Vosk", "ffmpeg", "Electron"],
    featureFlagId: "project_captionforge",
    isActive: true,
    sortOrder: 5,
  },
  {
    id: "storyforge",
    name: "StoryForge",
    slug: "storyforge",
    description:
      "Interactive narrative authoring platform — branching stories, rich media, collaborative editing. Pending completion.",
    longDescription:
      "StoryForge empowers creators to build immersive interactive narratives with branching storylines, rich media integration, and collaborative editing tools. Designed for authors, game designers, and content studios publishing interactive fiction and narrative games.",
    status: "pending-completion",
    category: "Content Creation",
    features: [
      "Branching Narratives",
      "Rich Media Support",
      "Collaborative Editing",
      "Export to Multiple Formats",
      "Version History",
    ],
    technologies: ["Next.js", "Supabase", "Prisma", "TipTap"],
    featureFlagId: "project_storyforge",
    isActive: false,
    sortOrder: 6,
  },
  {
    id: "librakeeper",
    name: "LibraKeeper",
    slug: "librakeeper",
    description:
      "Financial management platform for small businesses and freelancers — multi-currency bookkeeping, invoicing, tax prep. Pending completion.",
    longDescription:
      "LibraKeeper is a financial management platform for small businesses, freelancers, and independent workers. Multi-currency bookkeeping, invoice generation, expense tracking, and tax preparation assistance — designed for the self-employed economy.",
    status: "pending-completion",
    category: "Finance & Business",
    features: [
      "Multi-Currency Bookkeeping",
      "Invoice Generation",
      "Expense Tracking",
      "Tax Preparation",
      "Financial Reports",
    ],
    technologies: ["Next.js", "Prisma", "Supabase", "PostgreSQL"],
    featureFlagId: "project_librakeeper",
    isActive: false,
    sortOrder: 7,
  },
  {
    id: "velvetgalaxy",
    name: "VelvetGalaxy",
    slug: "velvetgalaxy",
    description:
      "Social network and creative marketplace for artists, creators, and collectors — showcase, connect, and transact. Pending completion.",
    longDescription:
      "VelvetGalaxy is a social network and marketplace built for artists, creators, and collectors. Showcase creative work, connect with audiences, build a following, and transact on original art and digital creations. Integrated media management and social discovery.",
    status: "pending-completion",
    category: "Social & Marketplace",
    features: [
      "Art Showcase & Portfolios",
      "Creator Discovery",
      "Marketplace with Escrow",
      "Social Feed & Community",
      "Media CDN",
    ],
    technologies: ["Next.js", "Supabase", "Prisma", "Stripe Connect", "Tailwind CSS"],
    featureFlagId: "project_velvetgalaxy",
    isActive: false,
    sortOrder: 8,
  },
  {
    id: "questhuntmobile",
    name: "QuestHunt Mobile",
    slug: "questhunt-mobile",
    description:
      "Native mobile companion for QuestHunt built with Expo — iOS and Android. Deployment blocked on app store enrollments.",
    longDescription:
      "QuestHunt Mobile is the native mobile companion for the QuestHunt platform, built with Expo (React Native). GPS integration, offline mode, push notifications, camera — bringing gamified geocaching adventures to iOS and Android. Deployment currently blocked pending App Store and Google Play enrollments.",
    status: "deployment-blocked",
    category: "Gaming & Mobile",
    features: [
      "Native GPS & Maps",
      "Offline Mode",
      "Push Notifications",
      "Camera AR Integration",
      "iOS + Android",
    ],
    technologies: ["Expo", "React Native", "Supabase", "MapLibre", "TypeScript"],
    featureFlagId: "project_questhuntmobile",
    isActive: false,
    sortOrder: 9,
  },
  {
    id: "ascentlegacy",
    name: "AscentLegacy",
    slug: "ascentlegacy",
    description:
      "Genealogy, family tree, and worldbuilding platform exploring African civilizations — interactive narratives, cultural heritage. Early stage.",
    longDescription:
      "AscentLegacy combines genealogy, family tree building, and worldbuilding to explore African civilizations, mythology, and cultural heritage through interactive digital experiences. Educational content, narrative tools, and cultural preservation — early-stage research and prototyping.",
    status: "early-stage",
    category: "Education & Culture",
    features: [
      "Family Tree Builder",
      "Cultural Heritage Content",
      "Interactive Narratives",
      "Genealogy Research Tools",
      "Worldbuilding Engine",
    ],
    technologies: ["Next.js", "Prisma", "Supabase", "PostgreSQL"],
    featureFlagId: "project_ascentlegacy",
    isActive: false,
    sortOrder: 10,
  },
  {
    id: "glyphweaver",
    name: "Glyph Weaver",
    slug: "glyphweaver",
    description:
      "Drawing-based spell glyph crafting — draw magical seals that compile into animated spell effects. Early stage.",
    longDescription:
      "Glyph Weaver is a spell glyph crafting platform where users draw magical seals (rings, sigils, marks) on a canvas that compile into animated spell effects with particle systems. Inspired by atelier magical traditions — combines freehand drawing with interactive visual effects. Early-stage prototyping.",
    status: "early-stage",
    category: "Creative Tools",
    features: [
      "Freehand Glyph Drawing",
      "5 Element System",
      "Animated Particle Effects",
      "Glyph Recognition",
      "Spell Library",
    ],
    technologies: ["Next.js", "Canvas 2D", "TypeScript", "WebGL"],
    featureFlagId: "project_glyphweaver",
    isActive: false,
    sortOrder: 11,
  },
  {
    id: "collectometal",
    name: "Collectometal",
    slug: "collectometal",
    description:
      "Metal music collection tracker — catalog vinyl, CD, cassette, and digital with Discogs integration. Early stage.",
    longDescription:
      "Collectometal is a collection tracker for metal music enthusiasts. Catalog and organize vinyl, CD, cassette, and digital releases with rich metadata, album art, Discogs integration, wantlists, and collection statistics. Early-stage prototyping.",
    status: "early-stage",
    category: "Lifestyle & Hobbies",
    features: [
      "Collection Cataloging",
      "Discogs Integration",
      "Album Art Gallery",
      "Wantlist Management",
      "Collection Statistics",
    ],
    technologies: ["Next.js", "Supabase", "Discogs API", "Tailwind CSS"],
    featureFlagId: "project_collectometal",
    isActive: false,
    sortOrder: 12,
  },
  {
    id: "capitalcompass",
    name: "CapitalCompass",
    slug: "capitalcompass",
    description:
      "Personal AI investment portfolio tracker — scaffolded local tool, personal use. Not a public product.",
    longDescription:
      "CapitalCompass is a personal AI-assisted investment portfolio tracker. Scaffolded June 2026 as a local-only personal-use tool — not intended as a public product or commercial service. Tracks holdings, analyzes performance, and experiments with AI-driven insights.",
    status: "scaffolded-local",
    category: "Personal Tools",
    features: ["Portfolio Tracking", "Performance Analysis", "AI Insights (experimental)"],
    technologies: ["Next.js", "TypeScript", "SQLite"],
    featureFlagId: "project_capitalcompass",
    isActive: false,
    sortOrder: 13,
  },
  {
    id: "chordweaver",
    name: "Chord Weaver",
    slug: "chordweaver",
    description:
      "Bidirectional chord/song/audio converter — scaffolded local tool, personal use. Not a public product.",
    longDescription:
      "Chord Weaver is a bidirectional music tool that converts between chord progressions, song structures, and audio formats. Scaffolded June 2026 as a local-only personal-use tool — not intended as a public product or commercial service.",
    status: "scaffolded-local",
    category: "Personal Tools",
    features: ["Chord Detection", "Song-to-Audio Conversion", "Progression Analysis"],
    technologies: ["Next.js", "TypeScript", "Web Audio API"],
    featureFlagId: "project_chordweaver",
    isActive: false,
    sortOrder: 14,
  },
  {
    id: "fiscalcompass",
    name: "FiscalCompass",
    slug: "fiscalcompass",
    description:
      "Personal financial planning assistant — scaffolded local tool, personal use. Not a public product.",
    longDescription:
      "FiscalCompass is a personal financial planning assistant for budget tracking, goal setting, and expense management. Scaffolded June 2026 as a local-only personal-use tool — not intended as a public product or commercial service.",
    status: "scaffolded-local",
    category: "Personal Tools",
    features: ["Budget Tracking", "Goal Planning", "Expense Management"],
    technologies: ["Next.js", "TypeScript", "SQLite"],
    featureFlagId: "project_fiscalcompass",
    isActive: false,
    sortOrder: 15,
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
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
      "Gamified geocaching platform - virtual, physical, and hybrid quests. Explore cities through interactive adventures. Live in alpha.",
    longDescription:
      "QuestHunt transforms city exploration through gamified adventures. Players tackle virtual, physical, and hybrid quests - puzzles, GPS hunts, riddles, and cooperative challenges. Alpha live with active development: quest content, puzzle engine, mascot system, campaigns, and i18n (EN/FR). Built with Next.js 16, Supabase, Prisma, and WebGPU.",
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
    links: [{ label: "Play QuestHunt", url: "https://questhunt.app" }],
    featureFlagId: "project_questhunt",
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "pi-studio",
    name: "Pi Studio",
    slug: "pi-studio",
    description:
      "Agent coding desktop experience - terminal-based AI coding assistant with skills, hooks, and extensible SDK. Local-only, potentially open-source in the future.",
    longDescription:
      "Pi Studio is a local-first agent desktop experience built around a terminal-based AI coding assistant. Features skills, hooks, extensions, MCP integration, session memory, and a plugin marketplace. Designed for developers who want AI-augmented workflows with full local control - no telemetry, and nothing is sent unless you configure a model provider. May be released as open-source in the future. Built with Rust (Tauri), TypeScript, and React.",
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
      "WebGPU-powered gaming platform with 24 browser games - arcade, board games, 3D puzzles, point-and-click narratives, leaderboards.",
    longDescription:
      "GameHub is a WebGPU-powered gaming platform offering 24 browser games across genres: arcade classics, board games, 3D puzzle adventures, point-and-click narratives. Features global leaderboards, achievements, save/load, and full i18n (EN/FR). Built with Next.js, Three.js, and Supabase.",
    status: "pending-completion",
    category: "Gaming & Technology",
    features: [
      "24 Browser Games",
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
    id: "captionforge",
    name: "CaptionForge",
    slug: "captionforge",
    description:
      "AI subtitle generator running on your own machine with Whisper + Vosk - local-first, privacy-respecting personal tool. Generate, translate, and burn subtitles into video.",
    longDescription:
      "CaptionForge is a privacy-respecting AI subtitle generator that runs on your machine. It uses OpenAI Whisper and Vosk for speech recognition, supports 100+ languages, subtitle translation, and hard-burning subtitles into video files. Transcription happens locally and nothing is uploaded by default.",
    status: "active-development",
    category: "AI & Media",
    features: [
      "Local Whisper + Vosk",
      "100+ Languages",
      "Subtitle Translation",
      "Hard-Burn to Video",
      "Local by Default",
      "SRT, VTT, ASS Export",
    ],
    technologies: ["Python", "Whisper", "Vosk", "ffmpeg", "Tauri"],
    featureFlagId: "project_captionforge",
    isActive: true,
    sortOrder: 5,
  },
  {
    id: "storyforge",
    name: "StoryForge",
    slug: "storyforge",
    description:
      "Interactive narrative authoring platform - branching stories, rich media, collaborative editing. Pending completion.",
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
      "Financial management platform for small businesses and freelancers - multi-currency bookkeeping, invoicing, tax prep. Pending completion.",
    longDescription:
      "LibraKeeper is a financial management platform for small businesses, freelancers, and independent workers. Multi-currency bookkeeping, invoice generation, expense tracking, and tax preparation assistance - designed for the self-employed economy.",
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
      "Social network and creative marketplace for artists, creators, and collectors - showcase, connect, and transact. Pending completion.",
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
      "Native mobile companion for QuestHunt built with Expo - iOS and Android. Deployment blocked on app store enrollments.",
    longDescription:
      "QuestHunt Mobile is the native mobile companion for the QuestHunt platform, built with Expo (React Native). GPS integration, offline mode, push notifications, camera - bringing gamified geocaching adventures to iOS and Android. Deployment currently blocked pending App Store and Google Play enrollments.",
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
      "Genealogy, family tree, and worldbuilding platform exploring African civilizations - interactive narratives, cultural heritage. Live at ascentlegacy.org.",
    longDescription:
      "AscentLegacy combines genealogy, family tree building, and worldbuilding to explore African civilizations, mythology, and cultural heritage through interactive digital experiences: family trees, ancestral titles, historical events, endangered languages, educational content and narrative tools. Live at ascentlegacy.org.",
    status: "alpha-live",
    category: "Education & Culture",
    features: [
      "Family Tree Builder",
      "Cultural Heritage Content",
      "Interactive Narratives",
      "Genealogy Research Tools",
      "Worldbuilding Engine",
    ],
    technologies: ["Next.js", "Prisma", "Supabase", "PostgreSQL"],
    links: [{ label: "Explore Ascent Legacy", url: "https://www.ascentlegacy.ca" }],
    featureFlagId: "project_ascentlegacy",
    isActive: true,
    sortOrder: 10,
  },
  {
    id: "glyphweaver",
    name: "Glyph Weaver",
    slug: "glyphweaver",
    description:
      "Drawing-based spell glyph crafting - draw magical seals that compile into animated spell effects. Public WIP.",
    longDescription:
      "Glyph Weaver is a spell glyph crafting platform where users draw magical seals (rings, sigils, marks) on a canvas that compile into animated spell effects with particle systems. Inspired by atelier magical traditions - combines freehand drawing with interactive visual effects. Public work-in-progress.",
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
      "Metal music collection tracker - catalog vinyl, CD, cassette, and digital with Discogs integration. Early stage.",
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
    id: "chordweaver",
    name: "Chord Weaver",
    slug: "chordweaver",
    description:
      "Bidirectional chord/song/audio converter - public work-in-progress.",
    longDescription:
      "Chord Weaver is a bidirectional music tool that converts between chord progressions, song structures, and audio formats. Public work-in-progress project.",
    status: "early-stage",
    category: "Creative Tools",
    features: ["Chord Detection", "Song-to-Audio Conversion", "Progression Analysis"],
    technologies: ["Next.js", "TypeScript", "Web Audio API"],
    featureFlagId: "project_chordweaver",
    isActive: false,
    sortOrder: 14,
  },
  {
    id: "claimcompass",
    name: "Claim Compass",
    slug: "claimcompass",
    description:
      "Class action lawsuit tracker - local-only desktop tool for monitoring and managing class action claims. Personal use only.",
    longDescription:
      "Claim Compass is a local-only desktop tool for tracking class action lawsuits and managing claims. Monitors settlement deadlines, claim forms, compensation eligibility, and documentation - all stored locally. Not a public product or commercial service.",
    status: "scaffolded-local",
    category: "Personal Tools",
    features: [
      "Claim Tracking",
      "Deadline Monitoring",
      "Document Management",
      "Local-First Storage",
    ],
    technologies: ["Next.js", "TypeScript", "SQLite"],
    featureFlagId: "project_claimcompass",
    isActive: false,
    sortOrder: 15,
  },
  {
    id: "capitalcompass",
    name: "Capital Compass",
    slug: "capitalcompass",
    description:
      "Personal AI investment portfolio tracker - local-only tool for monitoring investments and analyzing performance. Not a public product.",
    longDescription:
      "Capital Compass is a local-only personal investment portfolio tracker with AI-powered analysis. Tracks stocks, ETFs, crypto, and other assets with performance metrics and portfolio visualization - all stored locally. Not intended as a public product or commercial service.",
    status: "scaffolded-local",
    category: "Personal Tools",
    features: [
      "Portfolio Tracking",
      "AI Performance Analysis",
      "Multi-Asset Support",
      "Local-First Privacy",
    ],
    technologies: ["Next.js", "TypeScript", "SQLite", "AI/LLM"],
    featureFlagId: "project_capitalcompass",
    isActive: false,
    sortOrder: 16,
  },
  {
    id: "fiscalcompass",
    name: "Fiscal Compass",
    slug: "fiscalcompass",
    description:
      "Personal financial planning assistant - local-only budgeting, forecasting, and financial health tracking. Not a public product.",
    longDescription:
      "Fiscal Compass is a local-only personal financial planning tool. Budgeting, expense tracking, financial forecasting, and savings goal planning - all data stored locally. Not intended as a public product or commercial service.",
    status: "scaffolded-local",
    category: "Personal Tools",
    features: [
      "Budgeting & Forecasting",
      "Expense Tracking",
      "Savings Goal Planning",
      "Local-First Privacy",
    ],
    technologies: ["Next.js", "TypeScript", "SQLite"],
    featureFlagId: "project_fiscalcompass",
    isActive: false,
    sortOrder: 17,
  },
  {
    id: "vidnexus-desktop",
    name: "VidNexus Desktop",
    slug: "vidnexus-desktop",
    description:
      "Cross-platform video/media downloader - local-only desktop tool. Supports YouTube, Vimeo, and other platforms.",
    longDescription:
      "VidNexus Desktop is a local-only cross-platform video and media downloader. Supports downloading from YouTube, Vimeo, and other media platforms with format conversion, playlist support, and batch downloading - all local, no cloud.",
    status: "active-development",
    category: "Media & Tools",
    features: [
      "Multi-Platform Downloads",
      "Format Conversion",
      "Playlist Support",
      "Batch Downloading",
      "Local-First",
    ],
    technologies: ["Tauri", "Rust", "TypeScript", "yt-dlp", "ffmpeg"],
    featureFlagId: "project_vidnexus",
    isActive: true,
    sortOrder: 18,
  },
  {
    id: "ducat",
    name: "Ducat",
    slug: "ducat",
    description:
      "Desktop invoice tracker - local-only tool for automatic categorization, price evolution analysis, and quality/price recommendations.",
    longDescription:
      "Ducat is a local-first desktop invoice tracker with automatic categorization, price evolution analysis, and quality/price recommendations. Single-user, no auth, no cloud - all data stored in local SQLite. Built with Tauri + React. Personal use tool.",
    status: "active-development",
    category: "Personal Tools",
    features: [
      "Invoice Tracking",
      "Automatic Categorization",
      "Price Evolution Analysis",
      "Quality/Price Recommendations",
      "Local SQLite Storage",
      "EN/FR Bilingual",
    ],
    technologies: ["Tauri 2", "Rust", "React 19", "TypeScript", "SQLite"],
    featureFlagId: "project_ducat",
    isActive: true,
    sortOrder: 19,
  },
  {
    id: "voxforge",
    name: "VoxForge",
    slug: "voxforge",
    description:
      "Universal text-to-speech platform - desktop, web, and browser extension. Reads text from any source using pluggable TTS backends. Personal use.",
    longDescription:
      "VoxForge is a universal text-to-speech platform available as desktop (Tauri), web (Next.js), and browser extension. Reads text from any source - URLs, PDFs, EPUBs, Kindle, DOCX, TXT, clipboard - using pluggable TTS backends (Edge TTS, Piper, OpenAI, ElevenLabs). Includes free content discovery. Personal use only.",
    status: "active-development",
    category: "AI & Media",
    features: [
      "Multi-Source Text Extraction",
      "Pluggable TTS Backends",
      "Desktop + Web + Extension",
      "Free Content Discovery",
      "Offline Mode (Piper)",
    ],
    technologies: ["Tauri 2", "Rust", "Next.js 16", "React 19", "TypeScript"],
    featureFlagId: "project_voxforge",
    isActive: true,
    sortOrder: 20,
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
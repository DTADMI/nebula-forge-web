"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles, Globe, Palette, Shield, Zap, Terminal } from "lucide-react";
import { useTranslation } from "@/lib/i18n/provider";
import { useFeatureFlags } from "@/lib/use-feature-flags";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { NewsletterForm } from "@/components/newsletter-form";

const PRODUCTS = [
  {
    name: "QuestHunt",
    descriptionKey: "home.portfolio.questhuntDesc",
    href: "https://questhunt.app",
    status: "alpha-live",
    icon: Globe,
    flagId: "project_questhunt",
    technologies: ["Next.js", "Expo", "Supabase", "MapLibre", "Stripe"],
  },
  {
    name: "Pi Studio",
    descriptionKey: "home.portfolio.pistudioDesc",
    status: "active-development",
    icon: Terminal,
    flagId: "project_pi-studio",
    technologies: ["Rust", "Tauri", "TypeScript", "React", "Node.js"],
  },
  {
    name: "GameHub",
    descriptionKey: "home.portfolio.gamehubDesc",
    status: "pending-completion",
    icon: Zap,
    flagId: "project_gamehub",
    technologies: ["Next.js", "WebGPU", "Three.js", "Supabase"],
  },
  {
    name: "VidNexus Desktop",
    descriptionKey: "home.portfolio.vidnexusDesc",
    status: "active-development",
    icon: Sparkles,
    flagId: "project_vidnexusdesktop",
    technologies: ["Electron", "React", "TypeScript", "yt-dlp", "ffmpeg"],
  },
  {
    name: "CaptionForge",
    descriptionKey: "home.portfolio.captionforgeDesc",
    status: "active-development",
    icon: Sparkles,
    flagId: "project_captionforge",
    technologies: ["Whisper", "Vosk", "Python", "ffmpeg", "Electron"],
  },
  {
    name: "StoryForge",
    descriptionKey: "home.portfolio.storyforgeDesc",
    status: "pending-completion",
    icon: Palette,
    flagId: "project_storyforge",
    technologies: ["Next.js", "Supabase", "Prisma", "TipTap"],
  },
  {
    name: "LibraKeeper",
    descriptionKey: "home.portfolio.librakeeperDesc",
    status: "pending-completion",
    icon: Shield,
    flagId: "project_librakeeper",
    technologies: ["Next.js", "Prisma", "Supabase", "PostgreSQL"],
  },
  {
    name: "VelvetGalaxy",
    descriptionKey: "home.portfolio.velvetgalaxyDesc",
    status: "pending-completion",
    icon: Sparkles,
    flagId: "project_velvetgalaxy",
    technologies: ["Next.js", "Supabase", "Prisma", "Stripe Connect"],
  },
  {
    name: "Glyph Weaver",
    descriptionKey: "home.portfolio.glyphweaverDesc",
    status: "early-stage",
    icon: Sparkles,
    flagId: "project_glyphweaver",
    technologies: ["Next.js", "Canvas 2D", "WebGL", "TypeScript"],
  },
  {
    name: "AscentLegacy",
    descriptionKey: "home.portfolio.ascentlegacyDesc",
    status: "early-stage",
    icon: Globe,
    flagId: "project_ascentlegacy",
    technologies: ["Next.js", "Prisma", "Supabase", "PostgreSQL"],
  },
  {
    name: "QuestHunt Mobile",
    descriptionKey: "home.portfolio.questhuntmobileDesc",
    status: "deployment-blocked",
    icon: Zap,
    flagId: "project_questhuntmobile",
    technologies: ["Expo", "React Native", "Supabase", "MapLibre", "TypeScript"],
  },
  {
    name: "Collectometal",
    descriptionKey: "home.portfolio.collectometalDesc",
    status: "early-stage",
    icon: Palette,
    flagId: "project_collectometal",
    technologies: ["Next.js", "Supabase", "Discogs API", "Tailwind CSS"],
  },
];

const VALUES = [
  { titleKey: "home.values.innovationTitle", descKey: "home.values.innovationDesc", icon: Zap },
  { titleKey: "home.values.qualityTitle", descKey: "home.values.qualityDesc", icon: Palette },
  { titleKey: "home.values.ethicsTitle", descKey: "home.values.ethicsDesc", icon: Shield },
  { titleKey: "home.values.montrealTitle", descKey: "home.values.montrealDesc", icon: Globe },
];

export default function HomePageClient() {
  const { t } = useTranslation();
  const { flags } = useFeatureFlags();

  const showNewsletter = flags && isFeatureEnabled(flags, "newsletter_signup");

  const visibleProducts = PRODUCTS.filter(
    (p) => {
      if (!flags) return false;
      return !p.flagId || isFeatureEnabled(flags, p.flagId);
    }
  );

  return (
    <div className="flex flex-col">
      <section className="nf-aurora-panel relative w-full py-20 sm:py-24 md:py-32 min-h-[90vh] flex items-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-48 sm:w-72 h-48 sm:h-72 bg-royal-blue/15 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-64 sm:w-96 h-64 sm:h-96 bg-purple/10 rounded-full blur-3xl" />
          <div className="absolute top-1/3 right-1/4 w-36 sm:w-48 h-36 sm:h-48 bg-royal-orange/10 rounded-full blur-2xl" />
        </div>

        <div className="container mx-auto max-w-7xl px-4 text-center relative z-10">
          <div className="flex justify-center mb-6 sm:mb-8">
            <div className="relative w-24 h-24 sm:w-32 sm:h-32 lg:w-40 lg:h-40 animate-float">
              <Image
                src="/images/NebulaForge_logo.png"
                alt="Nebula Forge Logo"
                fill
                className="object-contain drop-shadow-2xl"
                priority
                sizes="(min-width: 1024px) 160px, (min-width: 640px) 128px, 96px"
              />
            </div>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-balance">
            <span className="bg-gradient-to-r from-green-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              {t("home.hero.studioName")}
            </span>
          </h1>
          <p className="mt-4 text-lg sm:text-xl text-white/80 md:text-2xl">
            {t("home.hero.subtitle")}
          </p>
          <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg text-white/70 text-pretty">
            {t("home.hero.description")}
          </p>
          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
            <Link
              href="/about"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-white/20 px-6 py-3 text-sm font-medium text-white hover:bg-white/30 transition-colors backdrop-blur-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
            >
              {t("home.hero.ctaAbout")}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/upcoming"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/30 px-6 py-3 text-sm font-medium text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
            >
              {t("home.hero.ctaProjects")}
            </Link>
          </div>

          <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 hidden sm:block">
            <a
              href="#portfolio"
              className="group inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-medium text-white/70 backdrop-blur transition-colors hover:text-white"
              aria-label={t("home.hero.scrollExplore")}
            >
              <span>{t("home.hero.scrollExplore")}</span>
              <svg
                className="h-3.5 w-3.5 animate-bounce"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 14l-7 7m0 0l-7-7m7 7V3"
                />
              </svg>
            </a>
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 sm:h-20 bg-gradient-to-b from-transparent to-background/80" />
      </section>

      {visibleProducts.length > 0 && (
        <section id="portfolio" className="py-16 sm:py-20 md:py-24">
          <div className="container mx-auto max-w-7xl px-4">
            <div className="text-center mb-10 sm:mb-12 md:mb-16">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-balance">
                {t("home.portfolio.title")}
              </h2>
              <p className="mt-3 text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
                {t("home.portfolio.subtitle")}
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleProducts.map((product) => (
                <div
                  key={product.name}
                  className="group rounded-xl border border-border bg-card p-6 transition-all hover:shadow-lg hover:border-primary/30 hover:-translate-y-0.5"
                >
                  <div className="flex items-start justify-between">
                    <div className="rounded-lg bg-primary/10 p-2">
                      <product.icon className="h-5 w-5 text-primary" />
                    </div>
                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground capitalize">
                      {t(`common.status.${product.status}`)}
                    </span>
                  </div>
                  <h3 className="mt-4 font-semibold">{product.name}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{t(product.descriptionKey)}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {product.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  {product.href && (
                    <Link
                      href={product.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                    >
                      {t("home.portfolio.visitProject")} {product.name}{" "}
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="border-t border-border bg-muted/30 py-16 sm:py-20 md:py-24">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="text-center mb-10 sm:mb-12 md:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-balance">
              {t("home.values.title")}
            </h2>
            <p className="mt-3 text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
              {t("home.values.subtitle")}
            </p>
          </div>

          <div className="grid gap-6 sm:gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((value) => (
              <div key={value.titleKey} className="text-center group">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
                  <value.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mt-4 font-semibold">{t(value.titleKey)}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{t(value.descKey)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {showNewsletter && (
        <section className="border-t border-border py-16 sm:py-20">
          <div className="container mx-auto max-w-7xl px-4">
            <div className="max-w-2xl mx-auto text-center">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {t("newsletter.title")}
              </h2>
              <p className="mt-3 text-muted-foreground">
                {t("newsletter.subtitle")}
              </p>
              <div className="mt-6">
                <NewsletterForm />
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="py-16 sm:py-20 md:py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-royal-green via-royal-blue to-purple" />
        <div className="absolute inset-0 opacity-20 mix-blend-screen">
          <div className="absolute -top-20 sm:-top-24 left-1/2 h-48 sm:h-64 w-48 sm:w-64 -translate-x-1/2 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-16 sm:-bottom-20 right-6 sm:right-10 h-40 sm:h-56 w-40 sm:w-56 rounded-full bg-white/5 blur-3xl" />
        </div>

        <div className="container mx-auto max-w-7xl px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-4 sm:mb-6 text-balance drop-shadow-sm">
              {t("home.cta.title")}
            </h2>
            <p className="text-base sm:text-lg text-white/80 mb-6 sm:mb-8 text-pretty">
              {t("home.cta.subtitle")}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-onyx hover:bg-white/90 transition-all hover:-translate-y-0.5 hover:shadow-xl w-full sm:w-auto"
              >
                {t("home.cta.contactButton")}
              </Link>
              <Link
                href="/partners"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/30 px-6 py-3 text-sm font-medium text-white hover:bg-white/10 transition-all hover:-translate-y-0.5 w-full sm:w-auto"
              >
                {t("home.cta.partnerButton")}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

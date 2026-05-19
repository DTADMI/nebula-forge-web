import Link from "next/link";
import { ArrowRight, Sparkles, Globe, Palette, Shield, Zap } from "lucide-react";
import { getFeatureFlags, isFeatureEnabled } from "@/lib/feature-flags";

export const revalidate = 60;

const PRODUCTS = [
  {
    name: "QuestHunt",
    description: "Geocaching transformed into a gamified adventure platform with virtual, physical, and hybrid quests.",
    href: "https://questhunt.app",
    status: "Live",
    icon: Globe,
    flagId: "project_questhunt",
  },
  {
    name: "StoryForge",
    description: "Interactive narrative authoring platform with branching stories and collaborative editing.",
    status: "In Development",
    icon: Palette,
    flagId: "project_storyforge",
  },
  {
    name: "LibraKeeper",
    description: "Financial management and bookkeeping for small businesses and freelancers.",
    status: "Planning",
    icon: Shield,
    flagId: "project_librakeeper",
  },
  {
    name: "VelvetGalaxy",
    description: "Social network and marketplace for artists, creators, and collectors.",
    status: "Planning",
    icon: Sparkles,
    flagId: "project_velvetgalaxy",
  },
  {
    name: "GameHub",
    description: "WebGPU-powered gaming platform with casual and competitive browser games.",
    status: "In Development",
    icon: Zap,
    flagId: "project_gamehub",
  },
  {
    name: "AscentLegacy",
    description: "Worldbuilding platform exploring African civilizations and cultural heritage.",
    status: "Planning",
    icon: Globe,
    flagId: "project_ascentlegacy",
  },
];

const VALUES = [
  {
    title: "Innovation First",
    description: "We push boundaries with cutting-edge technology like WebGPU, real-time systems, and AI-powered experiences.",
    icon: Zap,
  },
  {
    title: "Quality & Craft",
    description: "Every project is built with meticulous attention to detail, performance, and user experience.",
    icon: Palette,
  },
  {
    title: "Ethical Technology",
    description: "We build responsibly with privacy-first design, accessibility, and bilingual support as defaults.",
    icon: Shield,
  },
  {
    title: "Montreal Roots",
    description: "Based in Montreal, we leverage the city's vibrant tech ecosystem and bilingual culture to build global products.",
    icon: Globe,
  },
];

export default async function HomePage() {
  const flags = await getFeatureFlags();

  const visibleProducts = PRODUCTS.filter(
    (p) => !p.flagId || isFeatureEnabled(flags, p.flagId)
  );

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="nf-aurora-panel w-full py-24 md:py-32">
        <div className="container mx-auto max-w-7xl px-4 text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            <span className="bg-gradient-to-r from-green-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              Nebula Forge
            </span>
          </h1>
          <p className="mt-4 text-xl text-white/80 md:text-2xl">
            Digital Studio
          </p>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-white/70">
            Building immersive digital experiences across gaming, social platforms, finance, and creative tools.
            A multi-project commercialization portfolio out of Montreal.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/about"
              className="inline-flex items-center gap-2 rounded-lg bg-white/20 px-6 py-3 text-sm font-medium text-white hover:bg-white/30 transition-colors backdrop-blur-sm"
            >
              About Us
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/upcoming"
              className="inline-flex items-center gap-2 rounded-lg border border-white/30 px-6 py-3 text-sm font-medium text-white hover:bg-white/10 transition-colors"
            >
              Our Projects
            </Link>
          </div>
        </div>
      </section>

      {/* Products */}
      {visibleProducts.length > 0 && (
        <section className="py-20">
          <div className="container mx-auto max-w-7xl px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold tracking-tight">Our Portfolio</h2>
              <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">
                A diverse suite of applications spanning gaming, content creation, finance, and social platforms.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleProducts.map((product) => (
                <div
                  key={product.name}
                  className="group rounded-xl border border-border bg-card p-6 transition-all hover:shadow-lg hover:border-primary/30"
                >
                  <div className="flex items-start justify-between">
                    <div className="rounded-lg bg-primary/10 p-2">
                      <product.icon className="h-5 w-5 text-primary" />
                    </div>
                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                      {product.status}
                    </span>
                  </div>
                  <h3 className="mt-4 font-semibold">{product.name}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{product.description}</p>
                  {product.href && (
                    <Link
                      href={product.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                    >
                      Visit {product.name} <ArrowRight className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Values */}
      <section className="border-t border-border bg-muted/30 py-20">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight">How We Build</h2>
            <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">
              Our principles guide every project from concept to launch.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((value) => (
              <div key={value.title} className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <value.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mt-4 font-semibold">{value.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="container mx-auto max-w-7xl px-4 text-center">
          <h2 className="text-3xl font-bold tracking-tight">Let&apos;s Build Together</h2>
          <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
            Interested in partnering, investing, or joining our team? We&apos;d love to hear from you.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Get in Touch
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/partners"
              className="inline-flex items-center gap-2 rounded-lg border border-border px-6 py-3 text-sm font-medium hover:bg-accent transition-colors"
            >
              Partner With Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

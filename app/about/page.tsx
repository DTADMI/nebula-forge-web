import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, Globe, Heart, Users, ArrowRight } from "lucide-react";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "About",
  description: "About Nebula Forge Digital Studio — our story, values, and team based in Montreal, QC.",
};

const VALUES = [
  {
    title: "Innovation",
    description: "We push the boundaries of what's possible with modern web technology, WebGPU, AI, and real-time systems.",
    icon: Globe,
  },
  {
    title: "Quality",
    description: "Every project we ship is built with meticulous attention to detail, performance, accessibility, and user experience.",
    icon: Heart,
  },
  {
    title: "Community",
    description: "We build for people — whether it's gamers, creators, small businesses, or cultural institutions.",
    icon: Users,
  },
  {
    title: "Global & Local",
    description: "Rooted in Montreal's bilingual culture, we build products that serve users worldwide while reflecting our local identity.",
    icon: MapPin,
  },
];

const TEAM = [
  {
    name: "Darryl Tadmi",
    role: "Founder & Lead Engineer",
    bio: "Full-stack developer and entrepreneur building the next generation of digital experiences from Montreal.",
  },
];

export default function AboutPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight">About Nebula Forge</h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          A digital studio building the next generation of immersive applications from Montreal, Quebec.
        </p>
      </div>

      {/* Story */}
      <section className="prose prose-gray dark:prose-invert max-w-none mb-16">
        <h2>Our Story</h2>
        <p>
          Nebula Forge Digital Studio was founded with a clear vision: to build a portfolio of
          innovative, commercially viable digital products that solve real problems and deliver
          exceptional user experiences. From interactive gaming platforms to financial management
          tools, each project in our portfolio is designed to stand on its own while benefiting
          from shared infrastructure, design language, and technical expertise.
        </p>
        <p>
          Based in Montreal, we draw from the city&apos;s rich bilingual culture, vibrant tech
          ecosystem, and deep pool of creative talent. Our flagship product, QuestHunt, is already
          live and transforming how people explore cities through gamified adventures. Behind it,
          a pipeline of ambitious projects is taking shape across content creation, social networking,
          fintech, and cultural heritage.
        </p>
        <p>
          We believe in building responsibly — every product ships with privacy-first architecture,
          accessibility as a default, and bilingual support from day one. Our tech stack leverages
          modern frameworks like Next.js, Supabase, and WebGPU to deliver performant, scalable
          applications that feel native on every device.
        </p>
      </section>

      {/* Values */}
      <section className="mb-16">
        <h2 className="text-2xl font-bold text-center mb-8">Our Values</h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {VALUES.map((value) => (
            <div key={value.title} className="rounded-xl border border-border bg-card p-6">
              <value.icon className="h-6 w-6 text-primary mb-3" />
              <h3 className="font-semibold">{value.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{value.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Team */}
      <section className="mb-16">
        <h2 className="text-2xl font-bold text-center mb-8">Team</h2>
        <div className="grid gap-6 sm:grid-cols-1 max-w-sm mx-auto">
          {TEAM.map((member) => (
            <div key={member.name} className="rounded-xl border border-border bg-card p-6 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <span className="text-xl font-bold text-primary">
                  {member.name.split(" ").map((n) => n[0]).join("")}
                </span>
              </div>
              <h3 className="mt-4 font-semibold">{member.name}</h3>
              <p className="text-sm text-muted-foreground">{member.role}</p>
              <p className="mt-2 text-sm text-muted-foreground">{member.bio}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Location */}
      <section className="mb-16">
        <h2 className="text-2xl font-bold text-center mb-6">Montreal, Canada</h2>
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <MapPin className="mx-auto h-8 w-8 text-primary mb-3" />
          <p className="text-muted-foreground">
            1825 Sainte-Rose Street<br />
            Montreal, QC H2K 4M1<br />
            Canada
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="text-center">
        <h2 className="text-2xl font-bold">Want to Work With Us?</h2>
        <p className="mt-3 text-muted-foreground">
          Explore opportunities to partner, invest, or join our team.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-4">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Contact Us
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/careers"
            className="inline-flex items-center gap-2 rounded-lg border border-border px-6 py-3 text-sm font-medium hover:bg-accent transition-colors"
          >
            Join Our Team
          </Link>
        </div>
      </section>
    </div>
  );
}

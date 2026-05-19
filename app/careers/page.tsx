import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle } from "lucide-react";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Careers",
  description: "Join Nebula Forge Digital Studio — explore current job opportunities and apply.",
};

export default function CareersPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-16 text-center">
      <h1 className="text-4xl font-bold tracking-tight">Careers</h1>
      <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
        We&apos;re not actively hiring at the moment, but we&apos;re always excited to connect with talented people.
      </p>

      <div className="mt-12 rounded-xl border border-border bg-card p-8 max-w-lg mx-auto">
        <AlertCircle className="mx-auto h-10 w-10 text-amber mb-4" />
        <h2 className="font-semibold text-lg">Hiring Paused</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Our careers portal is currently on hold. Check back later for new opportunities,
          or reach out directly to express your interest.
        </p>
        <Link
          href="/contact"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Contact Us Instead
        </Link>
      </div>

      <div className="mt-12 prose prose-gray dark:prose-invert max-w-none text-left">
        <h2>Why Nebula Forge?</h2>
        <ul>
          <li>Work on diverse, interesting projects across gaming, fintech, social, and creative tools</li>
          <li>Remote-first culture with Montreal roots</li>
          <li>Modern tech stack: Next.js, Supabase, WebGPU, AI integration</li>
          <li>Bilingual environment (EN/FR)</li>
          <li>Build products used by real people from day one</li>
        </ul>
      </div>
    </div>
  );
}

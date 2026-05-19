import type { Metadata } from "next";
import { PartnerForm } from "@/components/partner-form";
import { Users, TrendingUp, Zap, Globe } from "lucide-react";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Partners",
  description: "Partner with Nebula Forge Digital Studio — sponsorship, integration, and collaboration opportunities.",
};

const BENEFITS = [
  { title: "New Audiences", description: "Reach engaged users across our product ecosystem.", icon: Users },
  { title: "Brand Visibility", description: "Showcase your brand through integrated placements and sponsorships.", icon: TrendingUp },
  { title: "Technology Access", description: "Leverage our platform infrastructure and technical expertise.", icon: Zap },
  { title: "Data & Insights", description: "Gain valuable analytics and user engagement data.", icon: Globe },
];

export default function PartnersPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight">Partner With Us</h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          Collaborate with Nebula Forge to create value for your organization and our users.
        </p>
      </div>

      <section className="mb-16">
        <h2 className="text-2xl font-bold text-center mb-8">Partner Benefits</h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {BENEFITS.map((benefit) => (
            <div key={benefit.title} className="rounded-xl border border-border bg-card p-6">
              <benefit.icon className="h-6 w-6 text-primary mb-3" />
              <h3 className="font-semibold">{benefit.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{benefit.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-16 rounded-xl border border-border bg-card p-8">
        <h2 className="text-2xl font-bold mb-6">How It Works</h2>
        <div className="grid gap-6 sm:grid-cols-3">
          {[
            { step: "1", title: "Submit Inquiry", desc: "Fill out the partnership form with your details and goals." },
            { step: "2", title: "Review & Match", desc: "We review your inquiry and match you with the right product and partnership type." },
            { step: "3", title: "Launch Together", desc: "We design and launch the partnership, with ongoing optimization and reporting." },
          ].map((s) => (
            <div key={s.step} className="text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">
                {s.step}
              </div>
              <h3 className="mt-3 font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-8">
        <h2 className="text-2xl font-bold mb-6">Partner Inquiry</h2>
        <PartnerForm />
      </section>
    </div>
  );
}

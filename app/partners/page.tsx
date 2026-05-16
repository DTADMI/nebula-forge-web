import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, Globe, Users, TrendingUp, Zap, Shield } from "lucide-react";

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

const PARTNER_TYPES = [
  "Tourism Board",
  "Museum / Gallery",
  "Restaurant / Cafe",
  "Retail Store",
  "Hotel",
  "Event Venue",
  "Parks / Recreation",
  "Technology Partner",
  "Sponsor",
  "Other",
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

      {/* Benefits */}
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

      {/* Process */}
      <section className="mb-16 rounded-xl border border-border bg-card p-8">
        <h2 className="text-2xl font-bold mb-6">How It Works</h2>
        <div className="grid gap-6 sm:grid-cols-3">
          <div className="text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">
              1
            </div>
            <h3 className="mt-3 font-semibold">Submit Inquiry</h3>
            <p className="mt-2 text-sm text-muted-foreground">Fill out the partnership form with your details and goals.</p>
          </div>
          <div className="text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">
              2
            </div>
            <h3 className="mt-3 font-semibold">Review & Match</h3>
            <p className="mt-2 text-sm text-muted-foreground">We review your inquiry and match you with the right product and partnership type.</p>
          </div>
          <div className="text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">
              3
            </div>
            <h3 className="mt-3 font-semibold">Launch Together</h3>
            <p className="mt-2 text-sm text-muted-foreground">We design and launch the partnership, with ongoing optimization and reporting.</p>
          </div>
        </div>
      </section>

      {/* Partner Inquiry Form */}
      <section className="rounded-xl border border-border bg-card p-8">
        <h2 className="text-2xl font-bold mb-6">Partner Inquiry</h2>
        <form className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium mb-1.5">First Name</label>
              <input
                type="text"
                name="firstName"
                required
                className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Last Name</label>
              <input
                type="text"
                name="lastName"
                required
                className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium mb-1.5">Email</label>
              <input
                type="email"
                name="email"
                required
                className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Company / Organization</label>
              <input
                type="text"
                name="company"
                required
                className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium mb-1.5">Partner Type</label>
              <select
                name="partnerType"
                required
                className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="">Select type...</option>
                {PARTNER_TYPES.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Location</label>
              <input
                type="text"
                name="location"
                className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Tell us about your interest</label>
            <textarea
              name="message"
              rows={4}
              className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-y"
            />
          </div>
          {/* Honeypot */}
          <div className="hidden" aria-hidden="true">
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Submit Inquiry
          </button>
        </form>
      </section>
    </div>
  );
}

"use client";

import Link from "next/link";
import { FileText, Flag, Mail, Rocket, Settings, Sparkles } from "lucide-react";
import { useAdminDashboard } from "@/lib/admin/hooks";

const quickActions = [
  {
    href: "/admin/feature-flags",
    title: "Manage Feature Flags",
    description: "Control public launches, admin tools, and experimental releases.",
    icon: Flag,
  },
  {
    href: "/admin/upcoming",
    title: "Upcoming Projects",
    description: "Review project visibility before any public rollout.",
    icon: Rocket,
  },
  {
    href: "/admin/cms",
    title: "Content Inventory",
    description: "Inspect managed content and publishing readiness.",
    icon: FileText,
  },
  {
    href: "/admin/inquiries/contact",
    title: "Inbound Queue",
    description: "Triage contact and partnership requests from one secured surface.",
    icon: Mail,
  },
];

export default function AdminDashboardPageClient() {
  const { data } = useAdminDashboard();

  const stats = [
    {
      label: "Feature Flags",
      value: data.stats.featureFlags.total,
      sublabel: `${data.stats.featureFlags.enabled} enabled`,
      icon: Flag,
    },
    {
      label: "Tracked Projects",
      value: data.stats.projects.total,
      sublabel: `${data.stats.projects.enabled} live`,
      icon: Rocket,
    },
    {
      label: "CMS Pages",
      value: data.stats.cmsPages,
      sublabel: "Managed pages",
      icon: FileText,
    },
    {
      label: "Open Inquiries",
      value: data.stats.openInquiries,
      sublabel: "Pending follow-up",
      icon: Mail,
    },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-primary">Secured admin workspace</p>
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Operational overview</h1>
            <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
              Every writable admin path now requires an authenticated Supabase session with the
              `admin` role. The dashboard surfaces the remaining release controls and queue health.
            </p>
          </div>
          <Link
            href="/admin/settings"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Settings className="h-4 w-4" />
            Review Settings
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">{stat.label}</span>
              <stat.icon className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-4 text-3xl font-semibold tracking-tight">{stat.value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{stat.sublabel}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <h2 className="text-lg font-semibold">Feature flag coverage</h2>
          </div>
          <div className="mt-5 space-y-3">
            {data.categoryStats.map((category) => (
              <div
                key={category.category}
                className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/30 px-4 py-3"
              >
                <span className="text-sm font-medium capitalize">{category.category}</span>
                <span className="text-sm text-muted-foreground">
                  {category.enabled}/{category.total} enabled
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Immediate actions</h2>
          <div className="mt-5 space-y-3">
            {quickActions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="block rounded-xl border border-border/70 bg-muted/30 p-4 transition-colors hover:border-primary/30 hover:bg-accent/40"
              >
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <action.icon className="h-4 w-4 text-primary" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold">{action.title}</p>
                    <p className="text-sm text-muted-foreground">{action.description}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

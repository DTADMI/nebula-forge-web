import type { Metadata } from "next";
import { getFeatureFlags, DEFAULT_FEATURE_FLAGS } from "@/lib/feature-flags";
import { Flag, Users, Rocket, FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: "noindex, nofollow",
};

export default async function AdminDashboardPage() {
  const flags = await getFeatureFlags();
  const flagCount = Object.keys(flags).length;
  const enabledCount = Object.values(flags).filter((f) => f.enabled).length;
  const defaultProjectCount = DEFAULT_FEATURE_FLAGS.filter(
    (f) => f.category === "project"
  ).length;

  const STATS = [
    { label: "Feature Flags", value: flagCount, sub: `${enabledCount} enabled`, icon: Flag },
    { label: "Projects Tracked", value: defaultProjectCount, sub: "portfolio", icon: Rocket },
    { label: "Content Pages", value: 6, sub: "active", icon: FileText },
    { label: "Admin Users", value: 1, sub: "configured", icon: Users },
  ];

  const categorizedFlags = DEFAULT_FEATURE_FLAGS.reduce(
    (acc, f) => {
      const cat = f.category;
      if (!acc[cat]) acc[cat] = { total: 0, enabled: 0 };
      acc[cat].total++;
      if (f.enabled) acc[cat].enabled++;
      return acc;
    },
    {} as Record<string, { total: number; enabled: number }>
  );

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-2 text-muted-foreground">
          Nebula Forge Digital Studio administration overview.
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {STATS.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center gap-3 mb-2">
              <stat.icon className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium text-muted-foreground">{stat.label}</span>
            </div>
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{stat.sub}</p>
          </div>
        ))}
      </div>

      {/* Feature Flags Summary */}
      <div className="rounded-xl border border-border bg-card p-6 mb-8">
        <h2 className="text-lg font-semibold mb-4">Feature Flags by Category</h2>
        <div className="space-y-3">
          {Object.entries(categorizedFlags).map(([category, stats]) => (
            <div key={category} className="flex items-center justify-between">
              <span className="text-sm font-medium capitalize">
                {category === "core"
                  ? "Core Features"
                  : category === "project"
                    ? "Projects"
                    : category === "admin"
                      ? "Admin Tools"
                      : "Experimental"}
              </span>
              <span className="text-sm text-muted-foreground">
                {stats.enabled}/{stats.total} enabled
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <a
          href="/admin/feature-flags"
          className="rounded-xl border border-border bg-card p-6 hover:border-primary/30 transition-all"
        >
          <Flag className="h-5 w-5 text-primary mb-2" />
          <h3 className="font-semibold">Manage Feature Flags</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Toggle features and projects on/off.
          </p>
        </a>
        <a
          href="/admin/upcoming"
          className="rounded-xl border border-border bg-card p-6 hover:border-primary/30 transition-all"
        >
          <Rocket className="h-5 w-5 text-primary mb-2" />
          <h3 className="font-semibold">Upcoming Projects</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Manage project listings and visibility.
          </p>
        </a>
        <a
          href="/admin/settings"
          className="rounded-xl border border-border bg-card p-6 hover:border-primary/30 transition-all"
        >
          <Rocket className="h-5 w-5 text-primary mb-2" />
          <h3 className="font-semibold">Site Settings</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Configure site-wide parameters.
          </p>
        </a>
      </div>
    </div>
  );
}

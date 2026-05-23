"use client";

import { Flag, Loader2, ToggleLeft, ToggleRight } from "lucide-react";
import { useAdminFeatureFlags, useToggleAdminFeatureFlag } from "@/lib/admin/hooks";
import { cn } from "@/lib/utils";

const categories = ["core", "project", "admin", "experimental"] as const;

const categoryLabels: Record<(typeof categories)[number], string> = {
  core: "Core release controls",
  project: "Project visibility",
  admin: "Admin capabilities",
  experimental: "Experimental rollouts",
};

export default function FeatureFlagsPageClient() {
  const { data: flags } = useAdminFeatureFlags();
  const toggleMutation = useToggleAdminFeatureFlag();

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Feature flags</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground md:text-base">
          All growth, launch, and admin behaviors remain feature-flag gated. Mutations are handled
          through TanStack Query with optimistic updates and rollback on failure.
        </p>
      </section>

      {categories.map((category) => {
        const categoryFlags = Object.values(flags).filter((flag) => flag.category === category);
        if (categoryFlags.length === 0) {
          return null;
        }

        return (
          <section key={category} className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Flag className="h-4 w-4 text-primary" />
              <h2 className="text-lg font-semibold">{categoryLabels[category]}</h2>
            </div>
            <div className="mt-5 space-y-3">
              {categoryFlags.map((flag) => {
                const pending =
                  toggleMutation.isPending && toggleMutation.variables?.flagId === flag.id;

                return (
                  <div
                    key={flag.id}
                    className="flex flex-col gap-4 rounded-xl border border-border/70 bg-muted/25 p-4 md:flex-row md:items-center md:justify-between"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-semibold">{flag.name}</p>
                      <p className="text-sm text-muted-foreground">{flag.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {flag.id} · {flag.type}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() =>
                        toggleMutation.mutate({ flagId: flag.id, enabled: !Boolean(flag.enabled) })
                      }
                      className={cn(
                        "inline-flex h-11 min-w-36 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition-colors",
                        flag.enabled
                          ? "bg-emerald/15 text-emerald hover:bg-emerald/20"
                          : "bg-card text-muted-foreground hover:bg-accent"
                      )}
                    >
                      {pending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : flag.enabled ? (
                        <ToggleRight className="h-4 w-4" />
                      ) : (
                        <ToggleLeft className="h-4 w-4" />
                      )}
                      {flag.enabled ? "Enabled" : "Disabled"}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

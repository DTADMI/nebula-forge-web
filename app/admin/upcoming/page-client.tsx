"use client";

import { Globe, Lightbulb, Loader2, Rocket, ToggleLeft, ToggleRight, Wrench } from "lucide-react";
import { useAdminUpcomingProjects, useToggleAdminFeatureFlag } from "@/lib/admin/hooks";
import { cn } from "@/lib/utils";

const statusIcons = {
  planning: Lightbulb,
  development: Wrench,
  beta: Globe,
  launched: Rocket,
};

const statusLabels = {
  planning: "Planning",
  development: "In development",
  beta: "Beta",
  launched: "Launched",
};

export default function AdminUpcomingPageClient() {
  const { projects } = useAdminUpcomingProjects();
  const toggleMutation = useToggleAdminFeatureFlag();

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Upcoming projects</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground md:text-base">
          Project launch visibility is derived from the same secured feature-flag source as the
          public site. The cards update optimistically and roll back automatically on failure.
        </p>
      </section>

      <div className="space-y-4">
        {projects.map((project) => {
          const StatusIcon = statusIcons[project.status] ?? Lightbulb;
          const pending =
            toggleMutation.isPending && toggleMutation.variables?.flagId === project.featureFlagId;

          return (
            <article
              key={project.id}
              className={cn(
                "rounded-2xl border bg-card p-6 shadow-sm transition-colors",
                project.isActive ? "border-border" : "border-dashed border-border/70"
              )}
            >
              <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold">{project.name}</h2>
                    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                      <StatusIcon className="h-3.5 w-3.5" />
                      {statusLabels[project.status]}
                    </span>
                    <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                      {project.category}
                    </span>
                  </div>
                  <p className="max-w-3xl text-sm text-muted-foreground">{project.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {project.technologies.map((technology) => (
                      <span
                        key={technology}
                        className="rounded-lg bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground"
                      >
                        {technology}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Feature flag: <span className="font-medium">{project.featureFlagId}</span>
                  </p>
                </div>

                <button
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    toggleMutation.mutate({
                      flagId: project.featureFlagId,
                      enabled: !project.isActive,
                    })
                  }
                  className={cn(
                    "inline-flex h-11 min-w-36 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition-colors",
                    project.isActive
                      ? "bg-emerald/15 text-emerald hover:bg-emerald/20"
                      : "bg-card text-muted-foreground hover:bg-accent"
                  )}
                >
                  {pending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : project.isActive ? (
                    <ToggleRight className="h-4 w-4" />
                  ) : (
                    <ToggleLeft className="h-4 w-4" />
                  )}
                  {project.isActive ? "Visible" : "Hidden"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

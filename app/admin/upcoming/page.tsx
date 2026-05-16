"use client";

import { useState, useEffect } from "react";
import { UPCOMING_PROJECTS_DEFAULTS, type UpcomingProject } from "@/lib/projects";
import { getFeatureFlags, isFeatureEnabled, type FeatureFlag } from "@/lib/feature-flags";
import { Rocket, ToggleLeft, ToggleRight, Wrench, Lightbulb, Globe, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_OPTIONS = [
  { value: "planning", label: "Planning", icon: Lightbulb },
  { value: "development", label: "In Development", icon: Wrench },
  { value: "beta", label: "Beta", icon: Globe },
  { value: "launched", label: "Launched", icon: Rocket },
];

export default function AdminUpcomingPage() {
  const [projects, setProjects] = useState<UpcomingProject[]>([]);
  const [flags, setFlags] = useState<Record<string, FeatureFlag>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [editingProject, setEditingProject] = useState<UpcomingProject | null>(null);

  useEffect(() => {
    Promise.all([getFeatureFlags()]).then(([f]) => {
      setFlags(f);
      setProjects(
        UPCOMING_PROJECTS_DEFAULTS.map((p) => ({
          ...p,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isActive: isFeatureEnabled(f, p.featureFlagId),
        }))
      );
      setLoading(false);
    });
  }, []);

  async function toggleProject(project: UpcomingProject) {
    setSaving(project.id);
    const newActive = !project.isActive;

    try {
      await fetch("/api/feature-flags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ flagId: project.featureFlagId, enabled: newActive }),
      });

      setProjects((prev) =>
        prev.map((p) =>
          p.id === project.id ? { ...p, isActive: newActive } : p
        )
      );
      setFlags((prev) => ({
        ...prev,
        [project.featureFlagId]: {
          ...prev[project.featureFlagId],
          enabled: newActive,
        },
      }));
    } catch {
      // noop
    } finally {
      setSaving(null);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Upcoming Projects</h1>
        <p className="mt-2 text-muted-foreground">
          Manage which projects appear on the public Upcoming Projects page. Toggle feature flags to show or hide individual projects.
        </p>
      </div>

      <div className="space-y-4">
        {projects.map((project) => {
          const StatusIcon =
            STATUS_OPTIONS.find((s) => s.value === project.status)?.icon || Lightbulb;
          return (
            <div
              key={project.id}
              className={cn(
                "rounded-xl border bg-card p-6 transition-all",
                project.isActive
                  ? "border-border hover:border-primary/30"
                  : "border-dashed border-muted-foreground/20 opacity-70"
              )}
            >
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-lg font-semibold">{project.name}</h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-xs">
                      <StatusIcon className="h-3 w-3" />
                      {STATUS_OPTIONS.find((s) => s.value === project.status)?.label || project.status}
                    </span>
                    <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                      {project.category}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">{project.description}</p>

                  <div className="mt-4 space-y-2">
                    <div>
                      <span className="text-xs font-medium">Feature Flag: </span>
                      <code className="text-xs bg-muted rounded px-1.5 py-0.5">
                        {project.featureFlagId}
                      </code>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      <span className="text-xs font-medium">Tech: </span>
                      {project.technologies.map((t) => (
                        <span
                          key={t}
                          className="rounded-md bg-primary/10 px-1.5 py-0.5 text-xs text-primary"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    onClick={() => toggleProject(project)}
                    disabled={saving === project.id}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                      project.isActive
                        ? "bg-emerald/10 text-emerald hover:bg-emerald/20"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    )}
                  >
                    {saving === project.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : project.isActive ? (
                      <ToggleRight className="h-4 w-4" />
                    ) : (
                      <ToggleLeft className="h-4 w-4" />
                    )}
                    {project.isActive ? "Visible" : "Hidden"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

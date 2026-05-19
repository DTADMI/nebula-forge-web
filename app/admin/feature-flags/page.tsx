"use client";

import { useState, useEffect, useRef } from "react";
import { getFeatureFlags, type FeatureFlag } from "@/lib/feature-flags";
import { Flag, ToggleLeft, ToggleRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function FeatureFlagsPage() {
  const [flags, setFlags] = useState<Record<string, FeatureFlag>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const flagsRef = useRef(flags);

  useEffect(() => {
    flagsRef.current = flags;
  }, [flags]);

  useEffect(() => {
    getFeatureFlags().then(setFlags).finally(() => setLoading(false));
  }, []);

  async function toggleFlag(flagId: string, enabled: boolean) {
    setSaving(flagId);
    const prevFlags = flagsRef.current;
    const newFlags = {
      ...prevFlags,
      [flagId]: { ...prevFlags[flagId], enabled, updatedAt: new Date().toISOString() },
    };
    setFlags(newFlags);

    try {
      const res = await fetch("/api/feature-flags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ flagId, enabled }),
      });
      if (!res.ok) {
        throw new Error("Failed to update flag");
      }
    } catch {
      setFlags(prevFlags);
    } finally {
      setSaving(null);
    }
  }

  const categories = ["core", "project", "admin", "experimental"] as const;
  const categoryLabels: Record<string, string> = {
    core: "Core Features",
    project: "Projects",
    admin: "Admin Tools",
    experimental: "Experimental",
  };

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
        <h1 className="text-3xl font-bold tracking-tight">Feature Flags</h1>
        <p className="mt-2 text-muted-foreground">
          Toggle features on or off. Changes take effect immediately across the site.
        </p>
      </div>

      <div className="space-y-8">
        {categories.map((category) => {
          const categoryFlags = Object.values(flags).filter((f) => f.category === category);
          if (categoryFlags.length === 0) return null;

          return (
            <div key={category}>
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Flag className="h-4 w-4 text-primary" />
                {categoryLabels[category] || category}
              </h2>
              <div className="space-y-2">
                {categoryFlags.map((flag) => (
                  <div
                    key={flag.id}
                    className="flex items-center justify-between rounded-lg border border-border bg-card p-4"
                  >
                    <div>
                      <div className="font-medium text-sm">{flag.name}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {flag.description}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Type: {flag.type} · ID: {flag.id}
                      </div>
                    </div>
                    <button
                      onClick={() => toggleFlag(flag.id, !flag.enabled)}
                      disabled={saving === flag.id}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                        flag.enabled
                          ? "bg-emerald/10 text-emerald hover:bg-emerald/20"
                          : "bg-muted text-muted-foreground hover:bg-muted/80"
                      )}
                    >
                      {saving === flag.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : flag.enabled ? (
                        <ToggleRight className="h-4 w-4" />
                      ) : (
                        <ToggleLeft className="h-4 w-4" />
                      )}
                      {flag.enabled ? "Enabled" : "Disabled"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

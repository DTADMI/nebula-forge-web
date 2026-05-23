"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Save, Settings } from "lucide-react";
import { useAdminSettings, useSaveAdminSettings, type AdminSettings } from "@/lib/admin/hooks";

export default function AdminSettingsPageClient() {
  const { data: settings } = useAdminSettings();
  const saveMutation = useSaveAdminSettings();
  const [form, setForm] = useState<AdminSettings>(settings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!saved) {
      return;
    }

    const timer = window.setTimeout(() => setSaved(false), 2500);
    return () => window.clearTimeout(timer);
  }, [saved]);

  function updateField(field: keyof AdminSettings, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved(false);

    try {
      await saveMutation.mutateAsync(form);
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <Settings className="h-4 w-4 text-primary" />
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Site settings</h1>
        </div>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground md:text-base">
          TanStack Query now owns the admin settings lifecycle, including optimistic persistence and
          recovery when writes fail.
        </p>
      </section>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h2 className="text-lg font-semibold">General</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm">
              <span className="font-medium">Site name</span>
              <input
                value={form.siteName}
                onChange={(event) => updateField("siteName", event.target.value)}
                className="h-11 w-full rounded-xl border border-input bg-background px-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium">Contact email</span>
              <input
                type="email"
                value={form.contactEmail}
                onChange={(event) => updateField("contactEmail", event.target.value)}
                className="h-11 w-full rounded-xl border border-input bg-background px-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium">Default language</span>
              <select
                value={form.language}
                onChange={(event) => updateField("language", event.target.value)}
                className="h-11 w-full rounded-xl border border-input bg-background px-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option value="English">English</option>
                <option value="Français">Français</option>
              </select>
            </label>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Security</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm">
              <span className="font-medium">Rate limit (requests/minute)</span>
              <input
                type="number"
                min="1"
                max="1000"
                value={form.rateLimit}
                onChange={(event) => updateField("rateLimit", event.target.value)}
                className="h-11 w-full rounded-xl border border-input bg-background px-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium">Session timeout (hours)</span>
              <input
                type="number"
                min="1"
                max="168"
                value={form.sessionTimeout}
                onChange={(event) => updateField("sessionTimeout", event.target.value)}
                className="h-11 w-full rounded-xl border border-input bg-background px-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>
          </div>
        </section>

        {saveMutation.isError ? (
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {saveMutation.error instanceof Error
              ? saveMutation.error.message
              : "Unable to persist settings."}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saveMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saveMutation.isPending ? "Saving..." : "Save settings"}
          </button>
          {saved ? (
            <span className="inline-flex items-center gap-2 text-sm text-emerald">
              <CheckCircle2 className="h-4 w-4" />
              Settings updated
            </span>
          ) : null}
        </div>
      </form>
    </div>
  );
}

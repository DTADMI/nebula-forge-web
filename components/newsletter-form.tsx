"use client";

import { useState } from "react";
import { Loader2, Mail, CheckCircle, AlertCircle } from "lucide-react";
import { subscribeNewsletter } from "@/app/actions/subscribe-newsletter";
import { useTranslation } from "@/lib/i18n/provider";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "pending" | "success" | "error">("idle");
  const { t } = useTranslation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStatus("pending");

    const formData = new FormData();
    formData.append("email", email);
    formData.append("website", website);

    try {
      const result = await subscribeNewsletter(formData);
      if (!result.success) {
        setStatus("error");
        return;
      }
      setStatus("success");
      setEmail("");
    } catch {
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="rounded-xl border border-emerald/30 bg-emerald/5 p-6 text-center">
        <CheckCircle className="mx-auto h-8 w-8 text-emerald mb-2" />
        <p className="text-sm font-medium">{t("newsletter.success")}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 max-w-md mx-auto">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t("newsletter.placeholder")}
            aria-label={t("newsletter.placeholder")}
            required
            className="w-full rounded-lg border border-border bg-background pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <button
          type="submit"
          disabled={status === "pending"}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors whitespace-nowrap"
        >
          {status === "pending" && <Loader2 className="h-4 w-4 animate-spin" />}
          {t("newsletter.button")}
        </button>
      </div>

      {/* Honeypot: hidden from users, attractive to bots. */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="newsletter-website">Website</label>
        <input
          id="newsletter-website"
          type="text"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {status === "error" && (
        <p
          role="alert"
          className="flex items-center justify-center gap-2 text-xs text-destructive"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {t("newsletter.error")}
        </p>
      )}
    </form>
  );
}

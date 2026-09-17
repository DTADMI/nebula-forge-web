"use client";

import Link from "next/link";
import { Heart, ShieldCheck, Globe, Mail } from "lucide-react";
import { useTranslation } from "@/lib/i18n/provider";
import { getLiberapayDonateUrl } from "@/lib/support";

function renderRich(text: string) {
  return text
    .split(/\*\*(.+?)\*\*/g)
    .map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : part));
}

export default function SupportPage() {
  const { t } = useTranslation();
  const donateUrl = getLiberapayDonateUrl();

  const points = [
    { icon: ShieldCheck, text: t("support.whyIndependence") },
    { icon: Globe, text: t("support.whyNoAds") },
    { icon: Heart, text: t("support.whyProject") },
  ];

  return (
    <div className="container mx-auto max-w-3xl px-4 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight">{t("support.title")}</h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">{t("support.subtitle")}</p>
      </div>

      <section className="mb-14">
        <h2 className="text-2xl font-bold mb-6">{t("support.whyTitle")}</h2>
        <div className="space-y-4">
          {points.map((point, i) => (
            <div key={i} className="flex items-start gap-4 rounded-xl border border-border bg-card p-5">
              <point.icon className="h-6 w-6 text-primary mt-0.5 shrink-0" aria-hidden="true" />
              <p className="text-muted-foreground">{renderRich(point.text)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-8 text-center">
        <h2 className="text-2xl font-bold mb-3">{t("support.donateTitle")}</h2>
        <p className="text-muted-foreground mb-6 max-w-xl mx-auto">{t("support.donateDesc")}</p>

        {donateUrl ? (
          <>
            <a
              href={donateUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-royal-orange px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-royal-orange/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-orange/40 focus-visible:ring-offset-2"
            >
              <Heart className="h-5 w-5" aria-hidden="true" />
              {t("support.donateButton")}
            </a>
            <p className="mt-4 text-xs text-muted-foreground">{t("support.donateNote")}</p>
          </>
        ) : (
          <>
            <p className="text-muted-foreground mb-6">{t("support.noAccountNote")}</p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Mail className="h-5 w-5" aria-hidden="true" />
              {t("support.contactAlternative")}
            </Link>
          </>
        )}
      </section>
    </div>
  );
}

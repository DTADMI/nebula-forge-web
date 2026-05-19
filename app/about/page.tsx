"use client";

import Link from "next/link";
import { MapPin, Globe, Heart, Users, ArrowRight } from "lucide-react";
import { useTranslation } from "@/lib/i18n/provider";

export default function AboutPage() {
  const { t } = useTranslation();

  const VALUES = [
    { title: t("about.valueInnovation"), desc: t("about.valueInnovationDesc"), icon: Globe },
    { title: t("about.valueQuality"), desc: t("about.valueQualityDesc"), icon: Heart },
    { title: t("about.valueCommunity"), desc: t("about.valueCommunityDesc"), icon: Users },
    { title: t("about.valueGlobal"), desc: t("about.valueGlobalDesc"), icon: MapPin },
  ];

  return (
    <div className="container mx-auto max-w-4xl px-4 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight">{t("about.title")}</h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">{t("about.subtitle")}</p>
      </div>

      <section className="prose prose-gray dark:prose-invert max-w-none mb-16">
        <h2>{t("about.storyTitle")}</h2>
        <p>{t("about.story1")}</p>
        <p>{t("about.story2")}</p>
        <p>{t("about.story3")}</p>
      </section>

      <section className="mb-16">
        <h2 className="text-2xl font-bold text-center mb-8">{t("about.valuesTitle")}</h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {VALUES.map((value) => (
            <div key={value.title} className="rounded-xl border border-border bg-card p-6">
              <value.icon className="h-6 w-6 text-primary mb-3" />
              <h3 className="font-semibold">{value.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{value.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-16">
        <h2 className="text-2xl font-bold text-center mb-8">{t("about.teamTitle")}</h2>
        <div className="grid gap-6 sm:grid-cols-1 max-w-sm mx-auto">
          <div className="rounded-xl border border-border bg-card p-6 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <span className="text-xl font-bold text-primary">DT</span>
            </div>
            <h3 className="mt-4 font-semibold">{t("about.teamFounderName")}</h3>
            <p className="text-sm text-muted-foreground">{t("about.teamFounderRole")}</p>
            <p className="mt-2 text-sm text-muted-foreground">{t("about.teamFounderBio")}</p>
          </div>
        </div>
      </section>

      <section className="mb-16">
        <h2 className="text-2xl font-bold text-center mb-6">{t("about.locationTitle")}</h2>
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <MapPin className="mx-auto h-8 w-8 text-primary mb-3" />
          <p className="text-muted-foreground whitespace-pre-line">{t("about.locationAddress")}</p>
        </div>
      </section>

      <section className="text-center">
        <h2 className="text-2xl font-bold">{t("about.ctaTitle")}</h2>
        <p className="mt-3 text-muted-foreground">{t("about.ctaSubtitle")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-4">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            {t("about.ctaContact")}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/careers"
            className="inline-flex items-center gap-2 rounded-lg border border-border px-6 py-3 text-sm font-medium hover:bg-accent transition-colors"
          >
            {t("about.ctaCareers")}
          </Link>
        </div>
      </section>
    </div>
  );
}

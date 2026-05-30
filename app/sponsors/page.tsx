"use client";

import Link from "next/link";
import { Building2, Globe, TrendingUp, Shield } from "lucide-react";
import { useTranslation } from "@/lib/i18n/provider";
import { useFeatureFlags } from "@/lib/use-feature-flags";

const SPONSOR_TIERS = [
  { tier: "platinum", icon: Globe, color: "text-sky-400" },
  { tier: "gold", icon: TrendingUp, color: "text-amber" },
  { tier: "silver", icon: Shield, color: "text-slate-400" },
  { tier: "partner", icon: Building2, color: "text-royal-blue" },
];

export default function SponsorsPage() {
  const { t } = useTranslation();
  const { check, loading } = useFeatureFlags();

  if (!loading && !check("sponsors_page")) {
    return (
      <div className="container mx-auto max-w-md px-4 py-32 text-center">
        <h1 className="text-4xl font-bold tracking-tight">{t("errors.notFoundTitle")}</h1>
        <p className="mt-4 text-muted-foreground">{t("errors.notFoundMessage")}</p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          {t("errors.notFoundBackHome")}
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight">{t("sponsors.title")}</h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          {t("sponsors.subtitle")}
        </p>
      </div>

      <div className="rounded-xl border border-border bg-card p-8 mb-12">
        <h2 className="text-xl font-semibold mb-4">{t("sponsors.whyTitle")}</h2>
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="flex gap-3">
            <Globe className="h-5 w-5 text-royal-blue mt-0.5 shrink-0" />
            <div>
              <h3 className="font-medium text-sm">{t("sponsors.benefit1Title")}</h3>
              <p className="text-sm text-muted-foreground mt-1">{t("sponsors.benefit1Desc")}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <TrendingUp className="h-5 w-5 text-royal-green mt-0.5 shrink-0" />
            <div>
              <h3 className="font-medium text-sm">{t("sponsors.benefit2Title")}</h3>
              <p className="text-sm text-muted-foreground mt-1">{t("sponsors.benefit2Desc")}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Shield className="h-5 w-5 text-purple mt-0.5 shrink-0" />
            <div>
              <h3 className="font-medium text-sm">{t("sponsors.benefit3Title")}</h3>
              <p className="text-sm text-muted-foreground mt-1">{t("sponsors.benefit3Desc")}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Building2 className="h-5 w-5 text-royal-orange mt-0.5 shrink-0" />
            <div>
              <h3 className="font-medium text-sm">{t("sponsors.benefit4Title")}</h3>
              <p className="text-sm text-muted-foreground mt-1">{t("sponsors.benefit4Desc")}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-12">
        <h2 className="text-xl font-semibold text-center mb-6">{t("sponsors.tiersTitle")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SPONSOR_TIERS.map(({ tier, icon: Icon, color }) => (
            <div key={tier} className="rounded-xl border border-border bg-card p-6 text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 mb-3">
                <Icon className={`h-5 w-5 ${color}`} />
              </div>
              <h3 className="font-semibold capitalize">{t(`sponsors.tierLabel.${tier}`)}</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {t(`sponsors.tierDesc.${tier}`)}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="text-center rounded-xl border border-border bg-card p-8">
        <h2 className="text-xl font-semibold">{t("sponsors.ctaTitle")}</h2>
        <p className="mt-2 text-muted-foreground">{t("sponsors.ctaSubtitle")}</p>
        <a
          href="mailto:nebula.forge.digital.studio@gmail.com?subject=Sponsorship%20Inquiry"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          {t("common.buttons.getInTouch")}
        </a>
      </div>
    </div>
  );
}

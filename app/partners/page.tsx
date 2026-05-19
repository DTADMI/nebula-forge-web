"use client";

import { PartnerForm } from "@/components/partner-form";
import { Users, TrendingUp, Zap, Globe } from "lucide-react";
import { useTranslation } from "@/lib/i18n/provider";

export default function PartnersPage() {
  const { t } = useTranslation();

  const BENEFITS = [
    { title: t("partners.benefitAudiences"), desc: t("partners.benefitAudiencesDesc"), icon: Users },
    { title: t("partners.benefitVisibility"), desc: t("partners.benefitVisibilityDesc"), icon: TrendingUp },
    { title: t("partners.benefitTechnology"), desc: t("partners.benefitTechnologyDesc"), icon: Zap },
    { title: t("partners.benefitData"), desc: t("partners.benefitDataDesc"), icon: Globe },
  ];

  return (
    <div className="container mx-auto max-w-4xl px-4 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight">{t("partners.title")}</h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">{t("partners.subtitle")}</p>
      </div>

      <section className="mb-16">
        <h2 className="text-2xl font-bold text-center mb-8">{t("partners.benefitsTitle")}</h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {BENEFITS.map((benefit) => (
            <div key={benefit.title} className="rounded-xl border border-border bg-card p-6">
              <benefit.icon className="h-6 w-6 text-primary mb-3" />
              <h3 className="font-semibold">{benefit.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{benefit.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-16 rounded-xl border border-border bg-card p-8">
        <h2 className="text-2xl font-bold mb-6">{t("partners.howItWorksTitle")}</h2>
        <div className="grid gap-6 sm:grid-cols-3">
          {[
            { step: "1", title: t("partners.step1Title"), desc: t("partners.step1Desc") },
            { step: "2", title: t("partners.step2Title"), desc: t("partners.step2Desc") },
            { step: "3", title: t("partners.step3Title"), desc: t("partners.step3Desc") },
          ].map((s) => (
            <div key={s.step} className="text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">
                {s.step}
              </div>
              <h3 className="mt-3 font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-8">
        <h2 className="text-2xl font-bold mb-6">{t("partners.formTitle")}</h2>
        <PartnerForm />
      </section>
    </div>
  );
}

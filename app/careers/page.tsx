import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { getServerTranslations } from "@/lib/i18n/server";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Careers",
  description: "Join Nebula Forge Digital Studio — explore current job opportunities and apply.",
};

export default async function CareersPage() {
  const { t } = await getServerTranslations();

  return (
    <div className="container mx-auto max-w-4xl px-4 py-16 text-center">
      <h1 className="text-4xl font-bold tracking-tight">{t("careers.title")}</h1>
      <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
        {t("careers.subtitle")}
      </p>

      <div className="mt-12 rounded-xl border border-border bg-card p-8 max-w-lg mx-auto">
        <AlertCircle className="mx-auto h-10 w-10 text-amber mb-4" />
        <h2 className="font-semibold text-lg">{t("careers.hiringPaused")}</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {t("careers.hiringPausedMessage")}
        </p>
        <Link
          href="/contact"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          {t("careers.contactInstead")}
        </Link>
      </div>

      <div className="mt-12 prose prose-gray dark:prose-invert max-w-none text-left">
        <h2>{t("careers.whyTitle")}</h2>
        <ul>
          <li>{t("careers.reason1")}</li>
          <li>{t("careers.reason2")}</li>
          <li>{t("careers.reason3")}</li>
          <li>{t("careers.reason4")}</li>
          <li>{t("careers.reason5")}</li>
        </ul>
      </div>
    </div>
  );
}

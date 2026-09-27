import type { Metadata } from "next";
import { getServerTranslations } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerTranslations();
  return {
    title: t("legal.terms.title"),
    description: t("legal.terms.description"),
  };
}

export default async function TermsPage() {
  const { t } = await getServerTranslations();

  return (
    <div className="container mx-auto max-w-4xl px-4 py-16">
      <h1 className="text-4xl font-bold tracking-tight mb-8">{t("legal.terms.title")}</h1>
      <div className="prose prose-gray dark:prose-invert max-w-none">
        <p className="text-muted-foreground">{t("legal.lastUpdated")}</p>

        <h2>{t("legal.terms.heading1")}</h2>
        <p>{t("legal.terms.content1")}</p>

        <h2>{t("legal.terms.heading2")}</h2>
        <p>{t("legal.terms.content2")}</p>

        <h2>{t("legal.terms.heading3")}</h2>
        <p>{t("legal.terms.content3")}</p>

        <h2>{t("legal.terms.heading4")}</h2>
        <p>{t("legal.terms.content4")}</p>

        <h2>{t("legal.terms.heading5")}</h2>
        <p>{t("legal.terms.content5")}</p>

        <h2>{t("legal.terms.heading6")}</h2>
        <p>{t("legal.terms.content6")}</p>

        <h2>{t("legal.terms.heading7")}</h2>
        <p>{t("legal.terms.content7")}</p>

        <h2>{t("legal.terms.heading8")}</h2>
        <p>
          {t("legal.terms.content8")}{" "}
          <a
            href="mailto:nebula.forge.digital.studio@gmail.com?subject=Terms%20of%20Service"
            className="text-primary hover:underline"
          >
            {t("legal.contactEmail")}
          </a>
          .
        </p>
      </div>
    </div>
  );
}

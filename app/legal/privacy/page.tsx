import type { Metadata } from "next";
import { getServerTranslations } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerTranslations();
  return {
    title: t("legal.privacy.title"),
    description: t("legal.privacy.description"),
  };
}

export default async function PrivacyPage() {
  const { t } = await getServerTranslations();

  return (
    <div className="container mx-auto max-w-4xl px-4 py-16">
      <h1 className="text-4xl font-bold tracking-tight mb-8">{t("legal.privacy.title")}</h1>
      <div className="prose prose-gray dark:prose-invert max-w-none">
        <p className="text-muted-foreground">{t("legal.lastUpdated")}</p>

        <h2>{t("legal.privacy.heading1")}</h2>
        <p>{t("legal.privacy.content1")}</p>

        <h2>{t("legal.privacy.heading2")}</h2>
        <p>{t("legal.privacy.content2")}</p>

        <h2>{t("legal.privacy.heading3")}</h2>
        <p>{t("legal.privacy.content3")}</p>

        <h2>{t("legal.privacy.heading4")}</h2>
        <p>{t("legal.privacy.content4")}</p>

        <h2>{t("legal.privacy.heading5")}</h2>
        <p>{t("legal.privacy.content5")}</p>

        <h2>{t("legal.privacy.heading6")}</h2>
        <p>{t("legal.privacy.content6")}</p>

        <h2>{t("legal.privacy.heading7")}</h2>
        <p>
          {t("legal.privacy.content7")}{" "}
          <a
            href="mailto:nebula.forge.digital.studio@gmail.com?subject=Privacy%20Inquiry"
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

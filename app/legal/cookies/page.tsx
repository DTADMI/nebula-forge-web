import type { Metadata } from "next";
import { getServerTranslations } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerTranslations();
  return {
    title: t("legal.cookies.title"),
    description: t("legal.cookies.description"),
  };
}

export default async function CookiesPage() {
  const { t } = await getServerTranslations();

  return (
    <div className="container mx-auto max-w-4xl px-4 py-16">
      <h1 className="text-4xl font-bold tracking-tight mb-8">{t("legal.cookies.title")}</h1>
      <div className="prose prose-gray dark:prose-invert max-w-none">
        <p className="text-muted-foreground">{t("legal.lastUpdated")}</p>

        <h2>{t("legal.cookies.heading1")}</h2>
        <p>{t("legal.cookies.content1")}</p>

        <h2>{t("legal.cookies.heading2")}</h2>
        <p>{t("legal.cookies.content2")}</p>

        <h2>{t("legal.cookies.heading3")}</h2>
        <p>{t("legal.cookies.content3")}</p>

        <h2>{t("legal.cookies.heading4")}</h2>
        <p>{t("legal.cookies.content4")}</p>

        <h2>{t("legal.cookies.heading5")}</h2>
        <p>{t("legal.cookies.content5")}</p>

        <h2>{t("legal.cookies.heading6")}</h2>
        <p>
          {t("legal.cookies.content6")}{" "}
          <a
            href="mailto:nebula.forge.digital.studio@gmail.com?subject=Cookie%20Policy"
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

"use client";

import Link from "next/link";
import { useTranslation } from "@/lib/i18n/provider";

export default function NotFound() {
  const { t } = useTranslation();

  return (
    <div className="container mx-auto max-w-md px-4 py-32 text-center">
      <h1 className="text-6xl font-bold text-primary">404</h1>
      <h2 className="mt-4 text-2xl font-bold tracking-tight">{t("errors.notFoundTitle")}</h2>
      <p className="mt-2 text-muted-foreground">{t("errors.notFoundMessage")}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue/40 focus-visible:ring-offset-2"
        >
          {t("errors.notFoundBackHome")}
        </Link>
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 rounded-lg border border-border px-6 py-3 text-sm font-medium hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue/40 focus-visible:ring-offset-2"
        >
          {t("common.buttons.getInTouch")}
        </Link>
      </div>
    </div>
  );
}

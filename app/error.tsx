"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useTranslation } from "@/lib/i18n/provider";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useTranslation();

  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      console.error("Page error:", error);
    }
  }, [error]);

  return (
    <div className="container mx-auto max-w-md px-4 py-32 text-center">
      <h1 className="text-4xl font-bold tracking-tight">{t("errors.errorTitle")}</h1>
      <p className="mt-4 text-muted-foreground">{t("errors.errorMessage")}</p>
      {error.digest && (
        <p className="mt-2 text-xs text-muted-foreground">ID: {error.digest}</p>
      )}
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue/40 focus-visible:ring-offset-2"
        >
          {t("errors.errorRetry")}
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-border px-6 py-3 text-sm font-medium hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue/40 focus-visible:ring-offset-2"
        >
          {t("errors.notFoundBackHome")}
        </Link>
      </div>
    </div>
  );
}

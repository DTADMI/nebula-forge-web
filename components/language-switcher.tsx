"use client";

import { useI18n } from "@/lib/i18n/provider";
import type { LocaleCode } from "@/lib/i18n/config";
import { getExtendedLocales } from "@/lib/i18n/config";
import { useFeatureFlags } from "@/lib/use-feature-flags";
import { Globe } from "lucide-react";

export function LanguageSwitcher() {
  const { locale, setLocale } = useI18n();
  const { check, loading } = useFeatureFlags();

  const includeExtended = !loading && check("i18n_extended_locales");
  const visibleLocales = getExtendedLocales(includeExtended);

  if (visibleLocales.length <= 1) return null;

  const nextLocale = visibleLocales.find((l) => l.code !== locale)?.code as LocaleCode;

  return (
    <button
      type="button"
      onClick={() => nextLocale && setLocale(nextLocale)}
      className="rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue/40 focus-visible:ring-offset-2"
      aria-label={`Switch to ${nextLocale}`}
      title={`Switch to ${nextLocale}`}
    >
      <Globe className="h-5 w-5" />
      <span className="sr-only">{nextLocale}</span>
    </button>
  );
}

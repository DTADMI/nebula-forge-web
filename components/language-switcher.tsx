"use client";

import { useI18n } from "@/lib/i18n/provider";
import type { LocaleCode } from "@/lib/i18n/config";
import { getExtendedLocales } from "@/lib/i18n/config";
import { useFeatureFlags } from "@/lib/use-feature-flags";

export function LanguageSwitcher() {
  const { locale, setLocale } = useI18n();
  const { check, loading } = useFeatureFlags();

  const includeExtended = !loading && check("i18n_extended_locales");
  const availableLocales = getExtendedLocales(includeExtended);

  const visibleLocales = loading
    ? availableLocales
    : availableLocales.filter((l) => {
        if (l.code === "fr") return check("i18n_french");
        return true;
      });

  if (visibleLocales.length <= 1) return null;

  return (
    <div className="flex items-center gap-1 text-sm">
      {visibleLocales.map((l) => (
        <button
          key={l.code}
          type="button"
          onClick={() => setLocale(l.code as LocaleCode)}
          className={`rounded px-2 py-1 transition-colors ${
            locale === l.code
              ? "bg-primary/10 text-primary font-medium"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {l.nativeName.split(" ")[0]}
        </button>
      ))}
    </div>
  );
}

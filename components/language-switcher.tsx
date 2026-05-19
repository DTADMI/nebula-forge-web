"use client";

import { useI18n } from "@/lib/i18n/provider";
import type { LocaleCode } from "@/lib/i18n/config";
import { SUPPORTED_LOCALES } from "@/lib/i18n/config";

export function LanguageSwitcher() {
  const { locale, setLocale } = useI18n();

  return (
    <div className="flex items-center gap-1 text-sm">
      {SUPPORTED_LOCALES.map((l) => (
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

"use client";

import { useI18n } from "@/lib/i18n/provider";
import type { LocaleCode } from "@/lib/i18n/config";
import { getExtendedLocales } from "@/lib/i18n/config";
import { useFeatureFlags } from "@/lib/use-feature-flags";
import { Globe } from "lucide-react";
import { useRouter } from "next/navigation";

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n();
  const router = useRouter();
  const { check, loading } = useFeatureFlags();

  const includeExtended = !loading && check("i18n_extended_locales");
  const visibleLocales = getExtendedLocales(includeExtended);

  if (visibleLocales.length <= 1) return null;

  const nextLocale = visibleLocales.find((l) => l.code !== locale)?.code as LocaleCode;
  const switchLabel = nextLocale === "en" ? t("common.switchToEnglish") : t("common.switchToFrench");

  const switchLocale = () => {
    if (!nextLocale) return;
    // Update client state + cookie, then re-render the server components so
    // server-rendered content (blog notes, metadata blocks) follows the switch.
    setLocale(nextLocale);
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={switchLocale}
      className="rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue/40 focus-visible:ring-offset-2"
      aria-label={switchLabel}
      title={switchLabel}
      data-testid="language-switcher"
    >
      <Globe className="h-5 w-5" />
      <span className="sr-only">{nextLocale}</span>
    </button>
  );
}

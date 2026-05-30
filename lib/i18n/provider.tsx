"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { LocaleCode } from "./config";
import { defaultLocale, isRTL, getSupportedLanguage, COOKIE_NAME, COOKIE_MAX_AGE } from "./config";
import type { Translations } from "./translations/types";
import enTranslations from "./translations/en";
import frTranslations from "./translations/fr";

const isBrowser = typeof window !== "undefined";

const translationsMap: Record<LocaleCode, Translations> = {
  en: enTranslations,
  fr: frTranslations,
};

interface I18nContextType {
  locale: LocaleCode;
  setLocale: (locale: LocaleCode) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  isLoading: boolean;
  direction: "ltr" | "rtl";
}

const I18nContext = createContext<I18nContextType | null>(null);

function getNestedValue(obj: Record<string, unknown>, path: string): string {
  const keys = path.split(".");
  let current: unknown = obj;
  for (const key of keys) {
    if (current === null || current === undefined) return path;
    if (typeof current === "object") {
      current = (current as Record<string, unknown>)[key];
    } else {
      return path;
    }
  }
  return typeof current === "string" ? current : path;
}

function interpolate(value: string, params?: Record<string, string | number>): string {
  if (!params) return value;
  return value.replace(/\{(\w+)\}/g, (_, key) => {
    return params[key] !== undefined ? String(params[key]) : `{${key}}`;
  });
}

function resolveClientLocale(fallback: LocaleCode): LocaleCode {
  if (!isBrowser) return fallback;
  try {
    const stored = localStorage.getItem(COOKIE_NAME) as LocaleCode | null;
    if (stored && translationsMap[stored]) return stored;
  } catch {
    // Silent
  }
  if (navigator.languages) {
    for (const lang of navigator.languages) {
      const supported = getSupportedLanguage(lang);
      if (supported) return supported.code as LocaleCode;
      const base = lang.split("-")[0];
      const baseLocale = getSupportedLanguage(base);
      if (baseLocale) return baseLocale.code as LocaleCode;
    }
  }
  return fallback;
}

export function I18nProvider({
  children,
  initialLocale,
  initialTranslations,
}: {
  children: React.ReactNode;
  initialLocale?: LocaleCode;
  initialTranslations?: Translations;
}) {
  const [locale, setLocaleState] = useState<LocaleCode>(initialLocale ?? defaultLocale);
  const [translations, setTranslations] = useState<Translations>(
    initialTranslations ?? enTranslations
  );

  const loadTranslations = useCallback((localeCode: LocaleCode) => {
    setTranslations(translationsMap[localeCode] ?? enTranslations);
  }, []);

  // Re-resolve locale on client after hydration to pick up localStorage/browser preference
  useEffect(() => {
    if (!isBrowser) return;
    const resolved = resolveClientLocale(initialLocale ?? defaultLocale);
    if (resolved !== locale) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLocaleState(resolved);
      loadTranslations(resolved);
    }
    document.documentElement.lang = resolved;
    document.documentElement.dir = isRTL(resolved) ? "rtl" : "ltr";
    try {
      const isSecure = window.location.protocol === "https:";
      document.cookie = `${COOKIE_NAME}=${resolved}; path=/; max-age=${COOKIE_MAX_AGE}; samesite=lax${isSecure ? "; secure" : ""}`;
    } catch {
      // Silent
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Sync locale to DOM and storage on change
  useEffect(() => {
    if (!isBrowser) return;
    document.documentElement.lang = locale;
    document.documentElement.dir = isRTL(locale) ? "rtl" : "ltr";
    try {
      const isSecure = window.location.protocol === "https:";
      document.cookie = `${COOKIE_NAME}=${locale}; path=/; max-age=${COOKIE_MAX_AGE}; samesite=lax${isSecure ? "; secure" : ""}`;
    } catch {
      // Silent
    }
  }, [locale]);

  const setLocale = useCallback(
    (newLocale: LocaleCode) => {
      setLocaleState(newLocale);
      loadTranslations(newLocale);
      try {
        const isSecure = typeof window !== "undefined" && window.location.protocol === "https:";
        document.cookie = `${COOKIE_NAME}=${newLocale}; path=/; max-age=${COOKIE_MAX_AGE}; samesite=lax${isSecure ? "; secure" : ""}`;
      } catch {
        // Silent
      }
      document.documentElement.lang = newLocale;
      document.documentElement.dir = isRTL(newLocale) ? "rtl" : "ltr";
    },
    [loadTranslations]
  );

  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      const raw = getNestedValue(translations, key);
      return interpolate(raw, params);
    },
    [translations]
  );

  return (
    <I18nContext.Provider
      value={{
        locale,
        setLocale,
        t,
        isLoading: false,
        direction: isRTL(locale) ? "rtl" : "ltr",
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return ctx;
}

export function useTranslation() {
  const i18n = useI18n();
  return {
    t: i18n.t,
    locale: i18n.locale,
    setLocale: i18n.setLocale,
  };
}

export { SUPPORTED_LOCALES, defaultLocale, isRTL } from "./config";
export type { LocaleCode } from "./config";
export type { Translations } from "./translations/types";

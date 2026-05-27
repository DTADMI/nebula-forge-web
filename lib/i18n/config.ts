export type LocaleCode = "en" | "fr";

export interface Locale {
  code: LocaleCode;
  name: string;
  nativeName: string;
  direction: "ltr" | "rtl";
}

export const SUPPORTED_LOCALES: Locale[] = [
  { code: "en", name: "English", nativeName: "English", direction: "ltr" },
  { code: "fr", name: "French", nativeName: "Français", direction: "ltr" },
];

export const defaultLocale: LocaleCode = "fr";

export function getLanguage(code: string): Locale | undefined {
  return SUPPORTED_LOCALES.find((l) => l.code === code);
}

export function getSupportedLanguage(code: string): Locale | undefined {
  const exact = SUPPORTED_LOCALES.find((l) => l.code === code.toLowerCase());
  if (exact) return exact;
  const base = code.split("-")[0];
  return SUPPORTED_LOCALES.find((l) => l.code === base);
}

export function isRTL(code: LocaleCode): boolean {
  const locale = getLanguage(code);
  return locale?.direction === "rtl";
}

export const COOKIE_NAME = "nebula-forge-locale";
export const COOKIE_MAX_AGE = 365 * 24 * 60 * 60; // 1 year

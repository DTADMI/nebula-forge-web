"use client";

import { useEffect, useSyncExternalStore } from "react";
import frTranslations from "@/lib/i18n/translations/fr";
import enTranslations from "@/lib/i18n/translations/en";
import { COOKIE_NAME } from "@/lib/i18n/config";

// Global error boundary: it renders its own <html> outside the I18nProvider
// (Next.js requirement), so it reads the locale cookie directly and uses the
// translation objects instead of the React context. `useSyncExternalStore`
// lets the server render the default locale while the client switches to the
// cookie value after hydration, without a setState-in-effect.
type Locale = "en" | "fr";

function readLocaleCookie(): Locale {
  try {
    const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=([^;]+)`));
    const value = match?.[1];
    if (value === "en" || value === "fr") return value;
  } catch {
    // Cookie access can throw in hardened contexts; fall back to the default.
  }
  return "fr";
}

const subscribeCookie = () => () => {};
const getLocaleSnapshot = (): Locale => readLocaleCookie();
const getServerLocaleSnapshot = (): Locale => "fr";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const locale = useSyncExternalStore(subscribeCookie, getLocaleSnapshot, getServerLocaleSnapshot);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = "ltr";
  }, [locale]);

  const messages = locale === "en" ? enTranslations.errors : frTranslations.errors;

  return (
    <html lang={locale} dir="ltr">
      <body className="min-h-screen flex items-center justify-center bg-[#0f172a] font-sans antialiased text-white">
        <div className="text-center px-4">
          <h1 className="text-4xl font-bold">{messages.errorTitle}</h1>
          <p className="mt-4 text-white/70">{messages.errorMessage}</p>
          {error.digest && (
            <p className="mt-2 text-xs text-white/50">ID: {error.digest}</p>
          )}
          <button
            type="button"
            onClick={reset}
            className="mt-8 rounded-lg bg-white/20 px-6 py-3 text-sm font-medium text-white hover:bg-white/30 transition-colors"
          >
            {messages.errorRetry}
          </button>
        </div>
      </body>
    </html>
  );
}

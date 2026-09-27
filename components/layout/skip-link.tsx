"use client";

import { useI18n } from "@/lib/i18n";

// Client component so the label follows the active locale without reading
// cookies in the root layout (which Next 16 flags as a blocking route access
// outside <Suspense>).
export function SkipLink() {
  const { t } = useI18n();

  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground focus:ring-2 focus:ring-royal-blue/40 focus:ring-offset-2"
    >
      {t("common.skipToContent")}
    </a>
  );
}

"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useTranslation } from "@/lib/i18n/provider";
import { useMemo } from "react";

export default function Footer() {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  const FOOTER_LINKS = useMemo(
    () => ({
      [t("footer.products")]: [
        { label: "QuestHunt", href: "https://questhunt.app", external: true },
        { label: t("nav.upcoming"), href: "/upcoming" },
        { label: t("nav.blog"), href: "/blog" },
      ],
      [t("footer.about")]: [
        { label: t("nav.about"), href: "/about" },
        { label: t("nav.contact"), href: "/contact" },
        { label: t("nav.careers"), href: "/careers" },
        { label: t("nav.partners"), href: "/partners" },
      ],
      [t("footer.legal")]: [
        { label: t("nav.terms"), href: "/legal/terms" },
        { label: t("nav.privacy"), href: "/legal/privacy" },
        { label: t("nav.cookies"), href: "/legal/cookies" },
      ],
    }),
    [t]
  );

  return (
    <footer className="border-t border-border bg-card">
      <div className="container mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2 font-semibold text-lg">
              <Sparkles className="h-5 w-5 text-royal-green" />
              <span className="bg-gradient-to-r from-royal-green via-royal-blue to-purple bg-clip-text text-transparent">
                Nebula Forge
              </span>
            </Link>
            <p className="mt-3 text-sm text-muted-foreground">
              {t("common.studioDescription")}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              1825 Sainte-Rose Street, Montreal, QC H2K 4M1
            </p>
          </div>

          {Object.entries(FOOTER_LINKS).map(([heading, links]) => (
            <div key={heading}>
              <h3 className="text-sm font-semibold">{heading}</h3>
              <ul className="mt-3 space-y-2">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      target={link.external ? "_blank" : undefined}
                      rel={link.external ? "noopener noreferrer" : undefined}
                      className="text-sm text-muted-foreground hover:text-primary transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-border pt-6 text-center text-sm text-muted-foreground">
          {t("footer.copyright", { year })}
        </div>
      </div>
    </footer>
  );
}

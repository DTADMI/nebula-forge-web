"use client";

import Link from "next/link";
import Image from "next/image";
import { Instagram, Github, Youtube, Mail, MapPin, Heart } from "lucide-react";
import { useTranslation } from "@/lib/i18n/provider";
import { useMemo } from "react";
import { SUPPORT_URL } from "@/lib/support";

function MastodonIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2.5c-4.7 0-8.5 1.2-8.5 6.3v4.1c0 5.2 3.3 7.9 8.5 7.9 1.8 0 3.4-.3 4.6-1l-.1-1.8c-1.4.4-2.8.6-4.3.6-2.6 0-3.9-1.2-4-3.5v-.4h8.7c.2 0 .4 0 .6-.1 2.2-.4 3.5-1.8 3.5-5.2V8.8c0-5.1-3.8-6.3-8.5-6.3zm4.2 9.1H7.8V8.8c0-1.2.8-2 2.1-2 1.1 0 1.9.6 2.1 1.5l.1.6.1-.6c.2-.9 1-1.5 2.1-1.5 1.3 0 2 .8 2 2v2.8z" />
    </svg>
  );
}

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
        { label: t("nav.sponsors"), href: "/sponsors" },
      ],
      [t("footer.legal")]: [
        { label: t("nav.terms"), href: "/legal/terms" },
        { label: t("nav.privacy"), href: "/legal/privacy" },
        { label: t("nav.cookies"), href: "/legal/cookies" },
      ],
    }),
    [t]
  );

  const SOCIAL_LINKS = [
    { icon: Instagram, href: "https://www.instagram.com/nebulaforge", label: "Instagram" },
    { icon: Youtube, href: "https://www.youtube.com/@nebulaforge", label: "YouTube" },
    { icon: MastodonIcon, href: "https://mastodon.social/@nebulaforge", label: "Mastodon" },
    { icon: Github, href: "https://github.com/anomalyco", label: "GitHub" },
  ];

  return (
    <footer className="border-t border-border bg-card">
      <div className="container mx-auto max-w-7xl px-4 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          <div className="sm:col-span-2 lg:col-span-2">
            <Link href="/" className="flex items-center gap-3 mb-4">
              <div className="relative w-12 h-12">
                <Image
                  src="/images/NebulaForge_logo.png"
                  alt="Nebula Forge Logo"
                  width={48}
                  height={48}
                  className="object-contain"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-xl leading-none bg-gradient-to-r from-royal-green via-royal-blue to-purple bg-clip-text text-transparent">
                  Nebula Forge
                </span>
              </div>
            </Link>
            <p className="text-sm text-muted-foreground mb-4">{t("common.studioDescription")}</p>

            <a
              href={SUPPORT_URL || "/contact"}
              target={SUPPORT_URL ? "_blank" : undefined}
              rel={SUPPORT_URL ? "noopener noreferrer" : undefined}
              className="inline-flex items-center gap-2 rounded-lg bg-royal-orange/90 hover:bg-royal-orange text-white px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-orange/40 focus-visible:ring-offset-2 mb-4"
            >
              <Heart className="w-4 h-4" aria-hidden="true" />
              {t("footer.support")}
            </a>
            <p className="text-xs text-muted-foreground mb-6">{t("footer.supportHint")}</p>

            <div className="flex gap-3 mb-6">
              {SOCIAL_LINKS.map((social, index) => (
                <a
                  key={index}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-primary/10 transition-colors"
                  aria-label={social.label}
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>

            <ul className="space-y-2">
              <li>
                <a
                  href="mailto:nebula.forge.digital.studio@gmail.com"
                  className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  {t("common.buttons.getInTouch")}
                </a>
              </li>
              <li className="flex items-start gap-2 text-sm text-muted-foreground">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
                {t("about.locationAddress")}
              </li>
            </ul>
          </div>

          {Object.entries(FOOTER_LINKS).map(([heading, links]) => (
            <div key={heading}>
              <h3 className="text-sm font-semibold mb-4">{heading}</h3>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      target={link.external ? "_blank" : undefined}
                      rel={link.external ? "noopener noreferrer" : undefined}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">{t("footer.copyright", { year })}</p>
          <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground text-center">
            <span>{t("common.madeWith")}</span>
            <span className="text-royal-orange">{"\u2764"}</span>
            <span>{t("common.inMontreal")}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

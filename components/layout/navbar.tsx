"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useMemo, useCallback } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";
import { Menu, X, Sparkles } from "lucide-react";
import { useFeatureFlags } from "@/lib/use-feature-flags";
import { useTranslation } from "@/lib/i18n/provider";
import { LanguageSwitcher } from "@/components/language-switcher";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { check, loading } = useFeatureFlags();
  const { t } = useTranslation();

  const handleToggle = useCallback(() => setMobileOpen((prev) => !prev), []);
  const handleClose = useCallback(() => setMobileOpen(false), []);

  const NAV_LINKS_ALL = useMemo(
    () => [
      { href: "/", label: t("nav.home") },
      { href: "/about", label: t("nav.about") },
      { href: "/upcoming", label: t("nav.products") },
      { href: "/partners", label: t("nav.partners") },
      { href: "/blog", label: t("nav.blog") },
      { href: "/careers", label: t("nav.careers"), flag: "careers_page" },
      { href: "/contact", label: t("nav.contact") },
    ],
    [t]
  );

  const navLinks = useMemo(() => {
    if (pathname.startsWith("/admin")) return [];
    return NAV_LINKS_ALL.filter(
      (link) => !link.flag || loading || check(link.flag)
    );
  }, [NAV_LINKS_ALL, check, loading, pathname]);

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold text-lg">
          <Sparkles className="h-5 w-5 text-royal-green" />
          <span className="bg-gradient-to-r from-royal-green via-royal-blue to-purple bg-clip-text text-transparent">
            Nebula Forge
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                pathname === link.href
                  ? "text-primary"
                  : "text-muted-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <LanguageSwitcher />
          <ThemeToggle />
          <Link
            href="https://questhunt.app"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            QuestHunt
          </Link>
        </div>

        <button
          className="md:hidden p-2 text-muted-foreground"
          onClick={handleToggle}
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <nav className="md:hidden border-t border-border bg-background">
          <div className="container mx-auto px-4 py-4 space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={handleClose}
                className={cn(
                  "block py-2 text-sm font-medium transition-colors hover:text-primary",
                  pathname === link.href
                    ? "text-primary"
                    : "text-muted-foreground"
                )}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2">
              <LanguageSwitcher />
              <ThemeToggle />
              <Link
                href="https://questhunt.app"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
              >
                QuestHunt
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}

"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";
import { Menu, X, Home, Rocket, Globe, BarChart3, Mail, ClipboardList, Network, Dna } from "lucide-react";
import { useFeatureFlags } from "@/lib/use-feature-flags";
import { useTranslation } from "@/lib/i18n/provider";
import { LanguageSwitcher } from "@/components/language-switcher";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const toggleButtonRef = useRef<HTMLButtonElement | null>(null);
  const { check, loading } = useFeatureFlags();
  const { t } = useTranslation();

  const handleToggle = useCallback(() => setMobileOpen((prev) => !prev), []);
  const handleClose = useCallback(() => setMobileOpen(false), []);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleClick = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        toggleButtonRef.current &&
        !toggleButtonRef.current.contains(event.target as Node)
      ) {
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [mobileOpen]);

  const NAV_LINKS_ALL = useMemo(
    () => [
      { href: "/", label: t("nav.home"), icon: Home },
      { href: "/upcoming", label: t("nav.products"), icon: Rocket },
      { href: "/blog", label: t("nav.blog"), icon: Globe },
      { href: "/suivi", label: t("nav.suivi"), icon: ClipboardList },
      { href: "/cartographie", label: t("nav.cartographie"), icon: Network },
      { href: "/souche", label: t("nav.souche"), icon: Dna },
      { href: "/simulator", label: t("nav.simulator"), flag: "simulator_page", icon: BarChart3 },
      { href: "/contact", label: t("nav.contact"), icon: Mail },
    ],
    [t]
  );

  const LINK_COLORS: Record<string, string> = {
    "/": "hover:text-royal-green",
    "/about": "hover:text-royal-blue",
    "/upcoming": "hover:text-purple",
    "/partners": "hover:text-royal-orange",
    "/blog": "hover:text-royal-blue",
    "/simulator": "hover:text-auburn",
    "/careers": "hover:text-royal-green",
    "/sponsors": "hover:text-purple",
    "/cartographie": "hover:text-royal-blue",
    "/souche": "hover:text-royal-green",
    "/contact": "hover:text-royal-orange",
  };

  const navLinks = useMemo(() => {
    return NAV_LINKS_ALL.filter(
      (link) => !link.flag || loading || check(link.flag)
    );
  }, [NAV_LINKS_ALL, check, loading]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-2 sm:px-3 md:px-4 gap-2 md:gap-3">
        <Link href="/" className="flex items-center gap-2 group min-w-0 shrink-0">
          <div className="relative w-10 h-10 sm:w-11 sm:h-11 group-hover:scale-105 transition-transform">
            <Image
              src="/images/NebulaForge_logo.png"
              alt="Nebula Forge Logo"
              fill
              className="object-contain"
              priority
              sizes="44px"
            />
          </div>
          <div className="hidden sm:flex flex-col min-w-0">
            <span className="font-bold text-lg leading-none bg-gradient-to-r from-royal-green via-royal-blue to-purple bg-clip-text text-transparent">
              Nebula Forge
            </span>
            <span className="truncate text-[10px] text-muted-foreground tracking-wider uppercase hidden lg:block">
              {t("common.digitalStudio")}
            </span>
          </div>
        </Link>

        {/*
          Barre resserree et basculee a xl le 2026-11-27 : l'entree Souche a fait deborder
          la barre. Mesure avant correction : a 1024 px le selecteur de langue recouvrait
          « Contact » ; apres, la barre complete apparait a partir de 1280 px (87 px de
          marge) et le menu deroulant prend le relais en dessous.
        */}
        <nav className="hidden xl:flex min-w-0 items-center gap-0.5 lg:gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-medium transition-colors rounded-md px-1.5 lg:px-2 py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue/40 focus-visible:ring-offset-2 flex items-center gap-1 lg:gap-1.5 whitespace-nowrap",
                pathname === link.href
                  ? "text-primary bg-primary/10"
                  : `text-muted-foreground ${LINK_COLORS[link.href] || "hover:text-foreground"} hover:bg-accent`
              )}
            >
              <link.icon className="h-4 w-4 hidden xl:inline-block" aria-hidden="true" />
              <span>{link.label}</span>
            </Link>
          ))}
        </nav>

        <div className="hidden xl:flex items-center gap-1 lg:gap-2 shrink-0">
          <LanguageSwitcher />
          <ThemeToggle />
          <Link
            href="https://questhunt.app"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-primary px-2.5 lg:px-4 py-2 text-xs lg:text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue/40 focus-visible:ring-offset-2 whitespace-nowrap"
          >
            <span className="lg:hidden"><BarChart3 className="h-4 w-4" /></span>
            <span className="hidden lg:inline">{t("common.tryQuestHunt")}</span>
          </Link>
        </div>

        <button
          ref={toggleButtonRef}
          className="xl:hidden p-2 text-muted-foreground hover:text-foreground rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue/40 focus-visible:ring-offset-2 shrink-0"
          data-testid="mobile-menu-toggle"
          onClick={handleToggle}
          aria-label={t("common.toggleNavigation")}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      <div
        ref={menuRef}
        className={cn(
          "xl:hidden overflow-hidden transition-all duration-300 bg-background border-b border-border",
          mobileOpen ? "max-h-[85vh]" : "max-h-0"
        )}
      >
        <div className="container mx-auto px-4 py-4 flex flex-col gap-4 max-h-[calc(85vh-1rem)] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <span className="text-sm font-semibold text-foreground">{t("nav.menu")}</span>
            <button
              onClick={handleClose}
              className="p-1 rounded-lg hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue/40 focus-visible:ring-offset-2"
              aria-label={t("common.closeMenu")}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                `text-muted-foreground ${LINK_COLORS[link.href] || "hover:text-foreground"} transition-colors font-medium py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue/40 rounded`,
                pathname === link.href && "text-primary"
              )}
              onClick={handleClose}
            >
              {link.label}
            </Link>
          ))}

          <div className="py-2">
            <LanguageSwitcher />
          </div>

          <div className="flex flex-col gap-2 pt-2 border-t border-border">
            <ThemeToggle />
            <Link
              href="https://questhunt.app"
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleClose}
              className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground text-center hover:bg-primary/90 transition-colors"
            >
              {t("common.tryQuestHunt")}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}

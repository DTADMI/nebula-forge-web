"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  FileText,
  Flag,
  Handshake,
  LayoutDashboard,
  Mail,
  Rocket,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const adminLinks = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, accent: "text-royal-green" },
  { href: "/admin/feature-flags", label: "Feature Flags", icon: Flag, accent: "text-royal-blue" },
  { href: "/admin/upcoming", label: "Upcoming", icon: Rocket, accent: "text-purple" },
  { href: "/admin/cms", label: "Content", icon: FileText, accent: "text-royal-orange" },
  { href: "/admin/inquiries/contact", label: "Contact", icon: Mail, accent: "text-auburn" },
  { href: "/admin/inquiries/partners", label: "Partners", icon: Handshake, accent: "text-emerald" },
  { href: "/admin/settings", label: "Settings", icon: Settings, accent: "text-sapphire" },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3, accent: "text-gold" },
];

export function getAdminPageMeta(pathname: string) {
  const current = adminLinks.find(
    (link) => pathname === link.href || (link.href !== "/admin" && pathname.startsWith(link.href))
  );

  return {
    title: current?.label ?? "Admin",
    subtitle: "Nebula Forge administrative workspace",
  };
}

export function AdminSidebar({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();

  return (
    <>
      {isOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-background/70 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-label="Close admin navigation"
        />
      ) : null}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-72 border-r border-border bg-sidebar text-sidebar-foreground transition-transform duration-200",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-sidebar-border px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sidebar-primary/12">
                <Sparkles className="h-5 w-5 text-sidebar-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold">Nebula Forge</p>
                <p className="text-xs text-muted-foreground">Admin control center</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground lg:hidden"
              aria-label="Close admin navigation"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
            {adminLinks.map((link) => {
              const active =
                pathname === link.href || (link.href !== "/admin" && pathname.startsWith(link.href));

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={onClose}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors",
                    active
                      ? "bg-sidebar-accent text-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground"
                  )}
                >
                  <link.icon className={cn("h-4 w-4 shrink-0", active ? link.accent : "text-muted-foreground")} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-sidebar-border p-3">
            <Link
              href="/"
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
            >
              <Sparkles className="h-4 w-4 text-royal-green" />
              Back to Nebula Forge
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}

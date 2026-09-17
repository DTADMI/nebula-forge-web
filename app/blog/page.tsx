"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { getBlogPosts } from "@/lib/data";
import { useTranslation } from "@/lib/i18n/provider";

const PAGE_SIZES = [6, 12, 24];

const CATEGORY_TABS = [
  { key: "all", i18nKey: "blog.categories.all", match: [] as string[] },
  { key: "economy", i18nKey: "blog.categories.economy", match: ["economie politique", "economie"] },
  { key: "society", i18nKey: "blog.categories.society", match: ["democratie & societe", "societe", "urbanisme & societe", "justice & societe"] },
  { key: "design", i18nKey: "blog.categories.design", match: ["design & societe"] },
  { key: "health", i18nKey: "blog.categories.health", match: ["sante"] },
  { key: "philosophy", i18nKey: "blog.categories.philosophy", match: ["philosophie politique"] },
];

// Strip accents + lowercase for accent-insensitive category matching
const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Distinct colors per category (active + hover), per NF-UX-008
const TAB_COLORS: Record<string, { active: string; hover: string }> = {
  all: { active: "bg-primary text-primary-foreground", hover: "hover:bg-primary/10 hover:text-primary" },
  economy: { active: "bg-royal-green text-white", hover: "hover:bg-royal-green/10 hover:text-royal-green" },
  society: { active: "bg-royal-blue text-white", hover: "hover:bg-royal-blue/10 hover:text-royal-blue" },
  design: { active: "bg-purple text-white", hover: "hover:bg-purple/10 hover:text-purple" },
  health: { active: "bg-royal-orange text-white", hover: "hover:bg-royal-orange/10 hover:text-royal-orange" },
  philosophy: { active: "bg-auburn text-white", hover: "hover:bg-auburn/10 hover:text-auburn" },
};

export default function BlogPage() {
  const { t, locale } = useTranslation();
  const [activeTab, setActiveTab] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const listRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);

  const allPosts = useMemo(() => getBlogPosts(), []);

  const filteredPosts = useMemo(() => {
    if (activeTab === "all") return allPosts;
    const tab = CATEGORY_TABS.find((t) => t.key === activeTab);
    if (!tab || tab.match.length === 0) return allPosts;
    return allPosts.filter((p) => tab.match.some((m) => norm(m) === norm(p.category ?? "")));
  }, [activeTab, allPosts]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  const pagePosts = filteredPosts.slice(start, start + pageSize);

  const handleTab = (key: string) => {
    setActiveTab(key);
    setPage(1);
  };

  const handlePageSize = (size: number) => {
    setPageSize(size);
    setPage(1);
  };

  // On page/tab/page-size change, return focus + scroll to the top of the list
  // (nav controls live at the bottom; otherwise the user lands mid/bottom of the new page).
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const el = listRef.current;
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      el.focus({ preventScroll: true });
    }
  }, [safePage, activeTab, pageSize]);

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12 md:py-16">
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{t("blog.title")}</h1>
        <p className="mt-3 text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
          {t("blog.subtitle")}
        </p>
      </div>

      {/* Category tabs */}
      <nav
        className="flex flex-wrap justify-center gap-1.5 mb-8"
        role="tablist"
        aria-label={t("blog.filterByCategory")}
      >
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.key}
            role="tab"
            aria-selected={activeTab === tab.key}
            onClick={() => handleTab(tab.key)}
            className={`rounded-full px-3 py-1.5 text-xs md:text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
              activeTab === tab.key
                ? (TAB_COLORS[tab.key]?.active ?? "bg-primary text-primary-foreground")
                : `bg-secondary text-muted-foreground ${TAB_COLORS[tab.key]?.hover ?? "hover:text-foreground hover:bg-secondary/80"}`
            }`}
          >
            {t(tab.i18nKey)}
          </button>
        ))}
      </nav>

      <div ref={listRef} tabIndex={-1} className="grid gap-6 md:gap-8 outline-none">
        {pagePosts.map((post) => (
          <Link key={post.slug} href={`/blog/${post.slug}${post.contentEn ? "?lang=" + locale : ""}`}>
            <article className="rounded-xl border border-border bg-card p-5 md:p-6 transition-all hover:shadow-lg hover:border-primary/30">
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground mb-2">
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                  {post.category}
                </span>
                <time dateTime={post.date}>
                  {new Date(post.date).toLocaleDateString(locale === "fr" ? "fr-CA" : "en-CA", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </time>
              </div>
              <h2 className="text-lg md:text-xl font-semibold">{locale === "fr" ? post.title : (post.titleEn || post.title)}</h2>
              <p className="mt-2 text-muted-foreground text-sm md:text-base">{locale === "fr" ? post.excerpt : (post.excerptEn || post.excerpt)}</p>
            </article>
          </Link>
        ))}
      </div>

      {filteredPosts.length === 0 && (
        <div className="text-center py-16">
          <Calendar className="mx-auto h-10 w-10 text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold">{t("blog.noPosts")}</h2>
          <p className="mt-2 text-muted-foreground">{t("blog.noPostsMessage")}</p>
        </div>
      )}

      {/* Pagination + page-size selector */}
      {filteredPosts.length > 0 && (
        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            {t("blog.pageSize")}
            <select
              value={pageSize}
              onChange={(e) => handlePageSize(Number(e.target.value))}
              className="rounded-lg border border-border bg-card px-2 py-1.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              {PAGE_SIZES.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
              <option value={filteredPosts.length}>{t("blog.showAll")}</option>
            </select>
          </label>
          {filteredPosts.length > pageSize && (
            <nav className="flex items-center justify-between gap-3" aria-label="Pagination">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={safePage <= 1}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-40 disabled:pointer-events-none"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden />
            {t("blog.previous")}
          </button>
          <span className="text-sm text-muted-foreground">
            {t("blog.pageOf", { page: safePage, total: totalPages })}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={safePage >= totalPages}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-40 disabled:pointer-events-none"
          >
            {t("blog.next")}
            <ChevronRight className="h-4 w-4" aria-hidden />
          </button>
        </nav>
          )}
        </div>
      )}
    </div>
  );
}

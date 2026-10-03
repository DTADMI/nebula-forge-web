"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Calendar, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { norm, TAB_COLORS, categoryBadgeColor } from "@/lib/blog-category-colors";
import { useTranslation } from "@/lib/i18n/provider";

export interface BlogListPost {
  slug: string;
  date: string;
  category: string | null;
  title: string;
  titleEn: string | null;
  excerpt: string | null;
  excerptEn: string | null;
  hasEn: boolean;
}

const PAGE_SIZES = [6, 12, 24];

const CATEGORY_TABS = [
  { key: "all", i18nKey: "blog.categories.all", match: [] as string[] },
  { key: "economy", i18nKey: "blog.categories.economy", match: ["economie politique", "economie"] },
  { key: "society", i18nKey: "blog.categories.society", match: ["democratie & societe", "societe", "urbanisme & societe", "justice & societe"] },
  { key: "design", i18nKey: "blog.categories.design", match: ["design & societe"] },
  { key: "health", i18nKey: "blog.categories.health", match: ["sante"] },
  { key: "philosophy", i18nKey: "blog.categories.philosophy", match: ["philosophie politique"] },
];

const SORTS = [
  { key: "date-desc", i18nKey: "blog.sortDateDesc" },
  { key: "date-asc", i18nKey: "blog.sortDateAsc" },
  { key: "title-asc", i18nKey: "blog.sortTitleAsc" },
  { key: "title-desc", i18nKey: "blog.sortTitleDesc" },
];

const DEFAULT_SORT = "date-desc";
const DEFAULT_SIZE = 6;

export function BlogListClient({ posts }: { posts: BlogListPost[] }) {
  const { t, locale } = useTranslation();
  const searchParams = useSearchParams();

  // Etat initial derive des parametres d'URL : un lien partage reproduit la vue.
  const [activeTab, setActiveTab] = useState(() => {
    const value = searchParams.get("cat") ?? "all";
    return CATEGORY_TABS.some((tab) => tab.key === value) ? value : "all";
  });
  const [page, setPage] = useState(() => {
    const value = Number(searchParams.get("page"));
    return value > 0 ? value : 1;
  });
  const [pageSize, setPageSize] = useState(() => {
    const value = Number(searchParams.get("size"));
    return PAGE_SIZES.includes(value) ? value : DEFAULT_SIZE;
  });
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [sort, setSort] = useState(() => {
    const value = searchParams.get("sort") ?? DEFAULT_SORT;
    return SORTS.some((item) => item.key === value) ? value : DEFAULT_SORT;
  });

  const listRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);
  const paginationRef = useRef(false);

  // Defilement vers la liste UNIQUEMENT lors d'un changement de page : les
  // controles de pagination sont en bas de page, on ramene le lecteur au debut
  // de la liste. Jamais sur la recherche (chaque frappe volait le focus et
  // faisait sortir la barre de filtres du viewport).
  const goToPage = (next: number) => {
    paginationRef.current = true;
    setPage(next);
  };

  const filteredPosts = useMemo(() => {
    const tab = CATEGORY_TABS.find((entry) => entry.key === activeTab);
    const q = norm(query.trim());

    const matches = posts.filter((post) => {
      const inCategory =
        !tab || tab.match.length === 0 || tab.match.some((match) => norm(match) === norm(post.category ?? ""));
      if (!inCategory) return false;
      if (!q) return true;
      const haystack = norm(
        [post.title, post.titleEn, post.excerpt, post.excerptEn, post.category]
          .filter(Boolean)
          .join(" "),
      );
      return haystack.includes(q);
    });

    const titleOf = (post: BlogListPost) => (locale === "fr" ? post.title : post.titleEn || post.title);
    return matches.sort((a, b) => {
      switch (sort) {
        case "date-asc":
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        case "title-asc":
          return titleOf(a).localeCompare(titleOf(b), locale === "fr" ? "fr-CA" : "en-CA");
        case "title-desc":
          return titleOf(b).localeCompare(titleOf(a), locale === "fr" ? "fr-CA" : "en-CA");
        case "date-desc":
        default:
          return new Date(b.date).getTime() - new Date(a.date).getTime();
      }
    });
  }, [activeTab, posts, query, sort, locale]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  const pagePosts = filteredPosts.slice(start, start + pageSize);

  const hasActiveFilters = activeTab !== "all" || query.trim() !== "" || sort !== DEFAULT_SORT;

  const handleTab = (key: string) => {
    setActiveTab(key);
    setPage(1);
  };

  const handlePageSize = (size: number) => {
    setPageSize(size);
    setPage(1);
  };

  const clearFilters = () => {
    setQuery("");
    setActiveTab("all");
    setSort(DEFAULT_SORT);
    setPage(1);
  };

  // Refleter l'etat dans l'URL pour qu'un lien partage reproduise la meme vue.
  useEffect(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (activeTab !== "all") params.set("cat", activeTab);
    if (sort !== DEFAULT_SORT) params.set("sort", sort);
    if (pageSize !== DEFAULT_SIZE) params.set("size", String(pageSize));
    if (safePage > 1) params.set("page", String(safePage));
    const qs = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  }, [query, activeTab, sort, pageSize, safePage]);

  // On page change, return focus + scroll to the top of the list (nav controls
  // live at the bottom). Only pagination triggers this: typing in the search
  // field, or changing tab/sort/page-size, must never move the viewport or
  // steal focus from the control the reader is using.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (!paginationRef.current) return;
    paginationRef.current = false;
    const el = listRef.current;
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      el.focus({ preventScroll: true });
    }
  }, [safePage]);

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12 md:py-16">
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{t("blog.title")}</h1>
        <p className="mt-3 text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
          {t("blog.subtitle")}
        </p>
      </div>

      {/* Recherche + tri (NF-UX-007) */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="blog-search" className="mb-1.5 block text-xs font-medium text-muted-foreground">
            {t("blog.search")}
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <input
              id="blog-search"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={t("blog.searchPlaceholder")}
              className="w-full rounded-lg border border-border bg-card py-2 pl-9 pr-9 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setPage(1);
                }}
                aria-label={t("blog.clearFilters")}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            )}
          </div>
        </div>
        <div className="sm:w-56">
          <label htmlFor="blog-sort" className="mb-1.5 block text-xs font-medium text-muted-foreground">
            {t("blog.sortBy")}
          </label>
          <select
            id="blog-sort"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            {SORTS.map((item) => (
              <option key={item.key} value={item.key}>{t(item.i18nKey)}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Category tabs */}
      <nav
        className="flex flex-wrap justify-center gap-1.5 mb-4"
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

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <p aria-live="polite">
          {t("blog.resultsCount", { shown: filteredPosts.length, total: posts.length })}
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <X className="h-3 w-3" aria-hidden />
            {t("blog.clearFilters")}
          </button>
        )}
      </div>

      <div ref={listRef} tabIndex={-1} className="grid gap-6 md:gap-8 outline-none">
        {pagePosts.map((post) => (
          <Link key={post.slug} href={`/blog/${post.slug}`}>
            <article className="rounded-xl border border-border bg-card p-5 md:p-6 transition-all hover:shadow-lg hover:border-primary/30">
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground mb-2">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${categoryBadgeColor(post.category ?? "")}`}>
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
              <h2 className="text-lg md:text-xl font-semibold">
                {locale === "fr" ? post.title : (post.titleEn || post.title)}
              </h2>
              <p className="mt-2 text-muted-foreground text-sm md:text-base">
                {locale === "fr" ? post.excerpt : (post.excerptEn || post.excerpt)}
              </p>
            </article>
          </Link>
        ))}
      </div>

      {filteredPosts.length === 0 && (
        <div className="text-center py-16">
          <Calendar className="mx-auto h-10 w-10 text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold">{t("blog.noPosts")}</h2>
          <p className="mt-2 text-muted-foreground">{t("blog.noPostsMessage")}</p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-secondary"
            >
              <X className="h-3.5 w-3.5" aria-hidden />
              {t("blog.clearFilters")}
            </button>
          )}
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
            <nav className="flex items-center justify-between gap-3" aria-label={t("blog.pagination")}>
              <button
                onClick={() => goToPage(Math.max(1, safePage - 1))}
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
                onClick={() => goToPage(Math.min(totalPages, safePage + 1))}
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

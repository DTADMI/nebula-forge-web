"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Calendar, ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from "lucide-react";
import { TAB_COLORS, categoryBadgeColor } from "@/lib/blog-category-colors";
import { useTranslation } from "@/lib/i18n/provider";
import {
  LENGTH_KEYS,
  SORT_KEYS,
  filterAndSortPosts,
  hasActiveBlogFilters,
  type BlogLength,
  type BlogListPost,
  type BlogSort,
} from "@/lib/blog-filters";

export type { BlogListPost };

const PAGE_SIZES = [6, 12, 24];
const DEFAULT_SORT: BlogSort = "date-desc";
const DEFAULT_SIZE = 6;

const CATEGORY_TABS = [
  { key: "all", i18nKey: "blog.categories.all" },
  { key: "economy", i18nKey: "blog.categories.economy" },
  { key: "society", i18nKey: "blog.categories.society" },
  { key: "design", i18nKey: "blog.categories.design" },
  { key: "health", i18nKey: "blog.categories.health" },
  { key: "philosophy", i18nKey: "blog.categories.philosophy" },
];

const SORTS: { key: BlogSort; i18nKey: string }[] = [
  { key: "date-desc", i18nKey: "blog.sortDateDesc" },
  { key: "date-asc", i18nKey: "blog.sortDateAsc" },
  { key: "title-asc", i18nKey: "blog.sortTitleAsc" },
  { key: "title-desc", i18nKey: "blog.sortTitleDesc" },
  { key: "duration-desc", i18nKey: "blog.sortDurationDesc" },
  { key: "duration-asc", i18nKey: "blog.sortDurationAsc" },
];

const LENGTHS: { key: BlogLength; i18nKey: string }[] = [
  { key: "all", i18nKey: "blog.lengthAll" },
  { key: "short", i18nKey: "blog.lengthShort" },
  { key: "medium", i18nKey: "blog.lengthMedium" },
  { key: "long", i18nKey: "blog.lengthLong" },
];

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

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
  const [sort, setSort] = useState<BlogSort>(() => {
    const value = searchParams.get("sort") as BlogSort | null;
    return value && SORT_KEYS.includes(value) ? value : DEFAULT_SORT;
  });
  const [dateFrom, setDateFrom] = useState(() => {
    const value = searchParams.get("from") ?? "";
    return ISO_DATE.test(value) ? value : "";
  });
  const [dateTo, setDateTo] = useState(() => {
    const value = searchParams.get("to") ?? "";
    return ISO_DATE.test(value) ? value : "";
  });
  const [onlyEn, setOnlyEn] = useState(() => searchParams.get("lang") === "en");
  const [length, setLength] = useState<BlogLength>(() => {
    const value = searchParams.get("len") as BlogLength | null;
    return value && LENGTH_KEYS.includes(value) ? value : "all";
  });

  const listRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);
  const paginationRef = useRef(false);

  // Defilement vers la liste UNIQUEMENT lors d'un changement de page : les
  // controles de pagination sont en bas, on ramene le lecteur au debut de la
  // liste. Jamais sur un filtre : chaque frappe volait le focus et faisait
  // sortir la barre de filtres du viewport.
  const goToPage = (next: number) => {
    paginationRef.current = true;
    setPage(next);
  };

  const filterState = useMemo(
    () => ({ category: activeTab, query, dateFrom, dateTo, onlyEn, length, sort, locale }),
    [activeTab, query, dateFrom, dateTo, onlyEn, length, sort, locale]
  );

  const filteredPosts = useMemo(
    () => filterAndSortPosts(posts, filterState),
    [posts, filterState]
  );

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  const pagePosts = filteredPosts.slice(start, start + pageSize);

  const hasActiveFilters = hasActiveBlogFilters(filterState);

  const resetPage = () => setPage(1);

  const clearFilters = () => {
    setQuery("");
    setActiveTab("all");
    setSort(DEFAULT_SORT);
    setDateFrom("");
    setDateTo("");
    setOnlyEn(false);
    setLength("all");
    setPage(1);
  };

  // Refleter l'etat dans l'URL pour qu'un lien partage reproduise la meme vue.
  useEffect(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (activeTab !== "all") params.set("cat", activeTab);
    if (sort !== DEFAULT_SORT) params.set("sort", sort);
    if (dateFrom) params.set("from", dateFrom);
    if (dateTo) params.set("to", dateTo);
    if (onlyEn) params.set("lang", "en");
    if (length !== "all") params.set("len", length);
    if (pageSize !== DEFAULT_SIZE) params.set("size", String(pageSize));
    if (safePage > 1) params.set("page", String(safePage));
    const qs = params.toString();
    // Memorise la vue de la liste (filtres, tri, page) pour que le retour depuis
    // un article restaure exactement la meme liste.
    try {
      window.sessionStorage.setItem("nfw:blog-list-search", qs ? `?${qs}` : "");
    } catch {
      // Navigation privee: on perd seulement le retour exact.
    }
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  }, [query, activeTab, sort, dateFrom, dateTo, onlyEn, length, pageSize, safePage]);

  // On page change, return focus + scroll to the top of the list (nav controls
  // live at the bottom). Only pagination triggers this; filters must never move
  // the viewport or steal focus from the control the reader is using.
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

  const controlClass =
    "w-full rounded-lg border border-border bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40";
  const labelClass = "mb-1.5 block text-xs font-medium text-muted-foreground";

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12 md:py-16">
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{t("blog.title")}</h1>
        <p className="mt-3 text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
          {t("blog.subtitle")}
        </p>
      </div>

      {/* Recherche + tri (NF-UX-007) */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="blog-search" className={labelClass}>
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
                resetPage();
              }}
              placeholder={t("blog.searchPlaceholder")}
              className={`${controlClass} pl-9 pr-9`}
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  resetPage();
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
          <label htmlFor="blog-sort" className={labelClass}>
            {t("blog.sortBy")}
          </label>
          <select
            id="blog-sort"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as BlogSort);
              resetPage();
            }}
            className={controlClass}
          >
            {SORTS.map((item) => (
              <option key={item.key} value={item.key}>{t(item.i18nKey)}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Filtres avances : periode, langue, duree de lecture (NF-UX-007) */}
      <div className="mb-5 rounded-xl border border-border bg-card p-4">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />
          {t("blog.filters")}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="blog-from" className={labelClass}>
              {t("blog.dateFrom")}
            </label>
            <input
              id="blog-from"
              type="date"
              value={dateFrom}
              max={dateTo || undefined}
              onChange={(e) => {
                setDateFrom(e.target.value);
                resetPage();
              }}
              className={controlClass}
            />
          </div>
          <div>
            <label htmlFor="blog-to" className={labelClass}>
              {t("blog.dateTo")}
            </label>
            <input
              id="blog-to"
              type="date"
              value={dateTo}
              min={dateFrom || undefined}
              onChange={(e) => {
                setDateTo(e.target.value);
                resetPage();
              }}
              className={controlClass}
            />
          </div>
          <div>
            <label htmlFor="blog-length" className={labelClass}>
              {t("blog.lengthFilter")}
            </label>
            <select
              id="blog-length"
              value={length}
              onChange={(e) => {
                setLength(e.target.value as BlogLength);
                resetPage();
              }}
              className={controlClass}
            >
              {LENGTHS.map((item) => (
                <option key={item.key} value={item.key}>{t(item.i18nKey)}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <label className="flex items-center gap-2 py-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={onlyEn}
                onChange={(e) => {
                  setOnlyEn(e.target.checked);
                  resetPage();
                }}
                className="h-4 w-4 rounded border-border accent-primary"
              />
              {t("blog.onlyEn")}
            </label>
          </div>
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
            onClick={() => {
              setActiveTab(tab.key);
              resetPage();
            }}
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
          {hasActiveFilters
            ? t("blog.resultsFiltered", { shown: filteredPosts.length, total: posts.length })
            : t("blog.resultsCount", { shown: filteredPosts.length, total: posts.length })}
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
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3 w-3" aria-hidden />
                  {t("blog.readingTime", { minutes: post.readingMinutes })}
                </span>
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
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                resetPage();
              }}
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

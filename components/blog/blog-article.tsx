"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, BookOpen, Calendar, Clock3, Globe, Heart, List, Mail } from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";
import { formatPostDate } from "@/lib/format-date";
import { categoryBadgeColor } from "@/lib/blog-category-colors";
import { BlogAudioPlayer } from "@/components/blog/blog-audio-player";
import type { RelatedPost } from "@/lib/blog-related";

export interface BlogLangView {
  lang: "fr" | "en";
  title: string;
  excerpt: string | null;
  readingMinutes: number;
  isLongForm: boolean;
  format: string;
  audience: string;
  headings: { id: string; level: 2 | 3; label: string }[];
  audioText: string;
  body: ReactNode;
}

interface BlogArticleProps {
  fr: BlogLangView;
  en: BlogLangView | null;
  category: string;
  dateIso: string;
  /** Stable slug, forwarded to the audio player to remember the position. */
  storageKey?: string;
  /** Computed related notes (read next), computed at build time. */
  related?: RelatedPost[];
  /** Previous/next note in the published list order. */
  prev?: RelatedPost | null;
  next?: RelatedPost | null;
}

// The article is rendered server-side in every available language and the
// client picks one from the active locale. Switching language is therefore
// instant (no server round-trip, no manual refresh).
export function BlogArticle({ fr, en, category, dateIso, storageKey, related = [], prev = null, next = null }: BlogArticleProps) {
  const { t, locale, setLocale } = useI18n();
  // Retour vers la liste dans l'etat ou elle etait (filtres, tri, page),
  // memorise par la liste elle-meme lors de son dernier rendu.
  const [backHref, setBackHref] = useState("/blog");
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.sessionStorage.getItem("nfw:blog-list-search");
        if (saved) setBackHref(`/blog${saved}`);
      } catch {
        // Navigation privee: le lien par defaut reste /blog.
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  const view = locale === "en" && en ? en : fr;
  const hasEn = Boolean(en);
  // Fixed UTC zone, shared formatter: a date formatted with the machine's zone
  // differed between the build machine and the browser (React error #418 on
  // every note in production, 2026-11-09).
  const displayDate = formatPostDate(dateIso, locale);

  return (
    <div className="container mx-auto max-w-6xl px-4 pt-20 pb-10 md:pt-24 md:pb-16">
      <div className="flex items-center justify-between mb-10">
        <Link
          href={backHref}
          data-testid="blog-back-to-list"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="h-3 w-3" />
          {t("blog.backToBlog")}
        </Link>
        {hasEn && (
          <button
            type="button"
            onClick={() => setLocale(view.lang === "fr" ? "en" : "fr")}
            className="inline-flex items-center gap-1.5 text-xs rounded-full border border-border px-3 py-1 hover:bg-accent transition-colors"
            aria-label={view.lang === "fr" ? t("common.switchToEnglish") : t("common.switchToFrench")}
            data-testid="article-language-toggle"
          >
            <Globe className="h-3 w-3" />
            {view.lang === "fr" ? "EN" : "FR"}
          </button>
        )}
      </div>

      <article
        className={`blog-layout blog-format-${view.format} blog-audience-${view.audience}${view.isLongForm ? " blog-layout-long" : ""}`}
        data-blog-format={view.format}
        data-blog-audience={view.audience}
        lang={view.lang}
      >
        <header className="mx-auto max-w-4xl">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground mb-4">
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${categoryBadgeColor(category)}`}>
              {category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {displayDate}
            </span>
          </div>

          <h1 className="text-balance text-4xl font-bold tracking-tight md:text-5xl">{view.title}</h1>
          {view.excerpt && (
            <p className="mt-6 max-w-3xl text-lg leading-8 text-muted-foreground md:text-xl">{view.excerpt}</p>
          )}
          <div
            className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-border py-3 text-sm text-muted-foreground"
            aria-label={t("blog.articleDetails")}
          >
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="h-4 w-4" aria-hidden />
              {t("blog.readingTime", { minutes: view.readingMinutes })}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-4 w-4" aria-hidden />
              {t(view.isLongForm ? "blog.longForm" : "blog.articleFormat")}
            </span>
          </div>
        </header>

        <div className="mx-auto mt-8 max-w-4xl">
          <BlogAudioPlayer
            text={view.audioText}
            title={view.title}
            lang={view.lang}
            storageKey={storageKey}
            trackSelector="[data-audio-text-root]"
          />
        </div>

        {view.headings.length > 0 && (
          <nav className="blog-toc mx-auto mt-8 max-w-4xl" aria-label={t("blog.tableOfContents")}>
            <div className="flex items-center gap-2 text-sm font-semibold">
              <List className="h-4 w-4 text-primary" aria-hidden />
              {t("blog.tableOfContents")}
            </div>
            <ol className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              {view.headings.map((item) => (
                <li key={item.id} className={item.level === 3 ? "sm:pl-4" : ""}>
                  <a
                    href={`#${item.id}`}
                    className="text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        {view.body && (
          <div className="blog-reading-grid mt-10">
            {view.isLongForm && view.headings.length > 0 && (
              <aside className="blog-side-toc" aria-label={t("blog.tableOfContents")}>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("blog.inThisArticle")}
                </p>
                <ol className="mt-3 space-y-2 border-l border-border pl-3 text-sm">
                  {view.headings.map((item) => (
                    <li key={item.id} className={item.level === 3 ? "pl-3" : ""}>
                      <a href={`#${item.id}`} className="text-muted-foreground hover:text-primary">
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </aside>
            )}
            <div className="blog-prose prose prose-gray dark:prose-invert max-w-none" data-audio-text-root>{view.body}</div>
          </div>
        )}
      </article>

      {related.length > 0 && (
        <nav className="mx-auto mt-12 max-w-4xl" aria-label={t("blog.readNext")} data-testid="blog-related">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t("blog.readNext")}</p>
          <ul className="mt-3 grid gap-3">
            {related.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/blog/${item.slug}`}
                  data-testid="blog-related-link"
                  className="flex h-full flex-col gap-2 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/60 hover:bg-accent"
                >
                  <span className="font-medium leading-snug">
                    {locale === "en" && item.titleEn ? item.titleEn : item.title}
                  </span>
                  {item.category && (
                    <span
                      className={`inline-flex w-fit rounded-full px-2 py-0.5 text-[11px] font-medium ${categoryBadgeColor(item.category)}`}
                    >
                      {item.category}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div className="mx-auto max-w-4xl mt-12 rounded-2xl border border-border bg-card p-6 text-center">
        <p className="text-muted-foreground">{t("support.articleCta")}</p>
        <Link
          href="/soutien"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-royal-orange px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-royal-orange/90"
        >
          <Heart className="h-4 w-4" aria-hidden="true" />
          {t("support.articleCtaButton")}
        </Link>
        <p className="mt-4">
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            {t("home.cta.contactButton")}
          </Link>
        </p>
      </div>

      <nav
        className="mt-12 pt-8 border-t border-border flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        aria-label={t("blog.articleNavigation")}
        data-testid="blog-article-nav"
      >
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="h-3 w-3" />
          {t("blog.allPosts")}
        </Link>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          {prev && (
            <Link
              href={`/blog/${prev.slug}`}
              data-testid="blog-prev-article"
              className="rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground transition-colors hover:border-primary/60 hover:text-primary"
              title={locale === "en" && prev.titleEn ? prev.titleEn : prev.title}
            >
              <span className="block text-[11px] uppercase tracking-wider">← {t("blog.previous")}</span>
              <span className="block font-medium leading-snug text-foreground">
                {locale === "en" && prev.titleEn ? prev.titleEn : prev.title}
              </span>
            </Link>
          )}
          {next && (
            <Link
              href={`/blog/${next.slug}`}
              data-testid="blog-next-article"
              className="rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground transition-colors hover:border-primary/60 hover:text-primary sm:text-right"
              title={locale === "en" && next.titleEn ? next.titleEn : next.title}
            >
              <span className="block text-[11px] uppercase tracking-wider">{t("blog.next")} →</span>
              <span className="block font-medium leading-snug text-foreground">
                {locale === "en" && next.titleEn ? next.titleEn : next.title}
              </span>
            </Link>
          )}
        </div>
      </nav>
    </div>
  );
}

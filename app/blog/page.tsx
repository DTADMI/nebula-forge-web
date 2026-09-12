"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Calendar } from "lucide-react";
import { getBlogPosts } from "@/lib/data";
import { useTranslation } from "@/lib/i18n/provider";

const CATEGORY_TABS = [
  { key: "all", label: { fr: "Tous", en: "All" } },
  { key: "Economie", label: { fr: "Economie", en: "Economy" }, match: ["Economie politique", "Economie"] },
  { key: "Societe", label: { fr: "Societe", en: "Society" }, match: ["Democratie & Societe", "Societe", "Urbanisme & Societe", "Justice & Societe"] },
  { key: "Design", label: { fr: "Design", en: "Design" }, match: ["Design & Societe"] },
  { key: "Sante", label: { fr: "Sante", en: "Health" }, match: ["Sante"] },
  { key: "Philosophie", label: { fr: "Philosophie", en: "Philosophy" }, match: ["Philosophie politique"] },
];

export default function BlogPage() {
  const { t, locale } = useTranslation();
  const [activeTab, setActiveTab] = useState("all");

  const allPosts = useMemo(() => getBlogPosts(), []);

  const filteredPosts = useMemo(() => {
    if (activeTab === "all") return allPosts;
    const tab = CATEGORY_TABS.find((t) => t.key === activeTab);
    if (!tab?.match) return allPosts;
    return allPosts.filter((p) => tab.match!.includes(p.category ?? ""));
  }, [activeTab, allPosts]);

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12 md:py-16">
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{t("blog.title")}</h1>
        <p className="mt-3 text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
          {t("blog.subtitle")}
        </p>
      </div>

      {/* Category tabs */}
      <nav className="flex flex-wrap justify-center gap-1.5 mb-8" role="tablist" aria-label={locale === "fr" ? "Filtrer par categorie" : "Filter by category"}>
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.key}
            role="tab"
            aria-selected={activeTab === tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`rounded-full px-3 py-1.5 text-xs md:text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
              activeTab === tab.key
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80"
            }`}
          >
            {locale === "fr" ? tab.label.fr : tab.label.en}
          </button>
        ))}
      </nav>

      <div className="grid gap-6 md:gap-8">
        {filteredPosts.map((post) => (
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
    </div>
  );
}

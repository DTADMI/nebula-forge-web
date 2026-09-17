import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, BookOpen, Calendar, Clock3, Globe, List } from "lucide-react";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";
import { getBlogPost, getBlogPosts } from "@/lib/data";
import { categoryBadgeColor } from "@/lib/blog-category-colors";
import { getServerTranslations } from "@/lib/i18n/server";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string }>;
}

interface HeadingItem {
  id: string;
  level: 2 | 3;
  label: string;
}

function plainText(value: ReactNode): string {
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map(plainText).join("");
  return "";
}

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "section";
}

function prepareContent(content: string, title: string): string {
  const lines = content.split("\n");
  const titleKey = slugify(title);
  const firstHeading = lines.findIndex((line) => /^#\s+/.test(line.trim()));
  if (firstHeading >= 0 && slugify(lines[firstHeading].trim().replace(/^#\s+/, "")) === titleKey) {
    lines.splice(firstHeading, 1);
    if (lines[firstHeading] === "") lines.splice(firstHeading, 1);
  }
  return lines.join("\n").trim();
}

function extractHeadings(content: string): HeadingItem[] {
  const used = new Map<string, number>();
  return [...content.matchAll(/^(##|###)\s+(.+)$/gm)].map((match) => {
    const label = match[2].replace(/[*_`]/g, "").trim();
    const base = slugify(label);
    const count = used.get(base) ?? 0;
    used.set(base, count + 1);
    return { id: count === 0 ? base : `${base}-${count + 1}`, level: match[1].length as 2 | 3, label };
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [{ t }, post] = await Promise.all([
    getServerTranslations(),
    Promise.resolve(getBlogPost(slug)),
  ]);
  if (!post) return { title: t("blog.postNotFound") };

  return {
    title: post.title,
    description: post.excerpt ?? undefined,
  };
}

export async function generateStaticParams() {
  return getBlogPosts().map((post) => ({ slug: post.slug }));
}

export default async function BlogPostPage({ params, searchParams }: BlogPostPageProps) {
  const [{ slug }, { lang }] = await Promise.all([params, searchParams]);
  const [{ t, locale }, post] = await Promise.all([
    getServerTranslations(),
    Promise.resolve(getBlogPost(slug)),
  ]);

  if (!post) { notFound(); }

  // Determine display language: URL param > site locale, default fr
  const displayLang: "fr" | "en" = lang === "en" ? "en" : lang === "fr" ? "fr" : locale === "en" ? "en" : "fr";
  const useEn = displayLang === "en" && Boolean(post.contentEn);
  const displayContent = useEn ? post.contentEn! : post.content;
  const displayTitle = useEn && post.titleEn ? post.titleEn : post.title;
  const displayExcerpt = useEn && post.excerptEn ? post.excerptEn : post.excerpt;
  const content = prepareContent(displayContent ?? "", displayTitle);
  const headings = extractHeadings(content);
  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 220));
  const isLongForm = wordCount >= 1800 || headings.length >= 6;
  const headingIds = new Map<string, number>();
  const headingId = (children: ReactNode): string => {
    const label = plainText(children).trim();
    const base = slugify(label);
    const count = headingIds.get(base) ?? 0;
    headingIds.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  };

  // Build toggle URL
  const toggleLang = displayLang === "fr" ? "en" : "fr";
  const toggleHref = `/blog/${slug}?lang=${toggleLang}`;
  return (
    <div className="container mx-auto max-w-6xl px-4 py-10 md:py-16">
      <div className="flex items-center justify-between mb-10">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="h-3 w-3" />
          {t("blog.backToBlog")}
        </Link>
        {post.contentEn && (
          <a
            href={toggleHref}
            className="inline-flex items-center gap-1.5 text-xs rounded-full border border-border px-3 py-1 hover:bg-accent transition-colors"
          >
            <Globe className="h-3 w-3" />
            {displayLang === "fr" ? "EN" : "FR"}
          </a>
        )}
      </div>

      <article className={isLongForm ? "blog-layout blog-layout-long" : "blog-layout"}>
        <header className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground mb-4">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${categoryBadgeColor(post.category ?? "")}`}>
            {post.category}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {new Date(post.date).toLocaleDateString(locale === "fr" ? "fr-CA" : "en-CA", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </span>
        </div>

        <h1 className="text-balance text-4xl font-bold tracking-tight md:text-5xl">{displayTitle}</h1>
        {displayExcerpt && <p className="mt-6 max-w-3xl text-lg leading-8 text-muted-foreground md:text-xl">{displayExcerpt}</p>}
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-border py-3 text-sm text-muted-foreground" aria-label={t("blog.articleDetails")}>
          <span className="inline-flex items-center gap-1.5"><Clock3 className="h-4 w-4" aria-hidden />{t("blog.readingTime", { minutes: readingMinutes })}</span>
          <span className="inline-flex items-center gap-1.5"><BookOpen className="h-4 w-4" aria-hidden />{t(isLongForm ? "blog.longForm" : "blog.articleFormat")}</span>
        </div>
        </header>

        {headings.length > 0 && (
          <nav className="blog-toc mx-auto mt-8 max-w-4xl" aria-label={t("blog.tableOfContents")}>
            <div className="flex items-center gap-2 text-sm font-semibold"><List className="h-4 w-4 text-primary" aria-hidden />{t("blog.tableOfContents")}</div>
            <ol className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              {headings.map((item) => <li key={item.id} className={item.level === 3 ? "sm:pl-4" : ""}><a href={`#${item.id}`} className="text-muted-foreground underline-offset-4 hover:text-primary hover:underline">{item.label}</a></li>)}
            </ol>
          </nav>
        )}

        {content && (
          <div className="blog-reading-grid mt-10">
          {isLongForm && headings.length > 0 && <aside className="blog-side-toc" aria-label={t("blog.tableOfContents")}><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("blog.inThisArticle")}</p><ol className="mt-3 space-y-2 border-l border-border pl-3 text-sm">{headings.map((item) => <li key={item.id} className={item.level === 3 ? "pl-3" : ""}><a href={`#${item.id}`} className="text-muted-foreground hover:text-primary">{item.label}</a></li>)}</ol></aside>}
          <div className="blog-prose prose prose-gray dark:prose-invert max-w-none">
            <Markdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeSanitize]}
              components={{
                h2: ({ children, ...props }) => <h2 id={headingId(children)} {...props}>{children}</h2>,
                h3: ({ children, ...props }) => <h3 id={headingId(children)} {...props}>{children}</h3>,
                table: ({ children, ...props }) => <div className="blog-table-wrap"><table {...props}>{children}</table></div>,
                img: ({ alt, ...props }) => <img {...props} alt={alt ?? ""} loading="lazy" />,
              }}
            >
              {content}
            </Markdown>
          </div>
          </div>
        )}
      </article>

      <div className="mt-12 pt-8 border-t border-border">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="h-3 w-3" />
          {t("blog.allPosts")}
        </Link>
      </div>
    </div>
  );
}

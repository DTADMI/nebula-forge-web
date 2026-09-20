import type { Metadata } from "next";
import Link from "next/link";
import { isValidElement, type ReactNode } from "react";
import { ArrowLeft, BookOpen, Calendar, Clock3, Globe, Heart, List } from "lucide-react";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";
import { getBlogPost, getBlogPosts } from "@/lib/data";
import { categoryBadgeColor } from "@/lib/blog-category-colors";
import { getBlogReadingProfile, prepareBlogContent } from "@/lib/blog-reading";
import { getServerTranslations } from "@/lib/i18n/server";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string }>;
}

function plainText(value: ReactNode): string {
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map(plainText).join("");
  if (isValidElement<{ children?: ReactNode }>(value)) return plainText(value.props.children);
  return "";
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

  if (!post || post.status === "draft") { notFound(); }

  // Determine display language: URL param > site locale, default fr
  const displayLang: "fr" | "en" = lang === "en" ? "en" : lang === "fr" ? "fr" : locale === "en" ? "en" : "fr";
  const useEn = displayLang === "en" && Boolean(post.contentEn);
  const displayContent = useEn ? post.contentEn! : post.content;
  const displayTitle = useEn && post.titleEn ? post.titleEn : post.title;
  const displayExcerpt = useEn && post.excerptEn ? post.excerptEn : post.excerpt;
  const content = prepareBlogContent(displayContent ?? "", displayTitle);
  const profile = getBlogReadingProfile(post, content);
  const { headings } = profile;
  const isLongForm = profile.format === "long-form" || profile.format === "comparison";
  const headingIds = new Map<string, number>();
  const headingId = (children: ReactNode): string => {
    const label = plainText(children).trim();
    const expected = headings.find((heading) => heading.label === label && !headingIds.has(heading.id));
    if (expected) {
      headingIds.set(expected.id, 1);
      return expected.id;
    }
    return `section-${headingIds.size + 1}`;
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

      <article
        className={`blog-layout blog-format-${profile.format} blog-audience-${profile.audience}${isLongForm ? " blog-layout-long" : ""}`}
        data-blog-format={profile.format}
        data-blog-audience={profile.audience}
      >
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
          <span className="inline-flex items-center gap-1.5"><Clock3 className="h-4 w-4" aria-hidden />{t("blog.readingTime", { minutes: profile.readingMinutes })}</span>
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
                table: ({ children, ...props }) => <div className="blog-table-wrap"><table aria-label={t("blog.dataTable")} {...props}><caption className="sr-only">{t("blog.dataTable")}</caption>{children}</table></div>,
                th: ({ children, ...props }) => <th scope="col" {...props}>{children}</th>,
                img: ({ alt, ...props }) => <img {...props} alt={alt ?? ""} loading="lazy" />,
              }}
            >
              {content}
            </Markdown>
          </div>
          </div>
        )}
      </article>

      <div className="mx-auto max-w-4xl mt-12 rounded-2xl border border-border bg-card p-6 text-center">
        <p className="text-muted-foreground">{t("support.articleCta")}</p>
        <Link
          href="/soutien"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-royal-orange px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-royal-orange/90"
        >
          <Heart className="h-4 w-4" aria-hidden="true" />
          {t("support.articleCtaButton")}
        </Link>
      </div>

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

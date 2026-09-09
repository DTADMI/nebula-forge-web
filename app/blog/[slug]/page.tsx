import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Calendar, Globe } from "lucide-react";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";
import { getBlogPost, getBlogPosts } from "@/lib/data";
import { getServerTranslations } from "@/lib/i18n/server";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string }>;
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

  // Build toggle URL
  const toggleLang = displayLang === "fr" ? "en" : "fr";
  const toggleHref = `/blog/${slug}?lang=${toggleLang}`;
  const currentHref = `/blog/${slug}${displayLang === "en" ? "?lang=en" : ""}`;

  return (
    <div className="container mx-auto max-w-3xl px-4 py-16">
      <div className="flex items-center justify-between mb-8">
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

      <article>
        <div className="flex items-center gap-3 text-sm text-muted-foreground mb-3">
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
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

        <h1 className="text-4xl font-bold tracking-tight mb-8">{displayTitle}</h1>

        {displayContent && (
          <div className="prose prose-gray dark:prose-invert max-w-none">
            <Markdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize]}>
              {displayContent}
            </Markdown>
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

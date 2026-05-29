import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Calendar } from "lucide-react";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";
import { getBlogPost, getBlogPosts } from "@/lib/data";
import { getServerTranslations } from "@/lib/i18n/server";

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

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ t, locale }, post] = await Promise.all([
    getServerTranslations(),
    Promise.resolve(getBlogPost(slug)),
  ]);

  if (!post) {
    notFound();
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-16">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary mb-8"
      >
        <ArrowLeft className="h-3 w-3" />
        {t("blog.backToBlog")}
      </Link>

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

        <h1 className="text-4xl font-bold tracking-tight mb-8">{post.title}</h1>

        {post.content && (
          <div className="prose prose-gray dark:prose-invert max-w-none">
            <Markdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize]}>
              {post.content}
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

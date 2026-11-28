import type { Metadata } from "next";
import { isValidElement, type ReactNode } from "react";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";
import { remarkBlogBlocks } from "@/lib/blog-blocks-remark";
import { remarkBlogGlossary } from "@/lib/blog-glossary-remark";
import { remarkBlogInternalLinks } from "@/lib/blog-internal-links-remark";
import { blogSanitizeSchema } from "@/lib/blog-sanitize-schema";
import { getBlogPost, getBlogPosts, type BlogPost } from "@/lib/data";
import { getAdjacentPosts, getRelatedPosts } from "@/lib/blog-related";
import { getBlogReadingProfile, markdownToPlainText, prepareBlogContent } from "@/lib/blog-reading";
import { getServerTranslations, getTranslationsFor } from "@/lib/i18n/server";
import { BlogArticle, type BlogLangView } from "@/components/blog/blog-article";
import { ComparisonTable } from "@/components/blog/comparison-table";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

function plainText(value: ReactNode): string {
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map(plainText).join("");
  if (isValidElement<{ children?: ReactNode }>(value)) return plainText(value.props.children);
  return "";
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { locale } = await getServerTranslations();
  const post = getBlogPost(slug);
  if (!post) return {};

  const useEn = locale === "en" && Boolean(post.contentEn);
  const title = useEn && post.titleEn ? post.titleEn : post.title;
  const description = (useEn && post.excerptEn ? post.excerptEn : post.excerpt) ?? undefined;
  return {
    title,
    description,
    // Explicit sharing metadata: without it the card falls back to the layout
    // (generic title, no per-article image), which is why pasted links used to
    // unfurl with no thumbnail. `opengraph-image.tsx` provides the image.
    openGraph: {
      type: "article",
      title,
      description,
      url: `/blog/${post.slug}`,
      siteName: "Nebula Forge",
      locale: useEn ? "en_CA" : "fr_CA",
      publishedTime: post.date,
      ...(post.category ? { tags: [post.category] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export async function generateStaticParams() {
  return getBlogPosts().map((post) => ({ slug: post.slug }));
}

// Renders one language of a note on the server. Both languages are passed to
// the client so the reader can switch instantly.
function buildView(
  post: BlogPost,
  lang: "fr" | "en",
  t: (key: string, params?: Record<string, string | number>) => string
): BlogLangView {
  const useEn = lang === "en" && Boolean(post.contentEn);
  const raw = (useEn ? post.contentEn : post.content) ?? "";
  const title = useEn && post.titleEn ? post.titleEn : post.title;
  const excerpt = useEn && post.excerptEn ? post.excerptEn : post.excerpt;
  const content = prepareBlogContent(raw, title);
  const profile = getBlogReadingProfile(post, content);

  const headingIds = new Map<string, number>();
  const headingId = (children: ReactNode): string => {
    const label = plainText(children).trim();
    const expected = profile.headings.find(
      (heading) => heading.label === label && !headingIds.has(heading.id)
    );
    if (expected) {
      headingIds.set(expected.id, 1);
      return expected.id;
    }
    return `section-${headingIds.size + 1}`;
  };

  const body = content ? (
    <Markdown
      remarkPlugins={[remarkGfm, remarkBlogBlocks, remarkBlogGlossary, remarkBlogInternalLinks]}
      rehypePlugins={[[rehypeSanitize, blogSanitizeSchema]]}
      components={{
        h2: ({ children, node: _node, ...props }) => (
          <h2 id={headingId(children)} {...props}>
            {children}
          </h2>
        ),
        h3: ({ children, node: _node, ...props }) => (
          <h3 id={headingId(children)} {...props}>
            {children}
          </h3>
        ),
        table: ({ children, node: _node, ...props }) => (
          <ComparisonTable label={t("blog.dataTable")} {...props}>
            {children}
          </ComparisonTable>
        ),
        th: ({ children, node: _node, ...props }) => (
          <th scope="col" {...props}>
            {children}
          </th>
        ),
        img: ({ alt, node: _node, ...props }) => (
          // eslint-disable-next-line @next/next/no-img-element -- Markdown images have no intrinsic dimensions here; next/image requires width/height or fill.
          <img {...props} alt={alt ?? ""} loading="lazy" />
        ),
      }}
    >
      {content}
    </Markdown>
  ) : null;

  const isLongForm = profile.format === "long-form" || profile.format === "comparison";
  return {
    lang,
    title,
    excerpt: excerpt ?? null,
    readingMinutes: profile.readingMinutes,
    isLongForm,
    format: profile.format,
    audience: profile.audience,
    headings: profile.headings,
    audioText: content ? markdownToPlainText(content) : "",
    body,
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getBlogPost(slug);

  if (!post || post.status === "draft") {
    notFound();
  }

  const fr = buildView(post, "fr", getTranslationsFor("fr").t);
  const en = post.contentEn ? buildView(post, "en", getTranslationsFor("en").t) : null;
  // Computed at build time from the note's own text (no tracking, deterministic).
  const all = getBlogPosts();
  const related = getRelatedPosts(slug, all, 3);
  const { prev, next } = getAdjacentPosts(slug, all);

  return (
    <BlogArticle
      fr={fr}
      en={en}
      category={post.category ?? ""}
      dateIso={post.date}
      storageKey={slug}
      related={related}
      prev={prev}
      next={next}
    />
  );
}

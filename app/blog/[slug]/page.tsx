import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Calendar } from "lucide-react";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";

export const revalidate = 3600;

interface BlogPost {
  id: string;
  title: string;
  excerpt: string | null;
  content: string | null;
  category: string | null;
  date: string;
  slug: string;
}

const FALLBACK_POSTS: Record<string, BlogPost> = {
  "welcome-to-nebula-forge": {
    id: "welcome",
    title: "Welcome to Nebula Forge",
    excerpt: "Introducing our digital studio and the vision behind our multi-project portfolio.",
    date: "2026-05-01",
    category: "Announcements",
    slug: "welcome-to-nebula-forge",
    content: `Nebula Forge Digital Studio is proud to announce its launch. We are building a portfolio of innovative digital products across gaming, social platforms, finance, and creative tools.

Our flagship product, **QuestHunt**, is already live — transforming how people explore cities through gamified adventures. Behind it, a pipeline of exciting projects is taking shape.

## What We're Building

- **QuestHunt**: Gamified geocaching with virtual, physical, and hybrid quests
- **StoryForge**: Interactive narrative authoring platform
- **LibraKeeper**: Financial management for small businesses
- **VelvetGalaxy**: Social marketplace for artists and creators
- **GameHub**: WebGPU-powered gaming platform
- **AscentLegacy**: Worldbuilding exploring African civilizations

> "Building immersive digital experiences across gaming, social platforms, finance, and creative tools."

Follow our journey as we bring these projects to life.`,
  },
};

async function getPost(slug: string): Promise<BlogPost | null> {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("cms_blog_posts")
      .select("id, title, excerpt, content, category, published_at, slug")
      .eq("slug", slug)
      .eq("published", true)
      .single();

    if (error || !data) return FALLBACK_POSTS[slug] ?? null;

    return {
      id: data.id,
      title: data.title,
      excerpt: data.excerpt,
      content: data.content,
      category: data.category,
      date: data.published_at || new Date().toISOString(),
      slug: data.slug,
    };
  } catch {
    return FALLBACK_POSTS[slug] ?? null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Post Not Found" };

  return {
    title: post.title,
    description: post.excerpt ?? undefined,
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPost(slug);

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
        Back to Blog
      </Link>

      <article>
        <div className="flex items-center gap-3 text-sm text-muted-foreground mb-3">
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
            {post.category}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {new Date(post.date).toLocaleDateString("en-CA", {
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
          All Posts
        </Link>
      </div>
    </div>
  );
}

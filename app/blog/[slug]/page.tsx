import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Calendar } from "lucide-react";
import { notFound } from "next/navigation";

export const revalidate = 3600;

interface BlogPost {
  title: string;
  excerpt: string;
  date: string;
  category: string;
  slug: string;
  content?: string;
}

const POSTS: Record<string, BlogPost> = {
  "welcome-to-nebula-forge": {
    title: "Welcome to Nebula Forge",
    excerpt: "Introducing our digital studio and the vision behind our multi-project portfolio.",
    date: "2026-05-01",
    category: "Announcements",
    slug: "welcome-to-nebula-forge",
    content: `Nebula Forge Digital Studio is proud to announce its launch. We are building a portfolio of innovative digital products across gaming, social platforms, finance, and creative tools.

Our flagship product, QuestHunt, is already live — transforming how people explore cities through gamified adventures. Behind it, a pipeline of exciting projects is taking shape.

**What We're Building:**
- **QuestHunt**: Gamified geocaching with virtual, physical, and hybrid quests
- **StoryForge**: Interactive narrative authoring platform
- **LibraKeeper**: Financial management for small businesses
- **VelvetGalaxy**: Social marketplace for artists and creators
- **GameHub**: WebGPU-powered gaming platform
- **AscentLegacy**: Worldbuilding exploring African civilizations

Follow our journey as we bring these projects to life.`,
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = POSTS[slug];
  if (!post) return { title: "Post Not Found" };

  return {
    title: post.title,
    description: post.excerpt,
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = POSTS[slug];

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

        <div className="prose prose-gray dark:prose-invert max-w-none">
          {post.content?.split("\n\n").map((paragraph, i) => {
            if (paragraph.startsWith("**") && paragraph.endsWith("**")) {
              return (
                <h2 key={i} className="text-xl font-semibold mt-8 mb-3">
                  {paragraph.replace(/\*\*/g, "")}
                </h2>
              );
            }
            if (paragraph.startsWith("- ")) {
              return (
                <ul key={i} className="list-disc pl-6 space-y-1 my-3">
                  {paragraph.split("\n").map((item, j) => {
                    const cleaned = item.replace(/^- /, "");
                    const boldMatch = cleaned.match(/\*\*(.+?)\*\*/);
                    if (boldMatch) {
                      return (
                        <li key={j}>
                          <strong>{boldMatch[1]}</strong>
                          {cleaned.replace(/\*\*.+?\*\*/, "")}
                        </li>
                      );
                    }
                    return <li key={j}>{cleaned}</li>;
                  })}
                </ul>
              );
            }
            return (
              <p key={i} className="my-3 leading-relaxed">
                {paragraph}
              </p>
            );
          })}
        </div>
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

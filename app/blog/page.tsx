import { Suspense } from "react";
import type { Metadata } from "next";
import { getBlogPosts } from "@/lib/data";
import { estimateReadingMinutes } from "@/lib/blog-reading";
import { BlogListClient } from "@/components/blog/blog-list-client";
import type { BlogListPost } from "@/lib/blog-filters";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Analysis, essays and studio notes from Nebula Forge Digital Studio, including our editorial work on technology, politics and culture.",
};

// Server component: only the lightweight list projection is sent to the client.
// Importing getBlogPosts() inside a client component would ship every note body
// (FR + EN) to the browser - a large mobile payload we avoid here.
export default function BlogPage() {
  const posts: BlogListPost[] = getBlogPosts().map((post) => ({
    slug: post.slug,
    date: post.date,
    category: post.category ?? null,
    title: post.title,
    titleEn: post.titleEn ?? null,
    excerpt: post.excerpt ?? null,
    excerptEn: post.excerptEn ?? null,
    hasEn: Boolean(post.contentEn),
    readingMinutes: estimateReadingMinutes(post.content),
  }));

  // BlogListClient lit les parametres d'URL (vue partageable) : useSearchParams
  // exige une frontiere Suspense en rendu serveur.
  return (
    <Suspense fallback={null}>
      <BlogListClient posts={posts} />
    </Suspense>
  );
}

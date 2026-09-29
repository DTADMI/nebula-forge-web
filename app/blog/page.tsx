import { Suspense } from "react";
import { getBlogPosts } from "@/lib/data";
import { BlogListClient, type BlogListPost } from "@/components/blog/blog-list-client";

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
  }));

  // BlogListClient lit les parametres d'URL (vue partageable) : useSearchParams
  // exige une frontiere Suspense en rendu serveur.
  return (
    <Suspense fallback={null}>
      <BlogListClient posts={posts} />
    </Suspense>
  );
}

import Link from "next/link";
import { Calendar } from "lucide-react";

export const revalidate = 3600;

const FALLBACK_POSTS = [
  {
    title: "Welcome to Nebula Forge",
    excerpt: "Introducing our digital studio and the vision behind our multi-project portfolio.",
    date: "2026-05-01",
    category: "Announcements",
    slug: "welcome-to-nebula-forge",
  },
];

export default function BlogPage() {
  // Blog listing is static for now; dynamic DB fetch can be added later
  const posts = FALLBACK_POSTS;

  return (
    <div className="container mx-auto max-w-4xl px-4 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight">Blog</h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          News, updates, and insights from the Nebula Forge team.
        </p>
      </div>

      <div className="grid gap-8">
        {posts.map((post) => (
          <Link key={post.slug} href={`/blog/${post.slug}`}>
            <article className="rounded-xl border border-border bg-card p-6 transition-all hover:shadow-lg hover:border-primary/30">
              <div className="flex items-center gap-3 text-sm text-muted-foreground mb-2">
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                  {post.category}
                </span>
                <time dateTime={post.date}>
                  {new Date(post.date).toLocaleDateString("en-CA", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </time>
              </div>
              <h2 className="text-xl font-semibold">{post.title}</h2>
              <p className="mt-2 text-muted-foreground">{post.excerpt}</p>
            </article>
          </Link>
        ))}
      </div>

      {posts.length === 0 && (
        <div className="text-center py-16">
          <Calendar className="mx-auto h-10 w-10 text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold">No posts yet</h2>
          <p className="mt-2 text-muted-foreground">Check back soon for updates.</p>
        </div>
      )}
    </div>
  );
}

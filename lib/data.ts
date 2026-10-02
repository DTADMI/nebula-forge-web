import type { UpcomingProject } from "./projects";
import { UPCOMING_PROJECTS_DEFAULTS } from "./projects";
import { BLOG_POSTS } from "./blog-posts.generated";
import type { BlogPost } from "./blog-posts.generated";

export type { BlogPost };

const BLOG_POSTS_BY_SLUG: Record<string, BlogPost> = Object.fromEntries(
  BLOG_POSTS.map((p) => [p.slug, p])
);

export function getDefaultProjects(): UpcomingProject[] {
  const now = new Date().toISOString();
  return UPCOMING_PROJECTS_DEFAULTS.map((p) => ({
    ...p,
    createdAt: now,
    updatedAt: now,
  }));
}

// Published notes only (status "draft" and "review" are excluded from the
// public site, sitemap and static generation). getBlogPost() still resolves any slug.
export function getBlogPosts(): BlogPost[] {
  return BLOG_POSTS.filter((p) => p.status !== "draft" && p.status !== "review");
}

export function getBlogPost(slug: string): BlogPost | null {
  return BLOG_POSTS_BY_SLUG[slug] ?? null;
}

export function getProject(slug: string): UpcomingProject | null {
  const raw = UPCOMING_PROJECTS_DEFAULTS.find((p) => p.slug === slug);
  if (!raw) return null;
  return { ...raw, createdAt: "", updatedAt: "" };
}

export function getProjectSlugs(): string[] {
  return UPCOMING_PROJECTS_DEFAULTS.map((p) => p.slug);
}

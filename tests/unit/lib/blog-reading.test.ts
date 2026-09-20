import { describe, expect, it } from "vitest";
import { getBlogPosts } from "@/lib/data";
import { getBlogReadingProfile, prepareBlogContent } from "@/lib/blog-reading";

describe("blog reading profiles", () => {
  it("routes the provincial election comparison to the comparison layout", () => {
    const post = getBlogPosts().find((candidate) => candidate.slug === "elections-provinciales-2026-programmes-partis-impacts");
    expect(post).toBeDefined();
    if (!post) return;

    const content = prepareBlogContent(post.content ?? "", post.title);
    const profile = getBlogReadingProfile(post, content);
    expect(profile.format).toBe("comparison");
    expect(profile.hasTable).toBe(true);
    expect(profile.showSideTableOfContents).toBe(true);
  });

  it("assigns a valid reading profile to every published post", () => {
    for (const post of getBlogPosts()) {
      const content = prepareBlogContent(post.content ?? "", post.title);
      const profile = getBlogReadingProfile(post, content);
      expect(profile.wordCount, post.slug).toBeGreaterThan(0);
      expect(profile.readingMinutes, post.slug).toBeGreaterThanOrEqual(1);
      expect(["brief", "structured", "comparison", "long-form", "simulator"]).toContain(profile.format);
    }
  });
});

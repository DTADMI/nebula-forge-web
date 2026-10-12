import { describe, expect, it } from "vitest";

import {
  extractBlogLinks,
  extractGlossaryAnchors,
  getAdjacentPosts,
  getRelatedPosts,
  titleTokens,
} from "@/lib/blog-related";
import type { BlogPost } from "@/lib/blog-posts.generated";
import { getBlogPosts } from "@/lib/data";

function post(partial: Partial<BlogPost> & { slug: string }): BlogPost {
  return {
    id: partial.slug,
    title: partial.title ?? partial.slug,
    titleEn: partial.titleEn ?? null,
    excerpt: null,
    excerptEn: null,
    content: partial.content ?? "",
    contentEn: null,
    category: partial.category ?? null,
    date: partial.date ?? "2026-01-01",
    status: partial.status ?? "published",
    slug: partial.slug,
  };
}

const corpus: BlogPost[] = [
  post({
    slug: "source",
    title: "Esclavage moderne et surexploitation",
    category: "Économie politique",
    date: "2026-03-01",
    content: "Voir /blog/linked-note et /glossaire#labor-exploitation.",
  }),
  post({
    slug: "linked-note",
    title: "Le travail forcé contemporain",
    category: "Démocratie & Société",
    date: "2026-02-01",
    content: "Un texte lié.",
  }),
  post({
    slug: "same-category",
    title: "Rentes et profit",
    category: "Économie politique",
    date: "2026-01-15",
    content: "Aucun lien.",
  }),
  post({
    slug: "same-glossary",
    title: "Exploitation au travail",
    category: "Philosophie politique",
    date: "2026-01-10",
    content: "Voir /glossaire#labor-exploitation.",
  }),
  post({
    slug: "unrelated",
    title: "Un thème sans rapport",
    category: "Santé",
    date: "2025-12-01",
    content: "Rien de commun.",
  }),
];

describe("blog-related", () => {
  it("extracts blog links and glossary anchors", () => {
    expect([...extractBlogLinks("a /blog/foo and /blog/bar")]).toEqual(["foo", "bar"]);
    expect([...extractGlossaryAnchors("/glossaire#rent-control")]).toEqual(["rent-control"]);
  });

  it("tokenises titles and drops stopwords and short words", () => {
    const tokens = titleTokens("Le mythe du génie et de la création");
    expect(tokens.has("genie")).toBe(true);
    expect(tokens.has("creation")).toBe(true);
    expect(tokens.has("mythe")).toBe(true);
    expect(tokens.has("dans")).toBe(false);
  });

  it("never suggests the article itself and respects the limit", () => {
    const related = getRelatedPosts("source", corpus, 3);
    expect(related.length).toBeLessThanOrEqual(3);
    expect(related.map((r) => r.slug)).not.toContain("source");
  });

  it("ranks an explicitly linked note first", () => {
    const related = getRelatedPosts("source", corpus, 3);
    expect(related[0].slug).toBe("linked-note");
  });

  it("falls back to recent notes to fill the limit", () => {
    const related = getRelatedPosts("source", corpus, 5);
    // corpus has 5 posts, minus the source = 4 candidates.
    expect(related).toHaveLength(4);
  });

  it("is deterministic", () => {
    const a = getRelatedPosts("source", corpus, 3).map((r) => r.slug);
    const b = getRelatedPosts("source", corpus, 3).map((r) => r.slug);
    expect(a).toEqual(b);
  });

  it("excludes drafts and reviews", () => {
    const withDraft = [...corpus, post({ slug: "draft-note", status: "draft", category: "Économie politique" })];
    const related = getRelatedPosts("source", withDraft, 4);
    expect(related.map((r) => r.slug)).not.toContain("draft-note");
  });

  it("computes prev/next without returning the current note", () => {
    const { prev, next } = getAdjacentPosts("same-category", corpus);
    expect(prev?.slug).not.toBe("same-category");
    expect(next?.slug).not.toBe("same-category");
  });

  it("handles the first and last notes", () => {
    const first = getAdjacentPosts("source", corpus);
    expect(first.prev).toBeNull();
    expect(first.next?.slug).toBe("linked-note");
    const last = getAdjacentPosts("unrelated", corpus);
    expect(last.next).toBeNull();
  });

  it("returns real suggestions for every published note in the corpus", () => {
    const posts = getBlogPosts();
    for (const p of posts) {
      const related = getRelatedPosts(p.slug, posts, 3);
      expect(related.some((r) => r.slug === p.slug)).toBe(false);
      expect(related.length).toBeGreaterThan(0);
    }
  });
});

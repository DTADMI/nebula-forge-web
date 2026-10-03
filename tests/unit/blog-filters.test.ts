import { describe, expect, it } from "vitest";
import {
  filterAndSortPosts,
  hasActiveBlogFilters,
  type BlogFilterState,
  type BlogListPost,
} from "@/lib/blog-filters";

const posts: BlogListPost[] = [
  { slug: "a", date: "2026-09-17", category: "Économie politique", title: "Budget", titleEn: "Budget", excerpt: "impôts", excerptEn: "taxes", hasEn: true, readingMinutes: 3 },
  { slug: "b", date: "2026-09-20", category: "Démocratie & Société", title: "Démocratie", titleEn: "Democracy", excerpt: "vote", excerptEn: "vote", hasEn: false, readingMinutes: 8 },
  { slug: "c", date: "2026-10-02", category: "Philosophie politique", title: "Aliénation", titleEn: "Alienation", excerpt: "travail", excerptEn: "work", hasEn: true, readingMinutes: 15 },
];

function state(overrides: Partial<BlogFilterState> = {}): BlogFilterState {
  return {
    category: "all",
    query: "",
    dateFrom: "",
    dateTo: "",
    onlyEn: false,
    length: "all",
    sort: "date-desc",
    locale: "fr",
    ...overrides,
  };
}

describe("filterAndSortPosts", () => {
  it("filters by date range", () => {
    const result = filterAndSortPosts(posts, state({ dateFrom: "2026-09-18", dateTo: "2026-09-30" }));
    expect(result.map((p) => p.slug)).toEqual(["b"]);
  });

  it("filters by reading length buckets", () => {
    expect(filterAndSortPosts(posts, state({ length: "short" })).map((p) => p.slug)).toEqual(["a"]);
    expect(filterAndSortPosts(posts, state({ length: "medium" })).map((p) => p.slug)).toEqual(["b"]);
    expect(filterAndSortPosts(posts, state({ length: "long" })).map((p) => p.slug)).toEqual(["c"]);
  });

  it("filters by language availability", () => {
    expect(filterAndSortPosts(posts, state({ onlyEn: true })).map((p) => p.slug)).toEqual(["c", "a"]);
  });

  it("matches a search term accent- and case-insensitively", () => {
    expect(filterAndSortPosts(posts, state({ query: "IMPOTS" })).map((p) => p.slug)).toEqual(["a"]);
    expect(filterAndSortPosts(posts, state({ query: "alienation" })).map((p) => p.slug)).toEqual(["c"]);
  });

  it("filters by category exact match", () => {
    expect(filterAndSortPosts(posts, state({ category: "economy" })).map((p) => p.slug)).toEqual(["a"]);
    expect(filterAndSortPosts(posts, state({ category: "philosophy" })).map((p) => p.slug)).toEqual(["c"]);
  });

  it("sorts by duration ascending and descending", () => {
    expect(filterAndSortPosts(posts, state({ sort: "duration-asc" })).map((p) => p.slug)).toEqual(["a", "b", "c"]);
    expect(filterAndSortPosts(posts, state({ sort: "duration-desc" })).map((p) => p.slug)).toEqual(["c", "b", "a"]);
  });

  it("combines filters (date + language + query)", () => {
    const result = filterAndSortPosts(
      posts,
      state({ dateFrom: "2026-09-01", onlyEn: true, query: "travail" })
    );
    expect(result.map((p) => p.slug)).toEqual(["c"]);
  });
});

describe("hasActiveBlogFilters", () => {
  it("is false for the default view", () => {
    expect(hasActiveBlogFilters(state())).toBe(false);
  });

  it("is true as soon as a filter is set", () => {
    expect(hasActiveBlogFilters(state({ dateFrom: "2026-09-18" }))).toBe(true);
    expect(hasActiveBlogFilters(state({ onlyEn: true }))).toBe(true);
    expect(hasActiveBlogFilters(state({ length: "long" }))).toBe(true);
  });
});

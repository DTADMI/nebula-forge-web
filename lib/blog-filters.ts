import { norm } from "./blog-category-colors";

/** Lightweight projection of a note sent to the blog list (no body). */
export interface BlogListPost {
  slug: string;
  date: string;
  category: string | null;
  title: string;
  titleEn: string | null;
  excerpt: string | null;
  excerptEn: string | null;
  hasEn: boolean;
  readingMinutes: number;
}

export type BlogLength = "all" | "short" | "medium" | "long";
export type BlogSort =
  | "date-desc"
  | "date-asc"
  | "title-asc"
  | "title-desc"
  | "duration-desc"
  | "duration-asc";

export interface BlogFilterState {
  category: string;
  query: string;
  dateFrom: string;
  dateTo: string;
  onlyEn: boolean;
  length: BlogLength;
  sort: BlogSort;
  locale: "fr" | "en";
}

/** Category tabs: a key maps to the normalized category labels it accepts. */
export const CATEGORY_MATCH: Record<string, string[]> = {
  all: [],
  economy: ["economie politique", "economie"],
  society: ["democratie & societe", "societe", "urbanisme & societe", "justice & societe"],
  design: ["design & societe"],
  health: ["sante"],
  philosophy: ["philosophie politique"],
};

export const SORT_KEYS: BlogSort[] = [
  "date-desc",
  "date-asc",
  "title-asc",
  "title-desc",
  "duration-desc",
  "duration-asc",
];

export const LENGTH_KEYS: BlogLength[] = ["all", "short", "medium", "long"];

// Reading-length buckets in minutes.
export const SHORT_MAX = 5;
export const MEDIUM_MAX = 10;

function matchesLength(minutes: number, length: BlogLength): boolean {
  switch (length) {
    case "short":
      return minutes < SHORT_MAX;
    case "medium":
      return minutes >= SHORT_MAX && minutes <= MEDIUM_MAX;
    case "long":
      return minutes > MEDIUM_MAX;
    default:
      return true;
  }
}

/** A date string is an ISO calendar day; string comparison is chronological. */
function matchesDate(date: string, from: string, to: string): boolean {
  if (from && date < from) return false;
  if (to && date > to) return false;
  return true;
}

export function matchesPost(post: BlogListPost, state: BlogFilterState): boolean {
  const match = CATEGORY_MATCH[state.category];
  if (match && match.length > 0) {
    const category = norm(post.category ?? "");
    if (!match.some((entry) => norm(entry) === category)) return false;
  }

  if (state.onlyEn && !post.hasEn) return false;

  if (!matchesLength(post.readingMinutes, state.length)) return false;

  if (!matchesDate(post.date, state.dateFrom, state.dateTo)) return false;

  const q = norm(state.query.trim());
  if (q) {
    const haystack = norm(
      [post.title, post.titleEn, post.excerpt, post.excerptEn, post.category]
        .filter(Boolean)
        .join(" ")
    );
    if (!haystack.includes(q)) return false;
  }

  return true;
}

export function comparePosts(a: BlogListPost, b: BlogListPost, state: BlogFilterState): number {
  const titleOf = (post: BlogListPost) => (state.locale === "fr" ? post.title : post.titleEn || post.title);
  const locale = state.locale === "fr" ? "fr-CA" : "en-CA";
  switch (state.sort) {
    case "date-asc":
      return a.date.localeCompare(b.date);
    case "title-asc":
      return titleOf(a).localeCompare(titleOf(b), locale);
    case "title-desc":
      return titleOf(b).localeCompare(titleOf(a), locale);
    case "duration-asc":
      return a.readingMinutes - b.readingMinutes;
    case "duration-desc":
      return b.readingMinutes - a.readingMinutes;
    case "date-desc":
    default:
      return b.date.localeCompare(a.date);
  }
}

export function filterAndSortPosts(
  posts: BlogListPost[],
  state: BlogFilterState
): BlogListPost[] {
  return posts.filter((post) => matchesPost(post, state)).sort((a, b) => comparePosts(a, b, state));
}

export function hasActiveBlogFilters(state: BlogFilterState): boolean {
  return (
    state.category !== "all" ||
    state.query.trim() !== "" ||
    state.dateFrom !== "" ||
    state.dateTo !== "" ||
    state.onlyEn ||
    state.length !== "all" ||
    state.sort !== "date-desc"
  );
}

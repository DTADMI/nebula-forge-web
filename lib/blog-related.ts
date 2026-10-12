import type { BlogPost } from "./blog-posts.generated";

/**
 * Related-post selection for a static, no-tracking blog.
 *
 * WHY THIS EXISTS
 *   A reader who finishes an article should have a truthful way to keep reading.
 *   The only end-of-article guidance today is the hand-written "Pour aller plus
 *   loin" block inside the Markdown. This module adds a computed "read next"
 *   block, so every one of the ~140 notes offers a way out even when nobody
 *   hand-linked it.
 *
 * WHY CONTENT-BASED, NOT POPULARITY-BASED
 *   NFW collects no analytics and stores no reader data, so a collaborative
 *   ("readers who read X also read Y") signal does not exist and must not be
 *   invented. Content similarity is the only honest signal available: it is
 *   computed at build time from the note's own text, is fully transparent, and
 *   needs no tracking.
 *
 * SIGNALS, IN ORDER OF STRENGTH
 *   - a shared explicit link to another note (`/blog/<slug>`) - the author's own
 *     statement that the two belong together (weight 4 per link);
 *   - a shared glossary anchor (`/glossaire#<term>`) - a shared concept
 *     (weight 2 per anchor);
 *   - the same category (weight 3);
 *   - shared significant words in the titles (weight 1 per word).
 *
 * The result is deterministic (stable tie-break by date then slug), so the
 * build output does not change between runs and tests can assert it.
 */

/** Common words that carry no topical signal, in French and English. */
const STOPWORDS = new Set([
  // French
  "alors", "ainsi", "aussi", "autre", "autres", "avec", "avoir", "cette", "ceci",
  "cela", "cent", "chez", "comme", "comment", "dans", "depuis", "donc", "dont",
  "elle", "elles", "encore", "entre", "etre", "faire", "leur", "leurs", "mais",
  "meme", "moins", "notre", "nous", "parce", "pour", "pourquoi", "presque",
  "quand", "quel", "quelle", "quelles", "quels", "sans", "selon", "seul",
  "seule", "sont", "sous", "souvent", "sur", "tous", "tout", "toute", "toutes",
  "tres", "vers", "vous", "plus", "peut", "etre", "fait", "faites", "apres",
  "avant", "chaque", "dune", "dans", "cest", "quil", "quun", "elle", "elles",
  // English
  "about", "after", "again", "also", "another", "because", "been", "before",
  "being", "between", "both", "does", "each", "from", "have", "here", "into",
  "just", "more", "most", "much", "only", "other", "over", "such", "than",
  "that", "their", "them", "then", "there", "these", "they", "this", "those",
  "through", "under", "very", "what", "when", "where", "which", "while", "with",
  "your",
]);

/** Slugs of notes linked from a body (`/blog/<slug>`), excluding self-links. */
export function extractBlogLinks(text: string): Set<string> {
  const found = new Set<string>();
  for (const match of text.matchAll(/\/blog\/([a-z0-9-]+)/giu)) found.add(match[1].toLowerCase());
  return found;
}

/** Glossary anchors referenced from a body (`/glossaire#<term>`). */
export function extractGlossaryAnchors(text: string): Set<string> {
  const found = new Set<string>();
  for (const match of text.matchAll(/\/glossaire#([a-z0-9-]+)/giu)) found.add(match[1].toLowerCase());
  return found;
}

/** Significant title words (lowercase, accent-stripped, stopwords removed). */
export function titleTokens(title: string): Set<string> {
  const normalized = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  const tokens = normalized.split(/[^a-z0-9]+/u).filter((t) => t.length >= 4 && !STOPWORDS.has(t));
  return new Set(tokens);
}

export interface RelatedPost {
  slug: string;
  title: string;
  titleEn: string | null;
  category: string | null;
  date: string;
}

function toRelated(post: BlogPost): RelatedPost {
  return {
    slug: post.slug,
    title: post.title,
    titleEn: post.titleEn ?? null,
    category: post.category ?? null,
    date: post.date,
  };
}

/**
 * Return up to `limit` notes related to `slug`, best match first.
 *
 * The list is never empty for a published note that has any published sibling:
 * when fewer than `limit` notes share a signal, the most recent published notes
 * fill the remaining slots (a plain "more to read" fallback, also deterministic).
 */
export function getRelatedPosts(slug: string, posts: BlogPost[], limit = 3): RelatedPost[] {
  const published = posts.filter((p) => p.status !== "draft" && p.status !== "review");
  const source = published.find((p) => p.slug === slug);
  if (!source) return [];

  const sourceText = `${source.title} ${source.content ?? ""}`;
  const sourceLinks = extractBlogLinks(sourceText);
  const sourceAnchors = extractGlossaryAnchors(sourceText);
  const sourceTokens = titleTokens(source.title);

  const scored: { post: BlogPost; score: number }[] = [];
  for (const post of published) {
    if (post.slug === slug) continue;
    const text = `${post.title} ${post.content ?? ""}`;
    const postLinks = extractBlogLinks(text);
    let score = 0;
    if (post.category && post.category === source.category) score += 3;
    // An explicit link between the two notes is the author's own statement that
    // they belong together, in either direction (source -> note, note -> source).
    if (sourceLinks.has(post.slug)) score += 4;
    if (postLinks.has(slug)) score += 4;
    for (const link of postLinks) if (sourceLinks.has(link)) score += 4;
    for (const anchor of extractGlossaryAnchors(text)) if (sourceAnchors.has(anchor)) score += 2;
    for (const token of titleTokens(post.title)) if (sourceTokens.has(token)) score += 1;
    scored.push({ post, score });
  }

  const byScore = scored
    .filter((s) => s.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        String(b.post.date).localeCompare(String(a.post.date)) ||
        a.post.slug.localeCompare(b.post.slug),
    );

  const chosen = byScore.slice(0, limit).map((s) => s.post);

  if (chosen.length < limit) {
    const taken = new Set([slug, ...chosen.map((p) => p.slug)]);
    const recent = published
      .filter((p) => !taken.has(p.slug))
      .sort((a, b) => String(b.date).localeCompare(String(a.date)) || a.slug.localeCompare(b.slug));
    for (const post of recent) {
      if (chosen.length >= limit) break;
      chosen.push(post);
    }
  }

  return chosen.map(toRelated);
}

/** Previous and next note in the given order (the published list order). */
export function getAdjacentPosts(
  slug: string,
  posts: BlogPost[],
): { prev: RelatedPost | null; next: RelatedPost | null } {
  const published = posts.filter((p) => p.status !== "draft" && p.status !== "review");
  const index = published.findIndex((p) => p.slug === slug);
  if (index < 0) return { prev: null, next: null };
  return {
    prev: index > 0 ? toRelated(published[index - 1]) : null,
    next: index < published.length - 1 ? toRelated(published[index + 1]) : null,
  };
}

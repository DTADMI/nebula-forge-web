import type { BlogPost } from "./data";

export type BlogFormat = "brief" | "structured" | "comparison" | "long-form" | "simulator";
export type BlogAudience = "general" | "engaged" | "technical";

export interface BlogHeading {
  id: string;
  level: 2 | 3;
  label: string;
}

export interface BlogReadingProfile {
  format: BlogFormat;
  audience: BlogAudience;
  wordCount: number;
  readingMinutes: number;
  headings: BlogHeading[];
  hasTable: boolean;
  showTableOfContents: boolean;
  showSideTableOfContents: boolean;
}

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "section";
}

/**
 * Converts prepared blog Markdown to plain prose for the speech-synthesis
 * fallback player. It deliberately keeps the words (including the optional
 * "Approfondir" blocks) and drops only the syntax.
 */
export function markdownToPlainText(content: string): string {
  return content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}#{1,6}\s*/gm, "")
    .replace(/^\s*>\s?/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*([-*_])\1{2,}\s*$/gm, " ")
    .replace(/^\s*\d+\.\s+/gm, "")
    .replace(/^\s*\|.*\|\s*$/gm, " ")
    .replace(/[*_~]{1,3}/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function prepareBlogContent(content: string, title: string): string {
  const lines = content.split("\n");
  const titleKey = slugify(title);
  const firstHeading = lines.findIndex((line) => /^#\s+/.test(line.trim()));
  if (firstHeading >= 0 && slugify(lines[firstHeading].trim().replace(/^#\s+/, "")) === titleKey) {
    lines.splice(firstHeading, 1);
    if (lines[firstHeading] === "") lines.splice(firstHeading, 1);
  }
  return lines.join("\n").trim();
}

export function extractBlogHeadings(content: string): BlogHeading[] {
  const used = new Map<string, number>();
  return [...content.matchAll(/^(##|###)\s+(.+)$/gm)].map((match) => {
    const label = match[2].replace(/[*_`]/g, "").trim();
    const base = slugify(label);
    const count = used.get(base) ?? 0;
    used.set(base, count + 1);
    return { id: count === 0 ? base : `${base}-${count + 1}`, level: match[1].length as 2 | 3, label };
  });
}

function countWords(content: string): number {
  return content.trim().split(/\s+/).filter(Boolean).length;
}

/** Reading time in minutes at 220 words per minute (same basis as the article). */
export function estimateReadingMinutes(content: string | null | undefined): number {
  if (!content) return 1;
  return Math.max(1, Math.ceil(countWords(content) / 220));
}

function hasMarkdownTable(content: string): boolean {
  return /^\s*\|.+\|\s*\n\s*\|\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|\s*$/m.test(content);
}

export function getBlogReadingProfile(post: BlogPost, content: string): BlogReadingProfile {
  const wordCount = countWords(content);
  const headings = extractBlogHeadings(content);
  const hasTable = hasMarkdownTable(content);
  const normalized = `${post.slug} ${post.title} ${post.category ?? ""}`.toLowerCase();
  const isComparison = /\b(?:comparaison?|élections?|elections?|partis?|programmes?|platforms?)\b/u.test(normalized);
  const isSimulator = /simulateur|simulator/.test(normalized);
  const format: BlogFormat = isSimulator
    ? "simulator"
    : isComparison && hasTable
      ? "comparison"
      : wordCount >= 1800 || headings.length >= 6
        ? "long-form"
        : headings.length >= 2
          ? "structured"
          : "brief";
  const audience: BlogAudience = /design|hud|tech|numérique|digital/.test(normalized)
    ? "technical"
    : wordCount >= 1200 || headings.length >= 3
      ? "engaged"
      : "general";

  return {
    format,
    audience,
    wordCount,
    readingMinutes: Math.max(1, Math.ceil(wordCount / 220)),
    headings,
    hasTable,
    showTableOfContents: headings.length > 0,
    showSideTableOfContents: format === "long-form" || format === "comparison",
  };
}

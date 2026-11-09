/**
 * Bookmarks for the narration player (NF-UX-013).
 *
 * WHY THIS EXISTS
 * The player already remembers ONE position per note (resume where you stopped).
 * A reader who studies an article needs several marked spots: "this paragraph",
 * "the definition I want to re-hear", "the counter-argument". This is the gap the
 * VoxForge comparison named (desktop reader has bookmarks, NFW had none).
 *
 * DESIGN CONSTRAINTS
 * - Local only: NFW is static, with no account and no database. Nothing leaves
 *   the device, and clearing the site's storage removes the bookmarks.
 * - Bounded: a list that grows forever is a storage leak with no way to see it.
 * - Pure: the list operations are plain functions over an array, unit tested;
 *   the component owns only the rendering.
 */

export interface AudioBookmark {
  /** Stable id derived from the position, so re-marking a spot replaces it. */
  id: string;
  /** Chunk (sentence) index in the narration engine. */
  chunk: number;
  /** Word offset inside that chunk. */
  wordOffset: number;
  /** A short excerpt so the reader recognises the spot without opening it. */
  excerpt: string;
  /** Epoch milliseconds, used to order the list (newest first). */
  createdAt: number;
}

/** Per note, 50 marks is already far more than a reader will ever use. */
export const MAX_BOOKMARKS = 50;
const EXCERPT_LENGTH = 72;

export function bookmarkId(chunk: number, wordOffset: number): string {
  return `c${Math.max(0, Math.trunc(chunk))}-w${Math.max(0, Math.trunc(wordOffset))}`;
}

export function bookmarkExcerpt(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= EXCERPT_LENGTH) return clean;
  return `${clean.slice(0, EXCERPT_LENGTH - 1).trimEnd()}…`;
}

export function createBookmark(input: {
  chunk: number;
  wordOffset: number;
  excerpt: string;
  createdAt?: number;
}): AudioBookmark {
  return {
    id: bookmarkId(input.chunk, input.wordOffset),
    chunk: Math.max(0, Math.trunc(input.chunk)),
    wordOffset: Math.max(0, Math.trunc(input.wordOffset)),
    excerpt: bookmarkExcerpt(input.excerpt),
    createdAt: input.createdAt ?? Date.now(),
  };
}

/**
 * Add or replace a mark, newest first, never above {@link MAX_BOOKMARKS}.
 * Re-marking the same position replaces it instead of duplicating it, which is
 * what a reader expects when they press the button twice on the same sentence.
 */
export function addBookmark(list: readonly AudioBookmark[], bookmark: AudioBookmark): AudioBookmark[] {
  const withoutSame = list.filter((entry) => entry.id !== bookmark.id);
  return [bookmark, ...withoutSame].slice(0, MAX_BOOKMARKS);
}

export function removeBookmark(list: readonly AudioBookmark[], id: string): AudioBookmark[] {
  return list.filter((entry) => entry.id !== id);
}

/** Defensive parse: storage can hold an older shape or a corrupted entry. */
export function parseBookmarks(raw: string | null): AudioBookmark[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid: AudioBookmark[] = [];
    for (const entry of parsed) {
      if (!entry || typeof entry !== 'object') continue;
      const record = entry as Record<string, unknown>;
      const chunk = Number(record.chunk);
      const wordOffset = Number(record.wordOffset);
      const excerpt = typeof record.excerpt === 'string' ? record.excerpt : '';
      const createdAt = Number(record.createdAt);
      if (!Number.isFinite(chunk) || !Number.isFinite(wordOffset)) continue;
      valid.push(
        createBookmark({
          chunk,
          wordOffset,
          excerpt,
          createdAt: Number.isFinite(createdAt) ? createdAt : 0,
        }),
      );
    }
    return valid.slice(0, MAX_BOOKMARKS);
  } catch {
    return [];
  }
}

export function bookmarksStorageKey(storageKey: string): string {
  return `nf-audio-bookmarks:${storageKey}`;
}

export function readBookmarks(storageKey: string): AudioBookmark[] {
  if (typeof window === 'undefined' || !storageKey) return [];
  try {
    return parseBookmarks(window.localStorage.getItem(bookmarksStorageKey(storageKey)));
  } catch {
    return [];
  }
}

export function writeBookmarks(storageKey: string, list: readonly AudioBookmark[]): void {
  if (typeof window === 'undefined' || !storageKey) return;
  try {
    window.localStorage.setItem(bookmarksStorageKey(storageKey), JSON.stringify(list));
  } catch {
    // Private mode or a full quota: the marks live for this visit only.
  }
}

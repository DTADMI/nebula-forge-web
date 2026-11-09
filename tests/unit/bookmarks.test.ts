import { describe, expect, it } from "vitest";

import {
  addBookmark,
  bookmarkExcerpt,
  bookmarkId,
  createBookmark,
  MAX_BOOKMARKS,
  parseBookmarks,
  removeBookmark,
} from "@/lib/audio/bookmarks";

describe("bookmarkId / createBookmark", () => {
  it("derives a stable id from the position, so re-marking replaces", () => {
    expect(bookmarkId(3, 0)).toBe("c3-w0");
    const a = createBookmark({ chunk: 3, wordOffset: 0, excerpt: "Texte", createdAt: 1 });
    const b = createBookmark({ chunk: 3, wordOffset: 0, excerpt: "Texte", createdAt: 2 });
    expect(a.id).toBe(b.id);
  });

  it("never stores a negative or fractional position", () => {
    const bookmark = createBookmark({ chunk: -2.7, wordOffset: -1, excerpt: "" });
    expect(bookmark.chunk).toBe(0);
    expect(bookmark.wordOffset).toBe(0);
    expect(bookmark.id).toBe("c0-w0");
  });
});

describe("bookmarkExcerpt", () => {
  it("collapses whitespace and keeps short text whole", () => {
    expect(bookmarkExcerpt("  Le   consentement\n n'existe pas. ")).toBe("Le consentement n'existe pas.");
  });

  it("truncates long text with a visible ellipsis", () => {
    const excerpt = bookmarkExcerpt("a".repeat(200));
    expect(excerpt.length).toBeLessThanOrEqual(72);
    expect(excerpt.endsWith("…")).toBe(true);
  });
});

describe("addBookmark", () => {
  it("puts the newest mark first", () => {
    const first = createBookmark({ chunk: 1, wordOffset: 0, excerpt: "un", createdAt: 1 });
    const second = createBookmark({ chunk: 2, wordOffset: 0, excerpt: "deux", createdAt: 2 });
    const list = addBookmark(addBookmark([], first), second);
    expect(list.map((entry) => entry.id)).toEqual(["c2-w0", "c1-w0"]);
  });

  it("replaces a mark on the same position instead of duplicating it", () => {
    const first = createBookmark({ chunk: 5, wordOffset: 0, excerpt: "avant", createdAt: 1 });
    const second = createBookmark({ chunk: 5, wordOffset: 0, excerpt: "apres", createdAt: 2 });
    const list = addBookmark([first], second);
    expect(list).toHaveLength(1);
    expect(list[0].excerpt).toBe("apres");
  });

  it("keeps the list bounded", () => {
    let list: ReturnType<typeof addBookmark> = [];
    for (let index = 0; index < MAX_BOOKMARKS + 7; index += 1) {
      list = addBookmark(list, createBookmark({ chunk: index, wordOffset: 0, excerpt: `p${index}` }));
    }
    expect(list).toHaveLength(MAX_BOOKMARKS);
    expect(list[0].chunk).toBe(MAX_BOOKMARKS + 6);
  });

  it("does not mutate the input list", () => {
    const list = [createBookmark({ chunk: 1, wordOffset: 0, excerpt: "un" })];
    const next = addBookmark(list, createBookmark({ chunk: 2, wordOffset: 0, excerpt: "deux" }));
    expect(list).toHaveLength(1);
    expect(next).toHaveLength(2);
  });
});

describe("removeBookmark", () => {
  it("removes only the requested mark", () => {
    const list = [
      createBookmark({ chunk: 1, wordOffset: 0, excerpt: "un" }),
      createBookmark({ chunk: 2, wordOffset: 0, excerpt: "deux" }),
    ];
    expect(removeBookmark(list, "c1-w0").map((entry) => entry.id)).toEqual(["c2-w0"]);
  });
});

describe("parseBookmarks", () => {
  it("returns an empty list for missing, invalid or foreign data", () => {
    expect(parseBookmarks(null)).toEqual([]);
    expect(parseBookmarks("pas du json")).toEqual([]);
    expect(parseBookmarks('{"chunk":1}')).toEqual([]);
  });

  it("drops entries that carry no usable position", () => {
    const raw = JSON.stringify([{ chunk: "x", wordOffset: 0 }, { chunk: 4, wordOffset: 2, excerpt: "ok", createdAt: 9 }]);
    const list = parseBookmarks(raw);
    expect(list).toHaveLength(1);
    expect(list[0].id).toBe("c4-w2");
  });

  it("rebuilds ids, so an older shape still works", () => {
    const list = parseBookmarks(JSON.stringify([{ chunk: 7, wordOffset: 0, excerpt: "sept" }]));
    expect(list[0].id).toBe("c7-w0");
    expect(list[0].createdAt).toBe(0);
  });
});

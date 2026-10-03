import { describe, expect, it } from "vitest";
import { markdownToPlainText } from "@/lib/blog-reading";

describe("markdownToPlainText", () => {
  it("drops markdown syntax but keeps the words", () => {
    const md = [
      "## Un titre",
      "",
      "Un paragraphe avec **du gras**, un [lien](/blog/x) et du `code`.",
      "",
      "> **Approfondir : une note**",
      "> Le detail a lire aussi.",
      "",
      "| A | B |",
      "| --- | --- |",
      "| 1 | 2 |",
    ].join("\n");
    const text = markdownToPlainText(md);
    expect(text).toContain("Un titre");
    expect(text).toContain("du gras");
    expect(text).toContain("lien");
    expect(text).toContain("code");
    expect(text).toContain("Approfondir");
    expect(text).not.toContain("**");
    expect(text).not.toContain("](/blog/x)");
    expect(text).not.toContain("|");
  });

  it("collapses whitespace", () => {
    expect(markdownToPlainText("a\n\n\n   b")).toBe("a b");
  });
});

import { describe, expect, it } from "vitest";

import { remarkBlogInternalLinks } from "@/lib/blog-internal-links-remark";

type Node = { type: string; value?: string; url?: string; children?: Node[] };

function tree(): Node {
  return {
    type: "root",
    children: [
      { type: "heading", children: [{ type: "text", value: "9. Les trois circonscriptions" }] },
      {
        type: "paragraph",
        children: [{ type: "text", value: "Comme on l'a vu à la section 9, et au chapitre 80 ailleurs." }],
      },
    ],
  };
}

function links(node: Node, out: Node[] = []): Node[] {
  if (node.type === "link") out.push(node);
  (node.children ?? []).forEach((child) => links(child, out));
  return out;
}

describe("remarkBlogInternalLinks", () => {
  it("links a numbered section of the same article", () => {
    const ast = tree();
    remarkBlogInternalLinks()(ast as never);
    const found = links(ast);
    expect(found).toHaveLength(1);
    expect(found[0]?.url).toBe("#9-les-trois-circonscriptions");
  });

  it("leaves a chapter number that is not a heading of this article", () => {
    const ast = tree();
    remarkBlogInternalLinks()(ast as never);
    expect(links(ast).some((link) => link.url === "#80")).toBe(false);
  });
});

import { describe, expect, it } from "vitest";

import { remarkBlogGlossary } from "@/lib/blog-glossary-remark";

type Node = {
  type: string;
  value?: string;
  url?: string;
  children?: Node[];
  data?: { hProperties?: Record<string, unknown> };
};

function tree(): Node {
  return {
    type: "root",
    children: [
      {
        type: "paragraph",
        children: [
          { type: "text", value: "La justice réparatrice réduit la récidive. La justice réparatrice encore." },
        ],
      },
      {
        type: "paragraph",
        children: [
          { type: "text", value: "Voir " },
          { type: "link", url: "/glossaire#housing-first", children: [{ type: "text", value: "housing first" }] },
        ],
      },
      {
        type: "paragraph",
        children: [{ type: "text", value: "**Sources** : un livre." }],
      },
    ],
  };
}

function collect(node: Node, out: Node[] = []): Node[] {
  out.push(node);
  (node.children ?? []).forEach((child) => collect(child, out));
  return out;
}

describe("remarkBlogGlossary", () => {
  it("links the first occurrence of an allow-listed term only", () => {
    const ast = tree();
    remarkBlogGlossary()(ast as never);
    const links = collect(ast).filter((n) => n.type === "link" && n.url?.startsWith("/glossaire#restorative-justice"));
    expect(links).toHaveLength(1);
    expect(links[0]?.data?.hProperties?.["data-tooltip"]).toContain("réparer");
  });

  it("adds the tooltip to an existing glossary link", () => {
    const ast = tree();
    remarkBlogGlossary()(ast as never);
    const link = collect(ast).find((n) => n.url === "/glossaire#housing-first");
    expect(link?.data?.hProperties?.["data-tooltip"]).toBeTruthy();
    expect(link?.data?.hProperties?.className).toContain("nf-glossary-link");
  });

  it("links every allow-listed term of the same text node", () => {
    const ast: Node = {
      type: "root",
      children: [
        {
          type: "paragraph",
          children: [
            { type: "text", value: "Des axes : matérialiste, décolonial, antiraciste, anti-carcéral, féministe." },
          ],
        },
      ],
    };
    remarkBlogGlossary()(ast as never);
    const urls = collect(ast).filter((n) => n.type === "link").map((n) => n.url);
    expect(urls).toEqual([
      "/glossaire#materialism",
      "/glossaire#decolonial",
      "/glossaire#antiracism",
      "/glossaire#prison-abolition",
      "/glossaire#feminism",
    ]);
  });

  it("leaves the Sources footer untouched", () => {
    const ast = tree();
    remarkBlogGlossary()(ast as never);
    const sources = ast.children?.[2];
    expect(sources?.children).toHaveLength(1);
  });
});

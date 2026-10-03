import { describe, expect, it } from "vitest";
import { remarkBlogBlocks } from "@/lib/blog-blocks-remark";

type Tree = Parameters<ReturnType<typeof remarkBlogBlocks>>[0];

function blockquote(strongText: string, rest: string): Tree {
  return {
    type: "root",
    children: [
      {
        type: "blockquote",
        children: [
          {
            type: "paragraph",
            children: [{ type: "strong", children: [{ type: "text", value: strongText }] }],
          },
          {
            type: "paragraph",
            children: [{ type: "text", value: rest }],
          },
        ],
      },
    ],
  };
}

function firstBlockquote(tree: Tree) {
  return tree.children?.[0];
}

describe("remarkBlogBlocks", () => {
  it("turns an 'Approfondir' blockquote into a details/summary", () => {
    const tree = blockquote("Approfondir : la colonisation linguistique", "Le detail.");
    remarkBlogBlocks()(tree);
    const bq = firstBlockquote(tree);
    expect(bq?.data?.hName).toBe("details");
    expect(bq?.data?.hProperties?.className).toEqual(["blog-deepdive"]);
    expect(bq?.children?.[0]?.data?.hName).toBe("summary");
  });

  it("turns a 'Pour aller plus loin' blockquote into a labelled nav", () => {
    const tree = blockquote("Pour aller plus loin", "- [un lien](/glossaire#gini)");
    remarkBlogBlocks()(tree);
    const bq = firstBlockquote(tree);
    expect(bq?.data?.hName).toBe("nav");
    expect(bq?.data?.hProperties?.className).toEqual(["blog-more"]);
    expect(bq?.data?.hProperties?.["aria-label"]).toBe("Pour aller plus loin");
  });

  it("also recognises the English triggers", () => {
    const tree = blockquote("Go deeper: the myth", "Detail.");
    remarkBlogBlocks()(tree);
    expect(firstBlockquote(tree)?.data?.hName).toBe("details");
  });

  it("leaves an ordinary blockquote untouched", () => {
    const tree = blockquote("Une citation ordinaire", "Texte.");
    remarkBlogBlocks()(tree);
    expect(firstBlockquote(tree)?.data?.hName).toBeUndefined();
  });
});

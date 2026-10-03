/**
 * Remark plugin for NFW blog depth blocks (see
 * `docs/technical/blog-depth-and-linking.md`).
 *
 * Two author conventions are recognised inside a blockquote:
 *
 *   > **Approfondir : Un titre precis**
 *   > ...contenu supplementaire...
 *
 * becomes a native `<details><summary>`, and
 *
 *   > **Pour aller plus loin**
 *   > - [lien](...)`
 *
 * becomes a `<nav class="blog-more">` link block.
 *
 * The transform only sets `data.hName` / `data.hProperties`, which
 * mdast-util-to-hast (used by react-markdown) turns into real elements. The
 * content stays in the DOM, so it remains indexable and screen-reader
 * accessible; it also works without JavaScript because `<details>` is native.
 */

interface MdastNode {
  type: string;
  value?: string;
  children?: MdastNode[];
  data?: {
    hName?: string;
    hProperties?: Record<string, unknown>;
  };
}

interface MdastRoot extends MdastNode {
  type: "root";
  children: MdastNode[];
}

const DEEP_DIVE = /^(approfondir|go deeper|learn more|dig deeper)\b/i;
const MORE_LINKS = /^(pour aller plus loin|further reading|see also|voir aussi|liens?|links?)\b/i;

function textOf(node: MdastNode): string {
  if (typeof node.value === "string") return node.value;
  return (node.children ?? []).map(textOf).join("");
}

function firstStrongLabel(paragraph: MdastNode): string | null {
  const strong = paragraph.children?.find((child) => child.type === "strong");
  if (!strong) return null;
  const label = textOf(strong).trim();
  return label.length > 0 ? label : null;
}

function withClass(node: MdastNode, name: string): void {
  const existing = node.data?.hProperties?.className;
  const classes = Array.isArray(existing) ? existing : [];
  node.data = {
    ...(node.data ?? {}),
    hProperties: { ...(node.data?.hProperties ?? {}), className: [...classes, name] },
  };
}

function visit(node: MdastNode): void {
  if (node.type === "blockquote" && Array.isArray(node.children)) {
    const first = node.children[0];
    if (first?.type === "paragraph") {
      const label = firstStrongLabel(first);
      if (label && DEEP_DIVE.test(label)) {
        node.data = { ...(node.data ?? {}), hName: "details" };
        withClass(node, "blog-deepdive");
        first.data = { ...(first.data ?? {}), hName: "summary" };
        withClass(first, "blog-deepdive-summary");
      } else if (label && MORE_LINKS.test(label)) {
        node.data = {
          ...(node.data ?? {}),
          hName: "nav",
          hProperties: { ...(node.data?.hProperties ?? {}), "aria-label": label },
        };
        withClass(node, "blog-more");
      }
    }
  }
  for (const child of node.children ?? []) visit(child);
}

export function remarkBlogBlocks() {
  return (tree: MdastRoot): void => {
    visit(tree);
  };
}

/**
 * Remark plugin: a reference to a numbered section of the SAME article becomes
 * an anchor link.
 *
 * "See section 9" is a promise the reader must otherwise keep by scrolling.
 * The plugin collects the article's numbered headings (`## 9. ...`) and turns
 * `section 9`, `chapitre 9` or `partie 9` into `[section 9](#9-...)`.
 *
 * It only links when the number matches a heading of THIS article: "chapter 80"
 * in a note about a novel refers to the novel, not to the page, and stays text.
 */

interface MdastNode {
  type: string;
  value?: string;
  url?: string;
  children?: MdastNode[];
  data?: { hProperties?: Record<string, unknown> };
}

function plainText(node: MdastNode): string {
  if (node.type === "text") return node.value ?? "";
  return (node.children ?? []).map(plainText).join("");
}

/** Same slug rule as `getBlogReadingProfile` in `lib/blog-reading.ts`. */
function slugify(value: string): string {
  return (
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "section"
  );
}

function numberedHeadings(tree: MdastNode): Map<string, string> {
  const map = new Map<string, string>();
  const walk = (node: MdastNode) => {
    if (node.type === "heading") {
      const label = plainText(node).trim();
      const match = /^(\d+)[.)]\s+/u.exec(label);
      if (match) map.set(match[1], slugify(label));
      return;
    }
    (node.children ?? []).forEach(walk);
  };
  walk(tree);
  return map;
}

export function remarkBlogInternalLinks() {
  return (tree: MdastNode) => {
    const headings = numberedHeadings(tree);
    if (headings.size === 0) return;

    const pattern = /\b(section|chapitre|partie)\s+(\d+)\b/iu;
    const walk = (node: MdastNode) => {
      if (!node.children) return;
      for (let index = 0; index < node.children.length; index += 1) {
        const child = node.children[index];
        if (child.type === "heading" || child.type === "link" || child.type === "code") continue;
        if (child.type === "text" && child.value) {
          const match = pattern.exec(child.value);
          if (!match) continue;
          const slug = headings.get(match[2]);
          if (!slug) continue;
          const before = child.value.slice(0, match.index);
          const after = child.value.slice(match.index + match[0].length);
          const link: MdastNode = {
            type: "link",
            url: `#${slug}`,
            children: [{ type: "text", value: match[0] }],
          };
          const replacement: MdastNode[] = [];
          if (before) replacement.push({ type: "text", value: before });
          replacement.push(link);
          if (after) replacement.push({ type: "text", value: after });
          node.children.splice(index, 1, ...replacement);
          index += replacement.length - 1;
          continue;
        }
        walk(child);
      }
    };
    walk(tree);
  };
}

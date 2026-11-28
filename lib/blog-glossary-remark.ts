/**
 * Remark plugin: turn glossary references into readable, hoverable links.
 *
 * Two jobs, both server-side (no client JavaScript):
 *
 * 1. An existing `[text](/glossaire#id)` link receives `data-tooltip` with the
 *    glossary's short definition and the `nf-glossary-link` class. CSS shows the
 *    definition on hover and keyboard focus.
 * 2. The first occurrence of a small, unambiguous set of terms in the body is
 *    linked to its glossary entry, so a reader meets the definition where the
 *    term appears, not only in the footer "Further reading" block.
 *
 * The allow-list is deliberately short: a wrong auto-link teaches the reader
 * that the tooltip is noise. Headings, existing links, code and the Sources
 * footer are left untouched, and one term is linked at most once per note.
 */

import { GLOSSARY } from "@/lib/simulator/glossary";

interface MdastNode {
  type: string;
  value?: string;
  url?: string;
  children?: MdastNode[];
  data?: {
    hProperties?: Record<string, unknown>;
  };
}

const ALIASES: Array<{ id: string; pattern: RegExp }> = [
  { id: "restorative-justice", pattern: /\bjustice réparatrice\b/iu },
  { id: "housing-first", pattern: /\bhousing first\b/iu },
  { id: "drug-decriminalization", pattern: /\bdécriminalisation des drogues\b/iu },
  { id: "depoliticization", pattern: /\bdépolitisation\b/iu },
  { id: "media-concentration", pattern: /\bconcentration des médias\b/iu },
  { id: "worker-cooperative", pattern: /\bcoopératives? de travailleurs?\b/iu },
  { id: "public-ownership", pattern: /\bpropriété publique\b/iu },
  { id: "universal-basic-services", pattern: /\bservices publics universels\b/iu },
  { id: "labor-exploitation", pattern: /\bexploitation du travail\b/iu },
  { id: "social-housing", pattern: /\blogement social\b/iu },
  { id: "gauche", pattern: /\bla gauche\b/iu },
  { id: "droite", pattern: /\bla droite\b/iu },
  { id: "imperialism", pattern: /\banti-impérialistes?\b/iu },
  { id: "imperialism", pattern: /\bimpérialistes?\b/iu },
  { id: "intersectionality", pattern: /\bintersectionnalité\b/iu },
  { id: "intersectionality", pattern: /\bintersectionnels?\b/iu },
  { id: "prison-abolition", pattern: /\banti-carcéral(?:e|es|aux)?\b/iu },
  { id: "materialism", pattern: /\bmatérialistes?\b/iu },
  { id: "decolonial", pattern: /\bdécolonia(?:l|le|les|ux)\b/iu },
  { id: "antiracism", pattern: /\bantiracistes?\b/iu },
  { id: "feminism", pattern: /\bféministes?\b/iu },
  { id: "collectivism", pattern: /\bcollectivistes?\b/iu },
  { id: "marxism", pattern: /\bmarxistes?\b/iu },
  { id: "conservatism", pattern: /\bconservatisme\b/iu },
  { id: "neoliberalism", pattern: /\bnéolibéra(?:l|le|les|ux)\b/iu },
];

function definitions(): Map<string, string> {
  return new Map(GLOSSARY.map((term) => [term.id, term.shortDef]));
}

function textOf(node: MdastNode): string {
  if (node.type === "text") return node.value ?? "";
  return (node.children ?? []).map(textOf).join("");
}

function isSourcesParagraph(node: MdastNode): boolean {
  if (node.type !== "paragraph") return false;
  return /^\s*(\*\*)?sources(\*\*)?\s*:/iu.test(textOf(node));
}

function linkNode(id: string, label: string, definition: string): MdastNode {
  return {
    type: "link",
    url: `/glossaire#${id}`,
    data: {
      hProperties: {
        "data-tooltip": definition,
        className: "nf-glossary-link",
      },
    },
    children: [{ type: "text", value: label }],
  };
}

function linkText(
  value: string,
  linked: Set<string>,
  defs: Map<string, string>
): MdastNode[] | null {
  const out: MdastNode[] = [];
  let rest = value;
  while (rest) {
    let best: { alias: { id: string; pattern: RegExp }; match: RegExpExecArray } | null = null;
    for (const alias of ALIASES) {
      if (linked.has(alias.id)) continue;
      const match = alias.pattern.exec(rest);
      if (match && (!best || match.index < best.match.index)) best = { alias, match };
    }
    if (!best) break;
    const definition = defs.get(best.alias.id);
    if (!definition) break;
    if (best.match.index > 0) out.push({ type: "text", value: rest.slice(0, best.match.index) });
    out.push(linkNode(best.alias.id, best.match[0], definition));
    linked.add(best.alias.id);
    rest = rest.slice(best.match.index + best.match[0].length);
  }
  if (out.length === 0) return null;
  if (rest) out.push({ type: "text", value: rest });
  return out;
}

function autoLink(options: {
  node: MdastNode;
  linked: Set<string>;
  defs: Map<string, string>;
}): boolean {
  const { node, linked, defs } = options;
  if (!node.children) return false;
  let changed = false;
  for (let index = 0; index < node.children.length; index += 1) {
    const child = node.children[index];
    if (child.type === "heading" || child.type === "link" || child.type === "code" || isSourcesParagraph(child)) {
      continue;
    }
    if (child.type === "text" && child.value) {
      const replacement = linkText(child.value, linked, defs);
      if (replacement) {
        node.children.splice(index, 1, ...replacement);
        index += replacement.length - 1;
        changed = true;
      }
      continue;
    }
    if (autoLink({ node: child, linked, defs })) changed = true;
  }
  return changed;
}

export function remarkBlogGlossary() {
  return (tree: MdastNode) => {
    const defs = definitions();

    // 1) Existing glossary links: attach the definition as a tooltip.
    const visitLinks = (node: MdastNode) => {
      if (node.type === "link" && node.url) {
        const match = /^\/glossaire#([a-z0-9-]+)$/u.exec(node.url);
        const definition = match ? defs.get(match[1]) : undefined;
        if (definition) {
          node.data = {
            ...node.data,
            hProperties: {
              ...(node.data?.hProperties ?? {}),
              "data-tooltip": definition,
              className: [node.data?.hProperties?.className, "nf-glossary-link"]
                .filter(Boolean)
                .join(" "),
            },
          };
        }
      }
      (node.children ?? []).forEach(visitLinks);
    };
    visitLinks(tree);

    // 2) First occurrence of an allow-listed term: link it to its definition.
    autoLink({ node: tree, linked: new Set<string>(), defs });
  };
}

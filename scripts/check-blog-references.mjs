#!/usr/bin/env node
// check-blog-references.mjs - toute mention d'une AUTRE note est un lien.
//
// POURQUOI CE GARDE EXISTE (2026-11-28)
// Un article disait « nous expliquons pourquoi dans une note dediee » sans
// donner le lien : le lecteur devait chercher la note lui-meme, et le texte
// perdait sa reference. Une mention sans lien n'est pas une reference, c'est
// une promesse. Le garde refuse les formules qui renvoient a une autre note
// quand le paragraphe ne contient aucun lien `/blog/`.
//
// CE QU'IL NE SIGNALE PAS
// - « cette note » / « cet article » : auto-reference, pas un renvoi.
// - « un article sur ... » generique (ex. « un article sur une remontee »).
// - les blocs **Sources** : la, les mentions sont bibliographiques.
//
// Usage : node scripts/check-blog-references.mjs [--list]
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DIR = path.join(ROOT, "content", "blog");
const PATTERN =
  /\b(note dédiée|note consacrée|notre note|la note sur|une note sur|note précédente|voir la note|dans la note)\b/iu;
const LINK = /\]\(\/blog\//u;

const files = readdirSync(DIR).filter((name) => name.endsWith(".md"));
const failures = [];

for (const name of files) {
  const raw = readFileSync(path.join(DIR, name), "utf8");
  // The Sources footer is bibliography, not a reference that must be a link.
  const text = raw.split("**Sources**")[0];
  // Split on blank lines: a reference must be linked in its own paragraph.
  const blocks = text.split(/\n\s*\n/u);
  blocks.forEach((block, index) => {
    const trimmed = block.trim();
    if (!trimmed || trimmed.startsWith("**Sources**")) return;
    if (!PATTERN.test(trimmed)) return;
    if (LINK.test(trimmed)) return;
    failures.push({
      file: name,
      block: index + 1,
      excerpt: trimmed.replace(/\s+/gu, " ").slice(0, 160),
    });
  });
}

if (failures.length === 0) {
  console.log(`Blog references guard passed: ${files.length} note(s), every reference is linked.`);
  process.exit(0);
}

console.error(`Blog references guard failed (${failures.length}):`);
for (const failure of failures) {
  console.error(`- content/blog/${failure.file} (block ${failure.block}) : ${failure.excerpt}`);
}
console.error("Ajoute le lien /blog/ dans la phrase qui mentionne la note.");
process.exit(1);

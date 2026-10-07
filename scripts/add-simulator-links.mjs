#!/usr/bin/env node
// add-simulator-links.mjs - add the required simulator connection to policy notes.
//
// WHY
//   The blog style checklist requires every note to connect to a simulator
//   module. `audit-blog-standards.mjs` found 75 policy notes without any
//   `/simulateur` link. This adds one concise, route-appropriate block to each,
//   in both languages, without touching notes that already link a simulator.
//
// SAFETY
//   - Dry run by default; `--apply` writes.
//   - Skips drafts and culture/media/annonce notes (a simulator is not relevant
//     there, and filler is forbidden).
//   - Inserts before the "go further" block, or before the Sources footer.
//
// USAGE
//   node scripts/add-simulator-links.mjs
//   node scripts/add-simulator-links.mjs --apply
import fs from "node:fs";
import path from "node:path";

const APPLY = process.argv.includes("--apply");
const CONTENT_DIR = path.resolve("content/blog");
const POLICY = new Set([
  "Économie politique",
  "Démocratie & Société",
  "Philosophie politique",
  "Travail & Démocratie",
  "Justice & Société",
  "Urbanisme & Société",
]);

function parse(text) {
  if (!text.startsWith("---")) return { fm: "", body: text };
  const end = text.indexOf("\n---", 3);
  if (end < 0) return { fm: "", body: text };
  return { fm: text.slice(3, end), body: text.slice(end + 4).replace(/^\n/, "") };
}

function route(slug) {
  if (/municipal/.test(slug)) return "municipal";
  if (/election|electoral/.test(slug)) return "electoral";
  return "federal";
}

const FR = {
  municipal: "> **Simulateur** : voyez ces choix à l'échelle d'une ville avec le [simulateur municipal](/simulateur-municipal).",
  electoral: "> **Simulateur** : comparez les programmes et leurs effets avec le [simulateur électoral](/simulateur-electoral).",
  federal: "> **Simulateur** : mesurez l'effet de ces choix (impôts, services, logement) avec le [simulateur fédéral](/simulateur-federal).",
};
const EN = {
  municipal: "> **Simulator**: see these choices at the scale of a city with the [municipal simulator](/simulateur-municipal).",
  electoral: "> **Simulator**: compare platforms and their effects with the [electoral simulator](/simulateur-electoral).",
  federal: "> **Simulator**: measure the effect of these choices (taxes, services, housing) with the [federal simulator](/simulateur-federal).",
};

/** Insert a block before the "go further" block, else before the Sources footer. */
function insert(body, block, moreMarker, sourcesMarker) {
  const more = body.indexOf(moreMarker);
  const sources = body.indexOf(sourcesMarker);
  const at = more >= 0 ? more : sources;
  if (at < 0) return null;
  const before = body.slice(0, at).replace(/\s+$/, "");
  const after = body.slice(at);
  return `${before}\n\n${block}\n\n${after}`;
}

const files = fs
  .readdirSync(CONTENT_DIR)
  .filter((f) => f.endsWith(".md") && !f.endsWith(".en.md"))
  .sort();

const touched = [];
const skippedNoMarker = [];

for (const file of files) {
  const base = file.replace(/\.md$/, "");
  const raw = fs.readFileSync(path.join(CONTENT_DIR, file), "utf8");
  const { fm, body } = parse(raw);
  const category = fm.match(/^category:\s*"?([^"\n]+)"?\s*$/m)?.[1]?.trim() ?? "";
  const status = fm.match(/^status:\s*(\S+)/m)?.[1] ?? "published";
  if (status === "draft") continue;
  if (!POLICY.has(category)) continue;
  if (/\/simulateur/i.test(body)) continue;

  const r = route(base);
  const frNew = insert(body, FR[r], "> **Pour aller plus loin", "**Sources**");
  const enPath = path.join(CONTENT_DIR, `${base}.en.md`);
  const enRaw = fs.existsSync(enPath) ? fs.readFileSync(enPath, "utf8") : "";
  const enParsed = parse(enRaw);
  const enNew = insert(enParsed.body, EN[r], "> **Further reading", "**Sources**");
  if (!frNew || !enNew) {
    skippedNoMarker.push(base);
    continue;
  }
  touched.push({ base, route: r });
  if (APPLY) {
    // Preserve the exact prefix (frontmatter + newlines) by replacing only the
    // body suffix. A previous version rebuilt `---${fm}---` and dropped the
    // newline before the closing marker, which broke the YAML frontmatter.
    const prefixFr = raw.slice(0, raw.length - body.length);
    fs.writeFileSync(path.join(CONTENT_DIR, file), prefixFr + frNew, "utf8");
    const prefixEn = enRaw.slice(0, enRaw.length - enParsed.body.length);
    fs.writeFileSync(enPath, prefixEn + enNew, "utf8");
  }
}

console.log(`${APPLY ? "APPLIQUE" : "DRY-RUN"} : ${touched.length} note(s) de politique sans lien simulateur.`);
for (const { base, route: r } of touched.slice(0, 15)) console.log(`  - ${base} -> /simulateur-${r}`);
if (touched.length > 15) console.log(`  ... et ${touched.length - 15} autre(s).`);
if (skippedNoMarker.length > 0) {
  console.log(`  [!] ${skippedNoMarker.length} note(s) sans marqueur d'insertion (a traiter a la main) :`);
  for (const base of skippedNoMarker.slice(0, 10)) console.log(`      ${base}`);
}
if (!APPLY) console.log("\nRelancer avec --apply pour ecrire.");

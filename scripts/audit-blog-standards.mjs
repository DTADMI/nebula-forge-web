#!/usr/bin/env node
// audit-blog-standards.mjs - verify EVERY note against the NFW blog standards
// that go beyond the blocking guard (check-blog-content.mjs).
//
// WHY
//   The blocking guard proves a note is WELL-FORMED (both languages, sources
//   footer, FR/EN heading parity). It does not prove the note follows the
//   editorial standards: a depth block (`Approfondir`), a "go further" block,
//   enough sources to be verifiable, a simulator connection, or a minimum
//   narrative floor. This audit scores those, so "re-evaluate every note"
//   becomes a measured pass instead of an impression.
//
// STANDARDS CHECKED (per FR/EN pair)
//   - deep      : >= 1 `> **Approfondir` (FR) / `> **Go deeper` (EN)
//   - more      : >= 1 `> **Pour aller plus loin` (FR) / `> **Further reading` (EN)
//   - sources   : >= MIN_SOURCES numbered references, FR and EN
//   - simulator : >= 1 link to /simulateur, REQUIRED only for POLICY_CATEGORIES
//                 (NFW checklist); culture/media/creation/announcement notes are
//                 exempt, since a policy simulator there is filler
//   - content   : FR >= MIN_WORDS_FR words, EN >= MIN_WORDS_EN
//   - links     : >= 1 internal /blog link and >= 1 /glossaire link
//
// USAGE
//   node scripts/audit-blog-standards.mjs            # report, exit 0
//   node scripts/audit-blog-standards.mjs --strict   # exit 1 on any hard gap
//   node scripts/audit-blog-standards.mjs --top 20   # limit the printed list
import fs from "node:fs";
import path from "node:path";

const STRICT = process.argv.includes("--strict");
const TOP_IDX = process.argv.indexOf("--top");
const TOP = TOP_IDX >= 0 ? Number(process.argv[TOP_IDX + 1]) || 20 : 20;

const CONTENT_DIR = path.resolve("content/blog");
const MIN_SOURCES = 3;
const MIN_WORDS_FR = 400;
const MIN_WORDS_EN = 300;

function parseFrontmatter(text) {
  if (!text.startsWith("---")) return { frontmatter: {}, body: text };
  const end = text.indexOf("\n---", 3);
  if (end < 0) return { frontmatter: {}, body: text };
  const fm = text.slice(3, end);
  const body = text.slice(end + 4).replace(/^\n/, "");
  const title = fm.match(/^title:\s*"?(.*?)"?\s*$/m)?.[1] ?? "";
  const status = fm.match(/^status:\s*(\S+)/m)?.[1] ?? "published";
  const category = fm.match(/^category:\s*"?([^"\n]+)"?\s*$/m)?.[1]?.trim() ?? "";
  return { frontmatter: { title, status, category }, body };
}

const words = (t) => t.trim().split(/\s+/u).filter(Boolean).length;
const count = (t, re) => (t.match(re) ?? []).length;

/** Categories where a policy simulator genuinely applies. A culture/media or
 * announcement note has no meaningful simulator module; demanding one there
 * would produce filler, which the style guide forbids. */
const POLICY_CATEGORIES = new Set([
  "Économie politique",
  "Démocratie & Société",
  "Philosophie politique",
  "Travail & Démocratie",
  "Justice & Société",
  "Urbanisme & Société",
]);

/** An index/program note legitimately delegates its sources to the linked notes. */
function delegatesSources(text) {
  return /indiqu[eé]es dans les notes|listed in the detailed notes/iu.test(sourceFooter(text));
}

/** The Sources footer text, or "". */
function sourceFooter(text) {
  return text.match(/\*\*Sources\*\*\s*:?\s*([\s\S]*)$/iu)?.[1]?.trim() ?? "";
}

/**
 * Robust reference count. A numbered list is easy, but many notes list their
 * sources separated by " · " on a single line (older style). Counting numbered
 * lines only reported "0 sources" for a note that had nine - a false positive
 * that would have sent the audit chasing phantom gaps.
 */
function countRefs(text) {
  const footer = sourceFooter(text);
  if (!footer) return 0;
  const numbered = count(footer, /^\s*\d+\.\s+/gm);
  if (numbered > 0) return numbered;
  const bullets = count(footer, /^\s*[-*]\s+/gm);
  if (bullets > 0) return bullets;
  return footer
    .split(/·|;/u)
    .map((s) => s.trim())
    .filter((s) => s.length >= 8).length;
}

const files = fs
  .readdirSync(CONTENT_DIR)
  .filter((f) => f.endsWith(".md") && !f.endsWith(".en.md"))
  .sort();

const failed = [];
const rows = [];
const optionalSimulator = [];
let drafts = 0;

for (const file of files) {
  const base = file.replace(/\.md$/, "");
  const fr = parseFrontmatter(fs.readFileSync(path.join(CONTENT_DIR, file), "utf8"));
  if (fr.frontmatter.status === "draft") {
    drafts += 1;
    continue;
  }
  const enPath = path.join(CONTENT_DIR, `${base}.en.md`);
  const en = fs.existsSync(enPath)
    ? parseFrontmatter(fs.readFileSync(enPath, "utf8"))
    : { frontmatter: {}, body: "" };

  const gaps = [];
  if (count(fr.body, /\*\*Approfondir/g) < 1) gaps.push("deep-fr");
  if (count(en.body, /\*\*Go deeper/g) < 1) gaps.push("deep-en");
  if (count(fr.body, /\*\*Pour aller plus loin/g) < 1) gaps.push("more-fr");
  if (count(en.body, /\*\*Further reading/g) < 1) gaps.push("more-en");

  const refsFr = countRefs(fr.body);
  const refsEn = countRefs(en.body);
  const skipSources = fr.frontmatter.category === "Annonces" || delegatesSources(fr.body);
  if (!skipSources && refsFr < MIN_SOURCES) gaps.push(`sources-fr(${refsFr})`);
  if (!skipSources && refsEn < MIN_SOURCES) gaps.push(`sources-en(${refsEn})`);

  // Simulator connection: required for policy notes, advisory elsewhere.
  const hasSimulator = /\/simulateur/i.test(fr.body);
  const simRequired = POLICY_CATEGORIES.has(fr.frontmatter.category);
  if (simRequired && !hasSimulator) gaps.push("simulator");
  if (!simRequired && !hasSimulator) optionalSimulator.push(base);

  const wFr = words(fr.body);
  const wEn = words(en.body);
  if (wFr < MIN_WORDS_FR) gaps.push(`short-fr(${wFr})`);
  if (wEn < MIN_WORDS_EN) gaps.push(`short-en(${wEn})`);

  if (!/\]\(\/blog\//.test(fr.body)) gaps.push("no-blog-link");
  if (!/\]\(\/glossaire/.test(fr.body)) gaps.push("no-glossary-link");

  rows.push({ base, gaps, wFr, wEn, refsFr, refsEn });
  if (gaps.length > 0) failed.push({ base, gaps });
}

rows.sort((a, b) => b.gaps.length - a.gaps.length || a.wFr - b.wFr);

console.log(`Audit standards blog NFW : ${rows.length} notes evaluees, ${drafts} brouillon(s) ignore(s).`);
console.log(`Seuils : deep>=1, more>=1, sources>=${MIN_SOURCES}, simulateur>=1, FR>=${MIN_WORDS_FR} mots, EN>=${MIN_WORDS_EN}.`);
console.log("");

if (failed.length === 0) {
  console.log("Aucun ecart dur : toutes les notes de politique citent un simulateur, et toutes sont suffisamment sourcees.");
  if (optionalSimulator.length > 0) {
    console.log(`(Lien simulateur absent, non requis hors des categories politiques (culture, medias, creation, sante, societe, annonces) : ${optionalSimulator.length} note(s).)`);
  }
  process.exit(0);
}

console.log(`${failed.length} note(s) avec au moins un ecart :`);
for (const { base, gaps } of failed.slice(0, TOP)) {
  console.log(`  - ${base}: ${gaps.join(", ")}`);
}
if (failed.length > TOP) console.log(`  ... et ${failed.length - TOP} autre(s) (--top N pour en voir plus).`);

const byGap = new Map();
for (const { gaps } of failed) {
  for (const g of gaps) {
    const kind = g.split("(")[0];
    byGap.set(kind, (byGap.get(kind) ?? 0) + 1);
  }
}
console.log("");
console.log("Ecart le plus frequent :");
for (const [kind, n] of [...byGap.entries()].sort((a, b) => b[1] - a[1])) {
  console.log(`  ${kind.padEnd(14)} ${n}`);
}

if (STRICT) process.exit(1);
process.exit(0);

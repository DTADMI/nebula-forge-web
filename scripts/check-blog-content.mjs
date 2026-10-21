#!/usr/bin/env node
// Blog content guard - validates the source of truth (content/blog/*.md).
// Runs before lint, typecheck, tests and build (see .githooks/pre-commit).

import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { generateBlogPostsTs } from "./build-blog-data.mjs";
import { findArchitectureFailures } from "./lib/blog-architecture.mjs";

const CONTENT_DIR = path.resolve("content/blog");

function parseFrontmatter(text) {
  if (!text.startsWith("---")) return { frontmatter: {}, body: text };
  const end = text.indexOf("\n---", 3);
  if (end < 0) return { frontmatter: {}, body: text };
  const fmText = text.slice(3, end).trim();
  const body = text.slice(end + 4).replace(/^\n/, "");
  const frontmatter = fmText ? parse(fmText) : {};
  return { frontmatter, body };
}

function wordCount(text) {
  return text.trim().split(/\s+/u).filter(Boolean).length;
}

function hasTable(text) {
  return /^\s*\|.+\|\s*\n\s*\|\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|\s*$/mu.test(text);
}

function hasHeading(text) {
  return /^#{2,3}\s+\S/mu.test(text);
}

function headingCount(text) {
  return [...text.matchAll(/^#{2,3}\s+.+$/gmu)].length;
}

function sourceFooter(text) {
  const match = text.match(/\*\*Sources\*\*\s*:?\s*([\s\S]*)$/iu);
  return match?.[1]?.trim() ?? "";
}

// Content defects that must never ship: unfinished placeholders and values
// corrupted by a stripped currency sign (incident 2026-09-29: a `$`-stripping
// pipeline turned "$220 billion" into "20 billion" and "$50,000" into "0,000"
// in the English version of one note).
const PLACEHOLDER = /(\[hook|\(to complete|\(à compléter|to be completed|\bTODO\b|\bTBD\b|lorem ipsum)/iu;
// A space before a comma-group ("than ,000") or a value starting with 0,000 is
// the signature of a stripped currency sign; English thousands use a digit
// before the comma, and French uses a space separator, so both are safe.
const STRIPPED_MONEY = [/[ (],\d{3}\b/u, /\s0,000\b/u];
// A stray heredoc/EOF marker left in a note is a write artefact, not content
// (incident 2026-10-04: a `NFEOF` line shipped in the English version of the
// Buddhist-currents note because the writer used a heredoc and never stripped
// the terminator). It renders as a visible orphan line.
const STRAY_MARKER = /^(?:NFEOF|EOF|__EOF__|HEREDOC|END)$/mu;

const files = fs
  .readdirSync(CONTENT_DIR)
  .filter((f) => f.endsWith(".md") && !f.endsWith(".en.md"))
  .sort();

const failures = [];
const formats = new Map();
let checked = 0;
let drafts = 0;

for (const file of files) {
  const base = file.replace(/\.md$/, "");
  const frRaw = fs.readFileSync(path.join(CONTENT_DIR, file), "utf8");
  const enPath = path.join(CONTENT_DIR, `${base}.en.md`);
  const enRaw = fs.existsSync(enPath) ? fs.readFileSync(enPath, "utf8") : "";

  const { frontmatter, body } = parseFrontmatter(frRaw);
  const { body: enBody } = parseFrontmatter(enRaw);

  const id = frontmatter.id ?? base;
  const slug = frontmatter.slug ?? base;
  const title = frontmatter.title ?? "";
  const content = body;
  const contentEn = enBody;
  const isDraft = frontmatter.status === "draft";

  if (isDraft) {
    drafts += 1;
    if (!content.trim()) failures.push(`${id}: missing French content (draft)`);
    if (!contentEn.trim()) failures.push(`${id}: missing English content (draft)`);
    continue;
  }

  const words = wordCount(content);
  const headings = headingCount(content);
  const comparison = /\b(?:comparaison?|élections?|elections?|partis?|programmes?|platforms?)\b/mu.test(`${slug} ${title}`.toLowerCase());
  const simulator = /simulateur|simulator/mu.test(`${slug} ${title}`.toLowerCase());
  const format = simulator ? "simulator" : comparison && hasTable(content) ? "comparison" : words >= 1800 || headings >= 6 ? "long-form" : headings >= 2 ? "structured" : "brief";
  formats.set(format, (formats.get(format) ?? 0) + 1);
  checked += 1;

  if (!content.trim()) failures.push(`${id}: missing French content`);
  if (!contentEn.trim()) failures.push(`${id}: missing English content (${base}.en.md)`);
  if (!/\*\*Sources\*\*/iu.test(content)) failures.push(`${id}: missing French Sources footer`);
  if (!/\*\*Sources\*\*/iu.test(contentEn)) failures.push(`${id}: missing English Sources footer`);
  if (!/\*\*Sources\*\* :/u.test(content)) failures.push(`${id}: French Sources footer must use the standard format '**Sources** :'`);
  if (!/\*\*Sources\*\*:/u.test(contentEn)) failures.push(`${id}: English Sources footer must use the standard format '**Sources**:'`);
  if (sourceFooter(content).length < 40) failures.push(`${id}: French Sources footer is too short to identify evidence`);
  if (sourceFooter(contentEn).length < 40) failures.push(`${id}: English Sources footer is too short to identify evidence`);
  if ((words >= 1200 || headings >= 3) && !hasHeading(content)) failures.push(`${id}: structured or long content needs Markdown headings`);
  // A note whose H2 sections repeat is a duplicated block, not a long note
  // (incident 2026-10-06: the EN translation of the task-distribution note
  // carried its whole final section - strategy, simulator, conclusion, sources -
  // twice, with slightly different wording, so the page showed two conclusions).
  for (const [label, text] of [["French", content], ["English", contentEn]]) {
    const h2 = [...text.matchAll(/^##\s+(.+)$/gmu)].map((m) => m[1].trim());
    const counts = new Map();
    for (const heading of h2) counts.set(heading, (counts.get(heading) ?? 0) + 1);
    const duplicated = [...counts.entries()].filter(([, count]) => count > 1).map(([heading]) => heading);
    if (duplicated.length > 0) {
      failures.push(`${id}: ${label} content has duplicate section headings (${duplicated.join("; ")}) - probable duplicated block`);
    }
  }
  if (comparison && !hasTable(content) && !/^(?:-|\*)\s+.+$/mu.test(content)) failures.push(`${id}: comparison content needs a table or a structured list`);
  // Architecture guard, second level (session D, 2026-10-16): duplicated
  // simulator-connection section, substantive section after the closing call to
  // action, and FR/EN section drift. Pure rules live in lib/blog-architecture.mjs
  // so tests/unit/blog-content-architecture.test.ts can prove they fire.
  for (const failure of findArchitectureFailures(id, content, contentEn)) failures.push(failure);
  // Architecture guard (incident 2026-10-16) : une section placee APRES le
  // bloc de sources est la signature d'une piece rapportee apres coup, sans
  // relecture du texte entier. Un approfondissement se fond dans le corps de
  // l'article (ou le fait restructurer) ; les sources restent la derniere chose.
  for (const [label, text] of [["French", content], ["English", contentEn]]) {
    const srcIndex = text.search(/^\*\*Sources\*\*/mu);
    if (srcIndex >= 0) {
      const orphan = text
        .slice(srcIndex)
        .split("\n")
        .find((line) => /^##\s+/.test(line));
      if (orphan) {
        failures.push(
          `${id}: ${label} content has a section after the Sources footer ("${orphan.trim()}") - integrate it into the body instead of appending it`,
        );
      }
    }
  }
  for (const [label, text] of [["French", content], ["English", contentEn]]) {
    if (PLACEHOLDER.test(text)) failures.push(`${id}: ${label} content still contains an unfinished placeholder`);
    if (STRAY_MARKER.test(text)) failures.push(`${id}: ${label} content contains a stray heredoc/EOF marker`);
    for (const pattern of STRIPPED_MONEY) {
      if (pattern.test(text)) failures.push(`${id}: ${label} content looks corrupted (stripped currency sign)`);
    }
    if ((text.match(/\*\*/gu) ?? []).length % 2 !== 0) failures.push(`${id}: ${label} content has an unmatched bold marker (broken emphasis)`);
  }
  // Guard (incident 2026-10-21) : un resolveur automatique a pose un second lien
  // Open Library sur une entree qui en portait deja un, produisant
  // « … ([Open Library](a)) ([Open Library](b)) ». Une entree de sources ne
  // repete jamais une URL, et ne porte jamais deux liens Open Library : deux
  // liens pour une meme source sont le signe d'un resolveur passe deux fois.
  for (const [label, text] of [["French", content], ["English", contentEn]]) {
    const foot = sourceFooter(text);
    if (!foot) continue;
    for (const entry of foot.split(/\u00b7|\n(?=\s*(?:[-*]|\d+\.)\s)/u)) {
      const urls = [...entry.matchAll(/https?:\/\/[^\s)]+/gu)].map((match) => match[0]);
      const duplicate = urls.find((url, index) => urls.indexOf(url) !== index);
      if (duplicate) failures.push(`${id}: ${label} source entry repeats a URL (${duplicate}) - duplicate link`);
      if ((entry.match(/openlibrary\.org/gu) ?? []).length > 1) {
        failures.push(`${id}: ${label} source entry carries more than one Open Library link - keep a single one`);
      }
    }
  }
  if (/!\[[^\]]*\]\([^)]*\)/u.test(content) && /!\[\]\(/u.test(content)) failures.push(`${id}: every image needs non-empty alt text`);
  if (/^\s*\|/mu.test(content) && !hasTable(content)) failures.push(`${id}: table-like content has no valid Markdown header separator`);
}

console.log(`Blog content guard: ${checked} entries checked${drafts ? `, ${drafts} draft(s) skipped` : ""}.`);
console.log(`Format routing: ${[...formats.entries()].map(([format, count]) => `${format}=${count}`).join(", ")}`);

// Verify the committed generated file is in sync with the markdown source.
const { output: expected, failures: genFailures } = generateBlogPostsTs();
const generatedPath = path.resolve("lib/blog-posts.generated.ts");
const committed = fs.existsSync(generatedPath) ? fs.readFileSync(generatedPath, "utf8") : "";
if (genFailures.length > 0) {
  for (const failure of genFailures) failures.push(`generation: ${failure}`);
}
if (committed !== expected) {
  failures.push("lib/blog-posts.generated.ts is out of sync with content/blog/*.md - run: pnpm build:blog");
}

if (failures.length > 0) {
  console.error(`Blog content guard failed with ${failures.length} issue(s):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}
console.log("Blog content guard passed.");

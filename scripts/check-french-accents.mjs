#!/usr/bin/env node
// French content accent guard - blocks the accent-stripping corruption class.
//
// Incident (2026-09-26): several blog notes were authored with every French
// accent removed (`mecanisme`, `allegorie`, `Etats`), some apostrophes dropped
// (`laccumulation`, `lEtat`) and one PowerShell placeholder left unreplaced
// (`imp{oo}ts`). A 2026-09-16 pass had only partially repaired the class.
//
// This guard is portable (no system dictionary dependency): it checks the
// source of truth `content/blog/*.md` against a curated denylist of the
// unaccented forms observed in the incident, plus mojibake and placeholder
// signatures. It runs as part of `pnpm check:blog` (pre-commit + CI).
//
// Rules enforced here are documented in `docs/technical/french-content-quality.md`.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONTENT_DIR = path.resolve(process.env.NF_BLOG_CONTENT_DIR ?? "content/blog");
const DENYLIST_PATH = path.join(__dirname, "french-accent-denylist.json");

const denylist = JSON.parse(fs.readFileSync(DENYLIST_PATH, "utf8"));
// Unicode-aware boundaries: \b is ASCII-only in JS, so it would treat the
// accent of "clé" as a boundary and match the "cle" inside it.
const denylistRe = new RegExp(
  `(?<!\\p{L})(${Object.keys(denylist).join("|")})(?!\\p{L})`,
  "giu"
);

// Corrupted character sequences. `Â` alone is NOT flagged: it is valid in
// French words such as "Âge". Only the mojibake combinations are flagged.
const MOJIBAKE = [
  { name: "UTF-8 as Latin-1", re: /\u00c3[\u0080-\u00bf]/g },
  { name: "UTF-8 as CP1252", re: /\u00e2\u20ac[\u0099\u009c\u009d\u201c\u201d]/g },
  { name: "replacement character", re: /\ufffd/g },
  { name: "guillemet mojibake", re: /\u00c2[\u00ab\u00bb\u00a0]/g },
];

// Unreplaced NF placeholder tokens (see AGENTS.md encoding rules).
const PLACEHOLDER = /\{[A-Za-z]{1,4}\}/g;

const MIN_ACCENT_DENSITY = 20; // accents per 1000 letters, advisory floor
const ACCENT_RE = /[\u00e9\u00e8\u00ea\u00eb\u00e0\u00e2\u00ee\u00ef\u00f4\u00f6\u00f9\u00fb\u00fc\u00e7\u0153\u00c9\u00c8\u00ca\u00c0\u00c2\u00ce\u00d4\u00d9\u00db\u00c7\u0152]/g;

function splitFrontmatter(text) {
  if (!text.startsWith("---")) return { frontmatter: "", body: text };
  const end = text.indexOf("\n---", 3);
  if (end < 0) return { frontmatter: "", body: text };
  return { frontmatter: text.slice(0, end + 4), body: text.slice(end + 4) };
}

// FR frontmatter fields that must carry accents; id/slug/En fields are excluded.
function frontmatterProse(frontmatter) {
  return frontmatter
    .split("\n")
    .filter((line) => /^(title|excerpt):/.test(line.trim()))
    .join("\n");
}

function stripMarkdown(line) {
  return line
    .replace(/\]\([^)]*\)/g, "]")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/\/blog\/[a-z0-9-]+/g, " ");
}

function accentDensity(text) {
  const letters = (text.match(/[A-Za-z\u00c0-\u00ff]/g) ?? []).length;
  const accents = (text.match(ACCENT_RE) ?? []).length;
  return letters === 0 ? 0 : (accents / letters) * 1000;
}

const allFiles = fs
  .readdirSync(CONTENT_DIR)
  .filter((f) => f.endsWith(".md"))
  .sort();
const files = allFiles.filter((f) => !f.endsWith(".en.md"));

const failures = [];
let checked = 0;

// Pass 1 - character signatures, both languages (FR and .en.md).
for (const file of allFiles) {
  const raw = fs.readFileSync(path.join(CONTENT_DIR, file), "utf8");
  const report = (message) => failures.push(`${file}: ${message}`);

  if (raw.includes("\u2014")) {
    report('em-dash (U+2014) found - use a plain ASCII hyphen "-"');
  }
  for (const { name, re } of MOJIBAKE) {
    re.lastIndex = 0;
    const found = raw.match(re);
    if (found) report(`${name} detected (${found.length}x)`);
  }
  const placeholders = raw.match(PLACEHOLDER);
  if (placeholders) {
    report(`unreplaced placeholder(s): ${[...new Set(placeholders)].join(", ")}`);
  }
}

// Pass 2 - French-only checks: denylist and accent-density floor.
for (const file of files) {
  const raw = fs.readFileSync(path.join(CONTENT_DIR, file), "utf8");
  const { frontmatter, body } = splitFrontmatter(raw);
  const isDraft = /^status:\s*draft\s*$/m.test(frontmatter);
  const report = (message) => failures.push(`${file}: ${message}`);

  const denylistSource = [
    ...frontmatterProse(frontmatter).split("\n").map((l, i) => [l, `frontmatter:${i + 1}`]),
    ...body.split("\n").map((l, i) => [stripMarkdown(l), i + 1]),
  ];
  for (const [line, where] of denylistSource) {
    denylistRe.lastIndex = 0;
    for (const match of line.matchAll(denylistRe)) {
      const token = match[0];
      const fix = denylist[token.toLowerCase()];
      report(`missing accent "${token}" (${where}) -> "${fix}"`);
    }
  }

  if (!isDraft) {
    checked += 1;
    const density = accentDensity(body);
    if (density < MIN_ACCENT_DENSITY) {
      console.warn(
        `⚠️  ${file}: accent density ${density.toFixed(1)}/1000 < ${MIN_ACCENT_DENSITY} ` +
          `(possible whole-file accent stripping)`
      );
    }
  }
}

if (failures.length > 0) {
  console.error(`French accent guard failed with ${failures.length} issue(s):`);
  for (const f of failures) console.error(`- ${f}`);
  process.exit(1);
}

console.log(`French accent guard: ${checked} French note(s) clean.`);

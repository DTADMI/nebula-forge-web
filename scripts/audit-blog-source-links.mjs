#!/usr/bin/env node
/**
 * audit-blog-source-links.mjs - coverage report for links inside the Sources footer.
 *
 * Why this exists
 * ---------------
 * A reader who wants to go further should be able to reach the study, report or
 * dataset a note relies on. Notes list their sources, but most list them as plain
 * text: at the time of writing, the corpus held 1 201 source entries across 158
 * notes and only a fraction carried a link. This script measures that coverage so
 * the gap is visible and can be closed deliberately, instead of being discovered
 * by a reader who cannot find the study.
 *
 * It reports only. It does NOT fail the build: making it a gate before coverage is
 * high would block every content commit for pre-existing debt. The intended path
 * is to raise coverage first, then promote this to a gate in `pnpm check:blog`.
 *
 * Format note (2026-10-19): a DOI counts as a link whether the entry writes
 * `doi:` (colon) or `DOI 10.…` (space, as most of the corpus does). The first
 * regex required the colon and silently ignored 28 entries that were already
 * reachable; the check now accepts both. This mirrors the four measurement fixes
 * documented in blog-posture-audit.md: the tool must see what is written.
 *
 * Scale: at the 2026-10-19 baseline, the report covers 1 501 entries across
 * 158 notes, 219 with a link (14,6 %) and 1 282 without. Most of the gap is plain
 * citations (books, journal articles, media pieces) that need a verified URL, not
 * a mechanical transform: adding a link for an invented or guessed address is
 * forbidden, so closing the gap is a note-by-note research job. Notes with the
 * most unlinked entries are listed first in the generated report.
 *
 * Usage:
 *   node scripts/audit-blog-source-links.mjs               # summary + worst notes
 *   node scripts/audit-blog-source-links.mjs --json        # machine-readable
 *   node scripts/audit-blog-source-links.mjs --write       # write the markdown report
 */

import fs from "node:fs";
import path from "node:path";

const CONTENT_DIR = path.resolve("content/blog");
const REPORT_PATH = path.resolve("docs/technical/blog-source-links-coverage.md");
const ENTRY_SEPARATOR = "\u00b7"; // the corpus uses the middle dot between sources

/** Returns the text after the Sources marker, or "" when there is none. */
function sourceFooter(text) {
  const match = text.match(/\*\*Sources\*\*\s*:?\s*([\s\S]*)$/iu);
  return match?.[1]?.trim() ?? "";
}

/** An entry counts as linked when it carries a markdown link, a bare URL or a DOI. */
function hasLink(entry) {
  if (/\]\(\s*https?:\/\//iu.test(entry)) return true;
  if (/https?:\/\//iu.test(entry)) return true;
  if (/\bdoi\b\s*:?\s*10\.\d{4,9}\//iu.test(entry)) return true;
  return false;
}

function parseEntries(footer) {
  // The footer text starts with the separator's leading punctuation (` :` or ` -`),
  // which would otherwise become an unreadable first "entry" in the report.
  return footer
    .replace(/^\s*[:;-]\s*/u, "")
    .split(ENTRY_SEPARATOR)
    .map((entry) => entry.trim())
    // Keep only fragments that actually carry text: the separator can leave a
    // stray whitespace-only fragment, which would show up as an empty source.
    .filter((entry) => /[\p{L}\p{N}]/u.test(entry));
}

function firstWords(entry, count = 12) {
  return entry.replace(/\s+/gu, " ").split(" ").slice(0, count).join(" ");
}

const files = fs
  .readdirSync(CONTENT_DIR)
  .filter((file) => file.endsWith(".md") && !file.endsWith(".en.md"))
  .sort();

const perNote = [];
let totalEntries = 0;
let linkedEntries = 0;

for (const file of files) {
  const raw = fs.readFileSync(path.join(CONTENT_DIR, file), "utf8");
  const entries = parseEntries(sourceFooter(raw));
  const linked = entries.filter(hasLink).length;
  totalEntries += entries.length;
  linkedEntries += linked;
  perNote.push({
    file,
    slug: file.replace(/\.md$/, ""),
    entries: entries.length,
    linked,
    // `map` passes the index as the second argument, which would land in the
    // `count` parameter of firstWords and truncate every preview. Wrap the call.
    missing: entries.filter((entry) => !hasLink(entry)).map((entry) => firstWords(entry)),
  });
}

const coverage = totalEntries === 0 ? 0 : (linkedEntries / totalEntries) * 100;
const worst = [...perNote].sort((a, b) => b.entries - a.entries).slice(0, 15);

if (process.argv.includes("--json")) {
  console.log(JSON.stringify({ totalEntries, linkedEntries, coverage, perNote }, null, 2));
} else {
  console.log(`Sources avec lien : ${linkedEntries}/${totalEntries} (${coverage.toFixed(1)} %)`);
  console.log(`Notes analysees    : ${perNote.length}`);
  const perfect = perNote.filter((note) => note.entries > 0 && note.linked === note.entries).length;
  console.log(`Notes entierement liees : ${perfect}`);
  console.log("\nNotes ou il reste le plus d'entrees sans lien :");
  for (const note of worst) {
    const rest = note.entries - note.linked;
    if (rest === 0) continue;
    console.log(`  ${String(rest).padStart(2)} sans lien / ${String(note.entries).padStart(2)}  ${note.slug}`);
    for (const entry of note.missing.slice(0, 3)) console.log(`        - ${entry}...`);
  }
}

if (process.argv.includes("--write")) {
  const lines = [
    "# Blog source link coverage",
    "",
    "> **Owner**: Nebula Forge Web  ",
    "> **Last Updated**: " + new Date().toISOString().slice(0, 10) + "  ",
    "> **Generated by**: `node scripts/audit-blog-source-links.mjs --write`",
    "",
    "A reader who wants to go further must be able to reach the study, report or",
    "dataset a note relies on. This report measures how many source entries actually",
    "carry a link, so the remaining work is visible rather than discovered by a reader.",
    "",
    "## Summary",
    "",
    "| Measure | Value |",
    "| --- | --- |",
    `| Source entries | ${totalEntries} |`,
    `| Entries with a link | ${linkedEntries} |`,
    `| Coverage | ${coverage.toFixed(1)} % |`,
    `| Notes analysed | ${perNote.length} |`,
    "",
    "## Notes with the most unlinked entries",
    "",
    "| Note | Unlinked | Total |",
    "| --- | --- | --- |",
  ];
  for (const note of perNote.slice().sort((a, b) => b.entries - b.linked - (a.entries - a.linked) || b.entries - a.entries).slice(0, 40)) {
    const rest = note.entries - note.linked;
    if (rest === 0) continue;
    lines.push(`| \`${note.slug}\` | ${rest} | ${note.entries} |`);
  }
  lines.push("");
  fs.writeFileSync(REPORT_PATH, lines.join("\n") + "\n");
  console.log(`\nRapport ecrit dans ${path.relative(process.cwd(), REPORT_PATH)}`);
}

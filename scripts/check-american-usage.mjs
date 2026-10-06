#!/usr/bin/env node
/**
 * check-american-usage.mjs - NF-LANG-002 (terminologie des États-Unis).
 *
 * In French, "américain" must not be used to mean only the United States.
 * Write "états-unien" (lowercase, adjective and noun). "Américain" stays for
 * the continent (latino-américain, nord-américain, Amérique du Nord, ...).
 *
 * The guard scans French notes in content/blog and fails on any accented
 * "américain" form that is not a continental or English-title usage.
 *
 * Usage:
 *   node scripts/check-american-usage.mjs
 */
import fs from "node:fs";
import path from "node:path";

const BLOG_DIR = path.join("content", "blog");
const ALLOWED_STARTS = [
  "amérique",
  // Spanish/Portuguese spelling of the continent (América Latina, América del
  // Sur): continental usage, never the United States alone. Cited verbatim in
  // source titles such as Quijano, "Colonialidad del poder... y América Latina".
  "américa",
  "amérind",
  "interaméric",
  "mésoaméric",
  "mesoaméric",
];
const ALLOWED_PREFIXES = ["latino-", "latino", "nord-", "nord", "méso-", "méso", "meso-", "meso", "pan-", "pan", "inter", "afro-états"];

const files = fs
  .readdirSync(BLOG_DIR)
  .filter((f) => f.endsWith(".md") && !f.endsWith(".en.md"))
  .map((f) => path.join(BLOG_DIR, f));

const problems = [];
for (const file of files) {
  const lines = fs.readFileSync(file, "utf8").split("\n");
  lines.forEach((line, index) => {
    for (const match of line.matchAll(/améric\w*/gi)) {
      const word = match[0].toLowerCase();
      const before = line.slice(0, match.index).toLowerCase();
      const allowedWord = ALLOWED_STARTS.some((start) => word.startsWith(start));
      const allowedPrefix = ALLOWED_PREFIXES.some((prefix) => before.endsWith(prefix));
      if (!allowedWord && !allowedPrefix) {
        problems.push({ file, line: index + 1, word: match[0] });
      }
    }
  });
}

if (problems.length === 0) {
  console.log(`American-usage guard passed: ${files.length} French notes.`);
} else {
  console.error(`American-usage guard failed with ${problems.length} issue(s) (NF-LANG-002):`);
  for (const p of problems) {
    console.error(
      `- ${p.file}:${p.line} "${p.word}" - write "états-unien" when the United States is meant`
    );
  }
  process.exit(1);
}

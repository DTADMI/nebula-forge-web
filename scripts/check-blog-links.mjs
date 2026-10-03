#!/usr/bin/env node
/**
 * check-blog-links.mjs - validate internal links in NFW blog notes.
 *
 * Catches the class of defect where a note links to `/blog/<id>` while the
 * published route uses the frontmatter `slug` (they can differ), and where a
 * glossary link points to a non-existent term anchor. External links are not
 * fetched (that would need network); they are checked manually.
 *
 * Usage:
 *   node scripts/check-blog-links.mjs
 *   node scripts/check-blog-links.mjs --json
 */
import fs from "node:fs";
import path from "node:path";

const BLOG_DIR = path.join("content", "blog");
const GLOSSARY_FILE = path.join("lib", "simulator", "glossary.ts");

function slugOf(file, text) {
  const match = /^slug:\s*([A-Za-z0-9-]+)/m.exec(text);
  if (match) return match[1];
  return path.basename(file).replace(/\.en\.md$/, "").replace(/\.md$/, "");
}

const files = fs
  .readdirSync(BLOG_DIR)
  .filter((f) => f.endsWith(".md"))
  .map((f) => path.join(BLOG_DIR, f));

const validSlugs = new Set();
for (const file of files) {
  validSlugs.add(slugOf(file, fs.readFileSync(file, "utf8")));
}

const glossary = fs.existsSync(GLOSSARY_FILE) ? fs.readFileSync(GLOSSARY_FILE, "utf8") : "";
const validGlossary = new Set(
  [...glossary.matchAll(/\bid:\s*"([A-Za-z0-9-]+)"/g)].map((m) => m[1])
);

const problems = [];
for (const file of files) {
  const text = fs.readFileSync(file, "utf8");
  for (const match of text.matchAll(/\]\(\/blog\/([a-z0-9-]+)/g)) {
    if (!validSlugs.has(match[1])) {
      problems.push({ file, kind: "blog", target: match[1] });
    }
  }
  for (const match of text.matchAll(/\]\(\/glossaire#([A-Za-z0-9-]+)\)/g)) {
    if (!validGlossary.has(match[1])) {
      problems.push({ file, kind: "glossary", target: match[1] });
    }
  }
}

if (process.argv.includes("--json")) {
  console.log(JSON.stringify({ validSlugs: validSlugs.size, problems }, null, 2));
} else if (problems.length === 0) {
  console.log(
    `Blog link guard passed: ${validSlugs.size} slugs, ${validGlossary.size} glossary anchors.`
  );
} else {
  console.error(`Blog link guard failed with ${problems.length} issue(s):`);
  for (const p of problems) {
    console.error(`- ${p.file}: ${p.kind} link to "${p.target}" does not exist`);
  }
  process.exit(1);
}

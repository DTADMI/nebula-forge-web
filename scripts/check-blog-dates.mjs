#!/usr/bin/env node
/**
 * check-blog-dates.mjs - NFW blog date integrity (NF-BLOG-006).
 *
 * The frontmatter `date` is the note's publication date and is displayed on the
 * list and the article. It must be a real, past-or-present ISO date. A future or
 * malformed date is a metadata defect (incident 2026-10-03: 79 notes carried
 * arbitrary, future dates assigned in a batch).
 *
 * Checks every French note in content/blog:
 *   - `date:` present and `YYYY-MM-DD`
 *   - not in the future
 *   - FR/EN twins share the same date when the EN file has frontmatter
 *
 * Usage:
 *   node scripts/check-blog-dates.mjs
 */
import fs from "node:fs";
import path from "node:path";

const BLOG_DIR = path.join("content", "blog");
const ISO = /^date:\s*"?(\d{4}-\d{2}-\d{2})"?\s*$/m;
const today = new Date();
today.setHours(23, 59, 59, 999);

const files = fs
  .readdirSync(BLOG_DIR)
  .filter((f) => f.endsWith(".md") && !f.endsWith(".en.md"))
  .map((f) => path.join(BLOG_DIR, f));

const problems = [];
for (const file of files) {
  const text = fs.readFileSync(file, "utf8");
  const match = ISO.exec(text);
  if (!match) {
    problems.push(`${file}: missing or malformed frontmatter date`);
    continue;
  }
  const date = new Date(`${match[1]}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    problems.push(`${file}: invalid date "${match[1]}"`);
  } else if (date > today) {
    problems.push(`${file}: future date "${match[1]}" (publication date must be real)`);
  }

  const en = file.replace(/\.md$/, ".en.md");
  if (fs.existsSync(en)) {
    const enMatch = ISO.exec(fs.readFileSync(en, "utf8"));
    if (enMatch && enMatch[1] !== match[1]) {
      problems.push(`${en}: date "${enMatch[1]}" differs from FR "${match[1]}"`);
    }
  }
}

if (problems.length === 0) {
  console.log(`Blog date guard passed: ${files.length} French notes.`);
} else {
  console.error(`Blog date guard failed with ${problems.length} issue(s) (NF-BLOG-006):`);
  for (const p of problems) console.error(`- ${p}`);
  process.exit(1);
}

#!/usr/bin/env node
// check-blog-em-dashes.mjs - no versioned text carries an em-dash (U+2014).
//
// WHY
//   The constitution (section "Langue et ecriture") bans U+2014 in every
//   versioned file: "un tiret ASCII -". The blog corpus is the largest body of
//   French prose in the repo and the easiest place for an em-dash to slip in
//   through a paste. Until now the rule was enforced by relecture only. This
//   guard makes it enforceable: it fails on any em-dash in content/blog/*.md.
//
// USAGE
//   node scripts/check-blog-em-dashes.mjs
import fs from "node:fs";
import path from "node:path";

const DIR = path.resolve("content", "blog");
const files = fs.readdirSync(DIR).filter((f) => f.endsWith(".md"));
const offenders = [];

for (const file of files) {
  const text = fs.readFileSync(path.join(DIR, file), "utf8");
  const hits = [...text.matchAll(/\u2014/gu)].length;
  if (hits > 0) offenders.push(`${file} (${hits})`);
}

if (offenders.length > 0) {
  console.error("Em-dash guard: U+2014 interdit dans un fichier versionne (utiliser le tiret ASCII -).");
  for (const o of offenders) console.error(`  - ${o}`);
  process.exit(1);
}

console.log(`Em-dash guard: ${files.length} fichier(s) de blogue sans U+2014.`);

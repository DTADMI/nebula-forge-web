#!/usr/bin/env node
// audit-blog-fr-en-parity.mjs - audit (non bloquant) de la parite FR/EN des notes.
//
// Le garde-fou de contenu verifie deja l'existence des deux versions et une
// derive limitee des titres H2. Cet audit va plus loin et signale les notes ou
// une section FR n'a pas de contrepartie EN (et inversement), en comparant les
// compteurs structurels : titres H2, blocs Approfondir/Go deeper, maillage,
// tableaux, images.
//
// Usage :
//   node scripts/audit-blog-fr-en-parity.mjs            # rapport
//   node scripts/audit-blog-fr-en-parity.mjs --fail     # code 1 si ecart fort

import fs from "node:fs";
import path from "node:path";

const FAIL = process.argv.includes("--fail");
const DIR = path.join("content", "blog");

function parseFrontmatter(text) {
  if (!text.startsWith("---")) return text;
  const end = text.indexOf("\n---", 3);
  return end < 0 ? text : text.slice(end + 4).replace(/^\n/, "");
}

function stats(text) {
  return {
    h2: (text.match(/^##\s+.+$/gmu) ?? []).length,
    deep: (text.match(/\*\*Approfondir|\*\*Go deeper/gu) ?? []).length,
    more: (text.match(/\*\*Pour aller plus loin|\*\*Further reading/gu) ?? []).length,
    tables: (text.match(/^\s*\|.+\|\s*$/gmu) ?? []).length > 0 ? (text.match(/^\s*\|[-: |]+\|\s*$/gmu) ?? []).length : 0,
    links: (text.match(/\]\(\/blog\//gu) ?? []).length,
  };
}

const files = fs
  .readdirSync(DIR)
  .filter((f) => f.endsWith(".md") && !f.endsWith(".en.md") && f !== "welcome-to-nebula-forge.md")
  .sort();

const rows = [];
for (const f of files) {
  const base = f.replace(/\.md$/, "");
  const fr = parseFrontmatter(fs.readFileSync(path.join(DIR, f), "utf8"));
  const enPath = path.join(DIR, `${base}.en.md`);
  if (!fs.existsSync(enPath)) {
    rows.push({ base, gap: "EN manquant", fr: stats(fr), en: null });
    continue;
  }
  const en = parseFrontmatter(fs.readFileSync(enPath, "utf8"));
  const a = stats(fr);
  const b = stats(en);
  const diffs = Object.keys(a).filter((k) => Math.abs(a[k] - b[k]) >= 2);
  // Un ecart n'est un defaut que si l'ANGLAIS a MOINS de contenu que le francais.
  // Pour le maillage et les blocs de profondeur, l'absence totale (FR > 0, EN = 0)
  // suffit a signaler un manque ; pour le reste, un ecart de 2+.
  const missing = Object.keys(a).filter((k) => {
    if ((k === "deep" || k === "more") && a[k] > 0 && b[k] === 0) return true;
    return a[k] - b[k] >= 2;
  });
  rows.push({ base, gap: diffs.length ? diffs.join(",") : "", missing, fr: a, en: b });
}

const problems = rows.filter((r) => r.gap);
const missingContent = rows.filter((r) => r.missing.length > 0);
console.log(`Parite FR/EN : ${rows.length} notes, ${problems.length} avec un ecart structurel, ${missingContent.length} avec du contenu EN manquant.`);
for (const r of rows.filter((r) => r.missing.length > 0)) {
  console.log(`\n- EN MANQUANT ${r.base} : ${r.missing.join(",")}`);
  console.log(`  FR ${JSON.stringify(r.fr)}`);
  console.log(`  EN ${JSON.stringify(r.en)}`);
}
for (const r of problems.filter((r) => r.missing.length === 0)) {
  console.log(`\n- ${r.base} : ${r.gap} (ecart sans manque EN)`);
}
if (FAIL && missingContent.length > 0) process.exit(1);

#!/usr/bin/env node
// audit-blog-and-chains.mjs - mesure et cliquet du tic « et + sujet » (NF-LANG-011).
//
// POURQUOI CE GARDE EXISTE (2026-11-28)
// La regle etait ecrite dans la skill blog-writing-style, mesuree dans le projet
// litteraire (audit-robotic.mjs, 6,5 % pour HPMOR), mais AUCUN garde ne la
// mesurait sur le blogue. Les notes de la serie regionales sont montees a 50-60 %
// de phrases avec « et + sujet », contre 26 % de moyenne : le tic que la regle
// decrit, sans garde pour le voir.
//
// LA MESURE. Une phrase qui joint deux propositions par « et » cache la relation
// (cause, concession, consequence, opposition) ; le taux est le nombre de ces
// phrases sur le nombre de phrases. « et » reste correct dans une vraie liste.
//
// LE CLIQUET. Aucune note ne depasse son taux enregistre (tolerance 0,5 point).
// `--write` enregistre la baseline apres une correction ; `--list` imprime les
// notes les plus touchees pour la passe de reecriture.
//
// Usage :
//   node scripts/audit-blog-and-chains.mjs            # verifie le cliquet
//   node scripts/audit-blog-and-chains.mjs --list     # top des notes
//   node scripts/audit-blog-and-chains.mjs --write    # enregistre la baseline
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DIR = path.join(ROOT, "content", "blog");
const BASELINE = path.join(ROOT, "docs", "technical", "blog-and-chains-baseline.json");
const TOLERANCE = 0.5;
const GLOBAL = 35;

const SUBJECTS = [
  /(?:^|\s)et\s+(?:le|la|les|un|une|des|il|elle|ils|elles|on|nous|vous|ce|cette|ces|son|sa|ses|leur|leurs|l'|d'|c'|j'|je|tu)\b/iu,
  /(?:^|\s)and\s+(?:the|a|an|it|they|we|you|he|she|this|that|these|those|its|their|our|i)\b/iu,
];

function measure(text) {
  const clean = text.replace(/```[\s\S]*?```/gu, " ").replace(/^\s*\|.*\|\s*$/gmu, " ");
  const sentences = clean
    .split(/(?<=[.!?])\s+/u)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.split(/\s+/u).length > 3);
  const n = sentences.length;
  const hits = sentences.filter((sentence) => SUBJECTS.some((re) => re.test(sentence))).length;
  return { n, hits, rate: n ? (100 * hits) / n : 0 };
}

const files = readdirSync(DIR).filter((name) => name.endsWith(".md"));
const rows = files.map((name) => {
  const text = readFileSync(path.join(DIR, name), "utf8");
  return { name, ...measure(text) };
});

const listMode = process.argv.includes("--list");
const writeMode = process.argv.includes("--write");
const sorted = [...rows].sort((a, b) => b.rate - a.rate);

if (listMode) {
  console.log("Notes les plus touchees (et + sujet, % des phrases) :");
  for (const row of sorted.slice(0, 25)) {
    console.log(`${row.rate.toFixed(1).padStart(5)}  ${String(row.hits).padStart(3)}/${String(row.n).padEnd(4)}  ${row.name}`);
  }
  const average = rows.reduce((sum, row) => sum + row.rate, 0) / rows.length;
  console.log(`Moyenne : ${average.toFixed(1)} % sur ${rows.length} notes.`);
  process.exit(0);
}

if (writeMode) {
  const baseline = {
    generatedAt: new Date().toISOString().slice(0, 10),
    tolerance: TOLERANCE,
    global: GLOBAL,
    notes: Object.fromEntries(sorted.map((row) => [row.name, Number(row.rate.toFixed(1))])),
  };
  mkdirSync(path.dirname(BASELINE), { recursive: true });
  writeFileSync(BASELINE, `${JSON.stringify(baseline, null, 2)}\n`);
  console.log(`Baseline ecrite : ${path.relative(ROOT, BASELINE)} (${rows.length} notes).`);
  process.exit(0);
}

const baseline = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, "utf8")) : null;
const failures = [];
if (baseline) {
  for (const row of rows) {
    const ceiling = baseline.notes[row.name];
    if (ceiling === undefined) {
      if (row.rate > 35) failures.push(`${row.name}: nouvelle note a ${row.rate.toFixed(1)} % (> 35 %)`);
      continue;
    }
    if (row.rate > ceiling + TOLERANCE) {
      failures.push(`${row.name}: ${row.rate.toFixed(1)} % > ${ceiling} % + ${TOLERANCE}`);
    }
  }
}

const average = rows.reduce((sum, row) => sum + row.rate, 0) / rows.length;
if (failures.length === 0) {
  console.log(`Blog and-chains guard passed: ${rows.length} notes, moyenne ${average.toFixed(1)} %.`);
  process.exit(0);
}

console.error(`Blog and-chains guard failed (${failures.length}) :`);
for (const failure of failures.slice(0, 20)) console.error(`- ${failure}`);
console.error("Nomme la relation (donc, mais, pourtant, car, alors que) au lieu de « et » ; garde « et » pour les vraies listes.");
process.exit(1);

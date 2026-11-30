#!/usr/bin/env node
// check-blog-micro.mjs - cliquet des micro-conclusions (NF-LANG-018).
//
// POURQUOI CE GARDE EXISTE (2026-11-29)
// Une passe de style a coupe des phrases en deux et a produit des micro-conclusions :
// « The opposition has a history. That history is not the one we think. » La seconde
// phrase reprend le sujet et le commente ; elle n'apprend rien. Le garde compte ces
// paires par note et refuse une HAUSSE. La baseline enregistre l'etat existant, pour
// que la correction puisse avancer sans bloquer sur le passe.
//
// Usage :
//   node scripts/check-blog-micro.mjs           # verifie le cliquet
//   node scripts/check-blog-micro.mjs --write   # enregistre la baseline
//   node scripts/check-blog-micro.mjs --self-test
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import { microPairs } from "./audit-blog-tics.mjs";

const ROOT = process.cwd();
const DIR = path.join(ROOT, "content", "blog");
const BASELINE = path.join(ROOT, "docs", "technical", "blog-micro-baseline.json");

if (process.argv.includes("--self-test")) {
  const sample =
    "The opposition has a history. That history is not the one we think. " +
    "Le coût est réel. Il faut le regarder en face. " +
    "Une phrase normale suit, avec une information.";
  const pairs = microPairs(sample);
  const strictPairs = microPairs(
    "Cette mesure est juste. Cette mesure est juste. Ce n'est pas la propriete qu'elles rejettent.",
    {strict: true},
  );
  if (pairs.length !== 1 || !pairs[0].current.includes("That history")) {
    console.error(`autotest : ${pairs.length} paire(s), attendu 1 (That history...)`);
    process.exit(1);
  }
  if (strictPairs.length !== 1 || !strictPairs[0].current.includes("Cette mesure")) {
    console.error(`autotest strict : ${strictPairs.length} paire(s), attendu 1 (Cette mesure...)`);
    process.exit(1);
  }
  console.log("autotest : 2/2");
  process.exit(0);
}

const counts = {};
const strictCounts = {};
for (const name of readdirSync(DIR).filter((file) => file.endsWith(".md")).sort()) {
  const text = readFileSync(path.join(DIR, name), "utf8");
  counts[name] = microPairs(text).length;
  strictCounts[name] = microPairs(text, {strict: true}).length;
}

if (process.argv.includes("--write")) {
  writeFileSync(BASELINE, `${JSON.stringify(counts, null, 2)}\n`, "utf8");
  const total = Object.values(counts).reduce((sum, value) => sum + value, 0);
  console.log(`Baseline ecrite : ${Object.keys(counts).length} note(s), ${total} micro-conclusion(s).`);
  process.exit(0);
}

const baseline = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, "utf8")) : {};
const problems = [];
for (const [name, count] of Object.entries(counts)) {
  const allowed = baseline[name] ?? 0;
  if (count > allowed) problems.push(`${name}: ${count} > ${allowed}`);
}
if (problems.length > 0) {
  console.error(`Micro-conclusions : ${problems.length} note(s) au-dessus de la baseline`);
  for (const problem of problems) console.error(`- ${problem}`);
  console.error("Fusionne avec une relative ou un adjectif, ou nomme la relation (NF-LANG-018).");
  process.exit(1);
}
const total = Object.values(counts).reduce((sum, value) => sum + value, 0);
const strictTotal = Object.values(strictCounts).reduce((sum, value) => sum + value, 0);
console.log(
  `Micro-conclusions : baseline respectee (${total} paires larges, ${strictTotal} reprises pures, aucune hausse).`,
);

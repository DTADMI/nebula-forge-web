#!/usr/bin/env node
/**
 * audit-blog-topic-overlap.mjs - detecter deux notes qui disent la meme chose.
 *
 * POURQUOI CE SCRIPT EXISTE
 * -------------------------
 * Le corpus contient maintenant plusieurs notes qui approfondissent un meme
 * chantier (titre de propriete, genocide, extractivisme, dette, travail force,
 * droit du travail, mesure, capture reglementaire). Aucune garde ne verifie
 * qu'elles ne se repetent pas : les onze controles existants valident la forme
 * (parite FR/EN, accents, liens, dates, em-dash) et la profondeur (blocs
 * Approfondir, sources, simulateur), jamais le RECOUVREMENT entre deux textes.
 *
 * La constitution interdit la piece rapportee (NF-LANG-003) : un approfondissement
 * doit se coudre, pas se repeter. Ce script rend le doublon MESURABLE : il compare
 * chaque paire de notes par recouvrement de segments de 6 mots (shingles), apres
 * retrait du pied de sources et des mots vides courants, et signale les paires
 * au-dessus d'un seuil. Un recouvrement eleve n'est pas une faute en soi : c'est
 * une invitation a relire la paire, la seule chose qu'un script ne peut pas juger.
 *
 * Usage :
 *   node scripts/audit-blog-topic-overlap.mjs                 # rapport, seuil 0.06
 *   node scripts/audit-blog-topic-overlap.mjs --seuil 0.10    # seuil personnalise
 *   node scripts/audit-blog-topic-overlap.mjs --fail          # code 1 si depassement
 */

import fs from "node:fs";
import path from "node:path";

const DIR = path.join("content", "blog");
const args = process.argv.slice(2);
const FAIL = args.includes("--fail");
const seuilIndex = args.indexOf("--seuil");
const SEUIL = seuilIndex >= 0 ? Number(args[seuilIndex + 1]) : 0.06;
if (Number.isNaN(SEUIL)) {
  console.error("--seuil attend un nombre (exemple : --seuil 0.08)");
  process.exit(1);
}

/** Retire l'en-tete YAML, le pied de sources et les blocs de liens. */
function corpsUtile(texte) {
  let t = texte;
  if (t.startsWith("---")) {
    const fin = t.indexOf("\n---", 3);
    if (fin > 0) t = t.slice(fin + 4);
  }
  const sources = t.search(/\*\*(Sources|Sources \/ Sources|Sources et références)\*\*/u);
  if (sources > 0) t = t.slice(0, sources);
  return t
    .replace(/\[[^\]]*\]\([^)]*\)/gu, " ") // liens
    .replace(/[*_>#`|-]+/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();
}

/** Segments de 6 mots, pour comparer des formulations et non des mots isoles. */
function shingles(texte, taille = 6) {
  const mots = texte
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/gu, "")
    .replace(/[^a-z0-9 ]+/gu, " ")
    .split(/\s+/u)
    .filter(Boolean);
  const ensemble = new Set();
  for (let i = 0; i + taille <= mots.length; i += 1) {
    ensemble.add(mots.slice(i, i + taille).join(" "));
  }
  return ensemble;
}

function jaccard(a, b) {
  if (a.size === 0 || b.size === 0) return 0;
  let communs = 0;
  const [petit, grand] = a.size <= b.size ? [a, b] : [b, a];
  for (const s of petit) if (grand.has(s)) communs += 1;
  return communs / (a.size + b.size - communs);
}

const fichiers = fs
  .readdirSync(DIR)
  .filter((f) => f.endsWith(".md") && !f.endsWith(".en.md"))
  .filter((f) => f !== "welcome-to-nebula-forge.md")
  .sort();

const notes = fichiers.map((f) => ({
  slug: f.replace(/\.md$/u, ""),
  shingles: shingles(corpsUtile(fs.readFileSync(path.join(DIR, f), "utf8"))),
}));

const paires = [];
for (let i = 0; i < notes.length; i += 1) {
  for (let j = i + 1; j < notes.length; j += 1) {
    const score = jaccard(notes[i].shingles, notes[j].shingles);
    if (score >= SEUIL) paires.push({ a: notes[i].slug, b: notes[j].slug, score });
  }
}
paires.sort((x, y) => y.score - x.score);

console.log(`Recouvrement entre notes : ${notes.length} notes comparees, seuil ${SEUIL}.`);
console.log(`Paires au-dessus du seuil : ${paires.length}`);
for (const p of paires.slice(0, 30)) {
  console.log(`  ${(p.score * 100).toFixed(1)} %  ${p.a}  <->  ${p.b}`);
}
if (paires.length === 0) {
  console.log("  Aucune : chaque note a une matiere textuelle distincte.");
}
console.log(
  "\nRappel : un recouvrement eleve n'est pas une faute. Les notes d'un meme chantier" +
    "\npartagent volontairement leur vocabulaire (titre, registre, mesure, sanction)." +
    "\nCe qu'il faut verifier a la lecture : la note B apporte-t-elle un argument, un cas" +
    "\nou une source que la note A n'a pas ? Sinon, c'est une piece rapportee a coudre.",
);

if (FAIL && paires.length > 0) process.exit(1);

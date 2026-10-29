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
 *
 * EXCEPTIONS EXPLICITES (NF-REPEAT-001)
 * -------------------------------------
 * Une garde qui echoue doit pouvoir exister sans etre contournee : les paires
 * deja relues et acceptees sont declarees dans scripts/topic-overlap-allowlist.json,
 * avec leur raison. Le script ne les traite plus comme des depassements, MAIS il
 * ECHOUE si une entree de la liste ne correspond plus a aucune paire au-dessus du
 * seuil : une exception qui dort est une exception qui ment. Brancher ce script
 * dans `check:blog` (avec --fail) rend la regle mecanique au lieu de la confier a
 * la memoire.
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

// --- Exceptions declarees, et detection des exceptions obsoletes ---
const LISTE = path.join("scripts", "topic-overlap-allowlist.json");
let acceptees = [];
if (fs.existsSync(LISTE)) {
  const brute = JSON.parse(fs.readFileSync(LISTE, "utf8"));
  if (!Array.isArray(brute)) {
    console.error(`${LISTE} : attendu un tableau d'objets { a, b, raison }.`);
    process.exit(1);
  }
  acceptees = brute;
}
// Normalise une paire (l'ordre a < b est celui du balayage, on l'impose).
const cle = (x, y) => [x, y].sort().join(" <-> ");
const accepteesCles = new Set();
const problemesListe = [];
for (const e of acceptees) {
  if (!e || typeof e.a !== "string" || typeof e.b !== "string" || !e.raison) {
    problemesListe.push(`entree incomplete : ${JSON.stringify(e)} (a, b et raison sont requis)`);
    continue;
  }
  const k = cle(e.a, e.b);
  if (accepteesCles.has(k)) {
    problemesListe.push(`entree en double : ${k}`);
    continue;
  }
  accepteesCles.add(k);
  const trouve = paires.find((p) => cle(p.a, p.b) === k);
  if (!trouve) {
    problemesListe.push(
      `entree obsolete (aucune paire au-dessus du seuil ${SEUIL}) : ${k} - la retirer de ${LISTE}`,
    );
  }
}
const depassements = paires.filter((p) => !accepteesCles.has(cle(p.a, p.b)));
const pairesAcceptees = paires.filter((p) => accepteesCles.has(cle(p.a, p.b)));

console.log(`Recouvrement entre notes : ${notes.length} notes comparees, seuil ${SEUIL}.`);
console.log(`Paires au-dessus du seuil : ${paires.length}`);
for (const p of paires.slice(0, 30)) {
  const marque = accepteesCles.has(cle(p.a, p.b)) ? " [acceptee]" : "";
  console.log(`  ${(p.score * 100).toFixed(1)} %  ${p.a}  <->  ${p.b}${marque}`);
}
if (paires.length === 0) {
  console.log("  Aucune : chaque note a une matiere textuelle distincte.");
}
if (pairesAcceptees.length > 0) {
  console.log(
    `\nPaires acceptees (relues, declarees dans ${LISTE}) : ${pairesAcceptees.length}`,
  );
  for (const p of pairesAcceptees) {
    const e = acceptees.find((x) => cle(x.a, x.b) === cle(p.a, p.b));
    console.log(`  ${(p.score * 100).toFixed(1)} %  ${p.a}  <->  ${p.b} : ${e.raison}`);
  }
}
if (problemesListe.length > 0) {
  console.error("\nProblemes dans la liste d'exceptions :");
  for (const m of problemesListe) console.error(`  - ${m}`);
}
console.log(
  "\nRappel : un recouvrement eleve n'est pas une faute. Les notes d'un meme chantier" +
    "\npartagent volontairement leur vocabulaire (titre, registre, mesure, sanction)." +
    "\nCe qu'il faut verifier a la lecture : la note B apporte-t-elle un argument, un cas" +
    "\nou une source que la note A n'a pas ? Sinon, c'est une piece rapportee a coudre.",
);

if (problemesListe.length > 0) process.exit(1);
if (FAIL && depassements.length > 0) {
  console.error(
    `\n${depassements.length} paire(s) au-dessus du seuil sans exception declaree.` +
      "\nRelire la paire : soit les deux notes se cousent en une seule, soit leur" +
      `\ndegre de recouvrement est justifie et s'ajoute a ${LISTE}.`,
  );
  process.exit(1);
}

#!/usr/bin/env node
// audit-blog-voice.mjs - recenser les tics de langage et les formules d'emphase.
//
// POURQUOI CE GARDE EXISTE (2026-11-29)
// `audit-blog-and-chains.mjs` mesure une seule figure : « et + sujet ». Les autres
// tics d'ecriture (emphase vide, metaphore de paysage, formule de transition) ne
// se voyaient nulle part, donc ils revenaient a chaque note. Ce script les compte,
// garde le contexte et n'applique AUCUNE correction : une reecriture automatique
// changerait le sens. La correction se fait a la lecture, avec la liste sous les yeux.
//
// Usage :
//   node scripts/audit-blog-voice.mjs              # resume par motif
//   node scripts/audit-blog-voice.mjs --list 12    # top 12 notes
//   node scripts/audit-blog-voice.mjs --json       # occurrences et contextes
//   node scripts/audit-blog-voice.mjs --write      # ecrit docs/technical/blog-voice-audit.json
//   node scripts/audit-blog-voice.mjs --self-test
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();
const DIR = path.join(ROOT, "content", "blog");

/** Un motif = un tic, un conseil et une expression reguliere. */
export const PATTERNS = [
  { id: "a-la-fois", re: /à la fois/giu, hint: "souvent remplaçable par « ensemble », ou supprimable" },
  { id: "veritable", re: /\b(véritable|véritables)\b/giu, hint: "adjectif d'emphase : supprimer ou nommer le fait" },
  { id: "ecosysteme", re: /(écosystème|écosystèmes)/giu, hint: "métaphore hors biologie : « milieu », « réseau », « ensemble »" },
  { id: "paysage", re: /\bpaysage(s)?\b/giu, hint: "métaphore hors géographie : « situation », « contexte »" },
  { id: "non-seulement", re: /\bnon seulement\b/giu, hint: "figure usée : couper en deux phrases" },
  { id: "incontournable", re: /\bincontournable(s)?\b/giu, hint: "emphase : « central », « principal »" },
  { id: "a-l-ere-de", re: /à l'ère (de|du|des|d')/giu, hint: "« depuis », ou nommer la date" },
  { id: "il-faut-noter", re: /\bil faut (noter|souligner|préciser|rappeler)\b/giu, hint: "supprimer, ou dire la chose directement" },
  { id: "dans-un-monde-ou", re: /dans un monde où/giu, hint: "« quand », ou nommer le cas" },
  { id: "plongeons", re: /\b(plongeons|plonger dans|plongée dans)\b/giu, hint: "« voyons », « examinons », ou supprimer" },
  { id: "pierre-angulaire", re: /\bpierre angulaire\b/giu, hint: "métaphore : « base », « fondement »" },
  { id: "cle-de-voute", re: /\bclé de voûte\b/giu, hint: "métaphore : « centre », « ce qui tient »" },
  { id: "en-somme", re: /\ben somme\b/giu, hint: "« donc », ou supprimer" },
  { id: "levier", re: /\blevier(s)?\b/giu, hint: "hors finance : « moyen », « appui », « prise »" },
  { id: "au-coeur-de", re: /\bau cœur de\b/giu, hint: "« dans », « au centre de »" },
  { id: "en-termes-de", re: /\ben termes de\b/giu, hint: "calque : « pour », « en »" },
  { id: "force-est-de-constater", re: /\bforce est de constater\b/giu, hint: "supprimer" },
  { id: "il-est-vrai-que", re: /\bil est vrai que\b/giu, hint: "« certes », ou supprimer" },
  { id: "antithese", re: /\bce n'est pas [^.!?]{3,60}, c'est\b/giu, hint: "antithèse : une phrase, un fait" },
  { id: "voici-pourquoi", re: /\bvoici pourquoi\b/giu, hint: "supprimer, ou nommer la raison" },
  { id: "examinons", re: /\b(examinons|regardons|voyons)\b/giu, hint: "transition : supprimer" },
  { id: "crucial", re: /\b(crucial|cruciale|cruciaux|cruciales)\b/giu, hint: "emphase : dire l'effet mesuré" },
  { id: "essentiel", re: /\b(essentiel|essentielle|essentiels|essentielles)\b/giu, hint: "emphase : dire pourquoi" },
  { id: "profondement", re: /\b(profondément|radicalement|fondamentalement)\b/giu, hint: "adverbe d'emphase : supprimer" },
  { id: "fascinant", re: /\b(fascinant|fascinante|captivant|captivante)\b/giu, hint: "dire ce qui retient, pas l'émotion" },
];

/** Le fichier EN ne porte pas les mêmes motifs : on garde les deux, sans les mélanger. */
function files() {
  return readdirSync(DIR)
    .filter((name) => name.endsWith(".md"))
    .sort()
    .map((name) => ({ name, text: readFileSync(path.join(DIR, name), "utf8") }));
}

function context(text, index, length) {
  const start = Math.max(0, index - 70);
  const end = Math.min(text.length, index + length + 70);
  return `${start > 0 ? "…" : ""}${text.slice(start, end).replace(/\s+/gu, " ").trim()}${end < text.length ? "…" : ""}`;
}

export function scan(text) {
  const found = [];
  for (const pattern of PATTERNS) {
    pattern.re.lastIndex = 0;
    let match;
    while ((match = pattern.re.exec(text)) !== null) {
      found.push({ id: pattern.id, quote: match[0], context: context(text, match.index, match[0].length) });
    }
  }
  return found;
}

function summarize(items) {
  const byPattern = new Map(PATTERNS.map((p) => [p.id, { files: 0, hits: 0, samples: [] }]));
  for (const file of items) {
    const perFile = new Map();
    for (const hit of file.hits) {
      const row = byPattern.get(hit.id);
      row.hits += 1;
      perFile.set(hit.id, (perFile.get(hit.id) ?? 0) + 1);
      if (row.samples.length < 3) row.samples.push({ file: file.name, context: hit.context });
    }
    for (const id of perFile.keys()) byPattern.get(id).files += 1;
  }
  return byPattern;
}

const DEMONSTRATIVE = /^(?:Le|La|Les|Ce|Cette|Ces|Cet|Cela|C'|L'|That|This|These|Those|It|They|Such)\b/iu;
const MINOR = new Set(
  "le la les un une des de du au aux et ou mais donc car que qui quoi dont ou si ce cette ces cet son sa ses leur leurs il elle ils elles on nous vous je tu mon ma mes ton ta tes notre votre nos vos est sont etait etaient a ont avait avaient fait font peut peuvent doit doivent dans pour par sur avec sans sous entre vers chez tres plus moins aussi comme tout tous toute toutes autre autres meme memes bien peu beaucoup the a an of to in on at for with without from by and or but so that this these those it they he she we you i his her their its our your is are was were has have had does do can must not as than then there here".split(
    " "
  )
);

/** Les mots porteurs : au moins cinq lettres, hors mots grammaticaux. */
function contentWords(text) {
  return new Set(
    (text.match(/[A-Za-zÀ-ÖØ-öø-ÿ]{5,}/gu) ?? []).map((word) => word.toLowerCase()).filter((word) => !MINOR.has(word))
  );
}

/**
 * Les micro-conclusions (NF-LANG-018) : une phrase de huit mots ou moins qui commence par un
 * demonstratif et reprend un mot porteur de la phrase precedente. Le script ne corrige rien :
 * il donne la paire a lire, parce que le remede depend du sens (adjectif, relative, fusion).
 */
export function microPairs(text, {strict = false} = {}) {
  const clean = text.replace(/```[\s\S]*?```/gu, " ").replace(/^\s*\|.*\|\s*$/gmu, " ");
  const sentences = clean
    .split(/(?<=[.!?])\s+/u)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
  const pairs = [];
  for (let index = 1; index < sentences.length; index += 1) {
    const current = sentences[index];
    const previous = sentences[index - 1];
    if (current.split(/\s+/u).length > 8 || !DEMONSTRATIVE.test(current)) continue;
    // Une replique ou une puce n'est pas une micro-conclusion de narration.
    if (/[«»"]/u.test(current) || /^[-*]\s/u.test(current) || /[«»"]/u.test(previous)) continue;
    const before = contentWords(previous);
    const currentWords = contentWords(current);
    const common = [...currentWords].filter((word) => before.has(word));
    if (common.length === 0) continue;
    const fresh = [...currentWords].filter((word) => !before.has(word));
    // Mode strict : une phrase qui apporte un mot porteur nouveau n'est pas une
    // micro-conclusion, c'est une antithese, une definition ou un parallelisme.
    if (strict && fresh.length > 0) continue;
    pairs.push({ previous, current, common: common.slice(0, 4), fresh });
  }
  return pairs;
}

const isMain = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
const args = process.argv.slice(2);
const all = files().map((file) => ({ ...file, hits: scan(file.text) })).filter((file) => file.hits.length > 0);

if (args.includes("--self-test")) {
  const sample = "Ce n'est pas un détail, c'est un levier. Il faut noter que le paysage change à la fois vite et mal.";
  const hits = scan(sample).map((hit) => hit.id);
  const expected = ["a-la-fois", "paysage", "il-faut-noter", "levier", "antithese"];
  const missing = expected.filter((id) => !hits.includes(id));
  if (missing.length > 0) {
    console.error(`autotest : motifs manquants ${missing.join(", ")}`);
    process.exit(1);
  }
  console.log(`autotest : ${expected.length}/${expected.length} motifs trouvés`);
  process.exit(0);
}

if (args.includes("--micro")) {
  let total = 0;
  for (const file of files()) {
    const pairs = microPairs(file.text);
    if (pairs.length === 0) continue;
    total += pairs.length;
    console.log(`\n${file.name}`);
    for (const pair of pairs) {
      console.log(`  A: ${pair.previous.slice(0, 140)}`);
      console.log(`  B: ${pair.current.slice(0, 140)}  [${pair.common.join(", ")}]`);
    }
  }
  console.log(`\n${total} micro-conclusion(s) a lire.`);
  process.exit(0);
}

if (args.includes("--write")) {
  writeFileSync(path.join(ROOT, "docs", "technical", "blog-voice-audit.json"), `${JSON.stringify(all, null, 2)}\n`, "utf8");
  console.log(`Audit écrit : ${all.length} note(s), ${all.reduce((n, f) => n + f.hits.length, 0)} occurrence(s).`);
  process.exit(0);
}

if (args.includes("--json")) {
  console.log(JSON.stringify(all, null, 2));
  process.exit(0);
}

const summary = summarize(all);
const rows = [...summary.entries()].sort((a, b) => b[1].hits - a[1].hits);
console.log(`Notes touchées : ${all.length} / ${files().length}`);
console.log("Motif                 notes  occurrences");
for (const [id, row] of rows) {
  if (row.hits === 0) continue;
  console.log(`${id.padEnd(22)}${String(row.files).padStart(5)}${String(row.hits).padStart(12)}`);
}
if (args.includes("--list")) {
  const limit = Number(args[args.indexOf("--list") + 1]) || 10;
  console.log(`\nNotes les plus touchées :`);
  for (const file of [...all].sort((a, b) => b.hits.length - a.hits.length).slice(0, limit)) {
    const ids = [...new Set(file.hits.map((hit) => hit.id))].join(", ");
    console.log(` ${String(file.hits.length).padStart(3)}  ${file.name}  (${ids})`);
  }
}
}

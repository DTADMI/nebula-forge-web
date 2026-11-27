#!/usr/bin/env node
/**
 * Apparie les sources savantes sans lien avec un DOI verifie par Crossref, et les lie.
 *
 * POURQUOI CE SCRIPT EXISTE (2026-11-13)
 * Le poste « couverture des liens de sources » plafonnait a environ deux entrées par
 * passe, faites a la main. Or 301 entrées du corpus sont des articles savants sans
 * lien. Deviner une adresse est interdit par la constitution (il faut la page
 * ouverte), mais un DOI n'a pas besoin d'etre devine : il se VERIFIE. Crossref expose
 * une recherche bibliographique ; le script n'accepte un DOI que si le titre retourne
 * correspond au titre cite avec une similarite >= 0,95 et une année compatible.
 *
 * Resultat de la première execution (2026-11-13) : 40 DOI appliqués dans 37 notes,
 * couverture passee de 71,6 % a 73,0 %, sans une seule adresse inventee.
 *
 * CE QU'IL REFUSE, ET POURQUOI
 * - Une correspondance approximative : un DOI faux est pire qu'une entrée sans lien,
 *   parce qu'il fait croire a une verification.
 * - Un DOI dont le TYPE ne correspond pas a la citation : une entrée qui cite un LIVRE
 *   (titre en italique, sans guillemets) ne peut pas recevoir le DOI d'un article de
 *   revue. Defaut trouve en verifiant a la main : « Zuboff, *L'Age du capitalisme de
 *   surveillance* (2019) » avait recu le DOI d'un article de *Philosophie magazine*
 *   portant le meme titre - le lecteur aurait cru que le DOI menait au livre.
 * - Un préfixe d'éditeur inconnu : il peut désigner un dépôt, une thèse ou un jeu de
 *   données, et le lecteur croirait a un article évalué par les pairs.
 * - Ecrire une adresse pour une entrée dont le titre n'apparait pas dans le fichier :
 *   le script cherche l'entrée par son titre normalisé, et n'écrit que si elle existe.
 *
 * DEUX PIEGES RENCONTRES EN L'ECRIVANT (et corriges ici, pas ailleurs)
 * 1. Sans pause entre les requêtes, Crossref répond 429 ; le script lisait « aucun
 *    résultat » et concluait « pas de correspondance » : 4 appariements sur 301 au lieu
 *    de 42. Un rate limit ressemblait a une absence de source.
 * 2. Le corpus met le titre de l'ARTICLE entre guillemets et la REVUE en italique.
 *    Prendre le premier italique ramenait « Journal of Experimental Social Psychology »
 *    comme titre, donc un appariement impossible.
 *
 * usage:
 *   node scripts/match-source-dois.mjs --self-test                 (verifie la decision, sans reseau)
 *   node scripts/match-source-dois.mjs --limit 40            (rapport seul)
 *   node scripts/match-source-dois.mjs --limit 40 --apply    (ecrit dans les notes)
 *   node scripts/match-source-dois.mjs --limit 40 --json /tmp/rapport.json
 */
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

import { parseSourceEntries } from "./lib/source-entries.mjs";

const BLOG = join(process.cwd(), "content/blog");

/** Préfixes d'éditeurs académiques reconnus. Un préfixe absent est refusé. */
const KNOWN_PREFIXES = [
  "10.1016", "10.1037", "10.1177", "10.1080", "10.1111", "10.1002", "10.1126", "10.1073",
  "10.1093", "10.1038", "10.1145", "10.2307", "10.1515", "10.1017", "10.1007", "10.1146",
  "10.3389", "10.4324", "10.1109", "10.1504", "10.1609", "10.26522", "10.1163", "10.3917",
  "10.18357", "10.31234", "10.26613", "10.23943", "10.1353", "10.1086",
];

const args = process.argv.slice(2);
function flag(name, fallback) {
  const index = args.indexOf(name);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
}
const LIMIT = Number(flag("--limit", 40));
const MIN = Number(flag("--min", 0.95));
const APPLY = args.includes("--apply");
const JSON_OUT = args.includes("--json") ? flag("--json", null) : null;


/**
 * Decision d'acceptation, isolee pour etre testable sans reseau.
 * C'est la seule partie du script qui peut faire entrer une adresse fausse dans le
 * corpus : elle doit donc avoir son autotest, et pas seulement une relecture.
 */
export function decide({ score, yearOk, prefixOk, typeOk, hasMatch }, min = 0.95) {
  if (!hasMatch) return { accepted: false, reason: "aucun résultat" };
  if (score < min) return { accepted: false, reason: "titre différent" };
  if (!yearOk) return { accepted: false, reason: "année incompatible" };
  if (!prefixOk) return { accepted: false, reason: "préfixe inconnu" };
  if (!typeOk) return { accepted: false, reason: "type incompatible" };
  return { accepted: true, reason: "" };
}

const STOP = new Set(["the", "and", "of", "in", "on", "for", "a", "an", "to", "de", "la", "le", "les", "des", "du", "et", "en", "un", "une", "sur", "dans"]);

function normalise(text) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/gu, "").toLowerCase().replace(/[^a-z0-9 ]/gu, " ").replace(/\s+/gu, " ").trim();
}

function tokens(text) {
  return new Set(normalise(text).split(" ").filter((word) => word.length > 1 && !STOP.has(word)));
}

function similarity(a, b) {
  const setA = tokens(a);
  const setB = tokens(b);
  if (setA.size === 0 || setB.size === 0) return 0;
  let common = 0;
  for (const word of setA) if (setB.has(word)) common += 1;
  return common / (setA.size + setB.size - common);
}

/** Priorite aux guillemets (titre d'article), puis a l'italique le plus long. */
function citedTitle(entry) {
  const quoted = entry.match(/[«"“]([^»"”]{8,240})[»"”]/u);
  if (quoted) return quoted[1];
  const italics = [...entry.matchAll(/\*([^*]{8,240})\*/gu)].map((match) => match[1]);
  return italics.length > 0 ? italics.sort((a, b) => b.length - a.length)[0] : null;
}

function entryYear(entry) {
  const match = entry.match(/\b(19|20)\d{2}\b/u);
  return match ? Number(match[0]) : null;
}

function prefixOf(doi) {
  const match = doi.match(/^(10\.\d+)/u);
  return match ? match[1] : null;
}

async function crossref(title, year) {
  const url = `https://api.crossref.org/works?rows=3&select=DOI,title,author,issued,container-title,type&mailto=contact@nebulaforge.ca&query.bibliographic=${encodeURIComponent(title)}`;
  await new Promise((resolve) => setTimeout(resolve, 220));
  let response = await fetch(url, { headers: { "User-Agent": "NebulaForge-source-check/1.0 (mailto:contact@nebulaforge.ca)" } });
  if (response.status === 429 || response.status >= 500) {
    await new Promise((resolve) => setTimeout(resolve, 5000));
    response = await fetch(url, { headers: { "User-Agent": "NebulaForge-source-check/1.0 (mailto:contact@nebulaforge.ca)" } });
  }
  if (!response.ok) return [];
  const data = await response.json();
  return (data.message?.items ?? []).map((item) => ({
    doi: item.DOI,
    title: item.title?.[0] ?? "",
    year: item.issued?.["date-parts"]?.[0]?.[0] ?? null,
    container: item["container-title"]?.[0] ?? "",
    type: item.type ?? "",
  }));
}

function candidateEntries() {
  const seen = new Set();
  const candidates = [];
  for (const file of readdirSync(BLOG).filter((name) => name.endsWith(".md") && !name.endsWith(".en.md"))) {
    const text = readFileSync(join(BLOG, file), "utf8");
    const marker = text.lastIndexOf("**Sources**");
    if (marker < 0) continue;
    for (const entry of parseSourceEntries(text.slice(marker + "**Sources**".length))) {
      if (entry.includes("](")) continue;
      const title = citedTitle(entry);
      if (!title || !/\b(19|20)\d{2}\b/u.test(entry)) continue;
      const key = normalise(title).slice(0, 60);
      if (seen.has(key)) continue;
      seen.add(key);
      candidates.push({ file, entry, title, year: entryYear(entry) });
    }
  }
  return candidates;
}

function applyToNotes(results) {
  let applied = 0;
  const touched = new Map();
  for (const result of results) {
    const base = result.file.replace(/\.md$/u, "");
    for (const suffix of [".md", ".en.md"]) {
      const path = join(BLOG, base + suffix);
      if (!existsSync(path)) continue;
      const text = readFileSync(path, "utf8");
      const marker = text.lastIndexOf("**Sources**");
      if (marker < 0) continue;
      const head = text.slice(0, marker + "**Sources**".length);
      const footer = text.slice(marker + "**Sources**".length);
      const target = parseSourceEntries(footer).find((candidate) => normalise(candidate).includes(normalise(result.title).slice(0, 40)));
      // Un DOI déjà ecrit en clair (« … , DOI 10.xxxx/yyy ») compte comme un lien :
      // l'ignorer produisait un doublon, et parfois celui d'un AUTRE article ajoute a
      // une entrée qui citait déjà le sien. Un doublon faux est pire qu'une absence.
      if (!target || target.includes("doi.org") || /10\.\d{4,9}\/\S/u.test(target)) continue;
      const link = ` ([DOI ${result.match.doi}](https://doi.org/${result.match.doi}))`;
      const rebuilt = footer.replace(target, target + link);
      if (rebuilt === footer) continue;
      writeFileSync(path, head + rebuilt, "utf8");
      applied += 1;
      touched.set(path, (touched.get(path) ?? 0) + 1);
    }
  }
  return { applied, touched };
}


function selfTest() {
  const cases = [
    ["titre identique, article, préfixe connu", { score: 1, yearOk: true, prefixOk: true, typeOk: true, hasMatch: true }, true],
    ["livre cite, article retourne", { score: 1, yearOk: true, prefixOk: true, typeOk: false, hasMatch: true }, false],
    ["année décalée de 6 ans", { score: 1, yearOk: false, prefixOk: true, typeOk: true, hasMatch: true }, false],
    ["préfixe de depot inconnu", { score: 1, yearOk: true, prefixOk: false, typeOk: true, hasMatch: true }, false],
    ["titre trop différent", { score: 0.8, yearOk: true, prefixOk: true, typeOk: true, hasMatch: true }, false],
    ["aucun résultat Crossref", { score: 0, yearOk: true, prefixOk: true, typeOk: true, hasMatch: false }, false],
  ];
  let failures = 0;
  for (const [name, input, expected] of cases) {
    const { accepted } = decide(input);
    const ok = accepted === expected;
    if (!ok) failures += 1;
    console.log(`${ok ? "ok  " : "FAIL"} ${name} : ${accepted ? "accepté" : "rejeté"}`);
  }
  if (failures > 0) {
    console.error(`autotest: ${failures} cas en echec`);
    process.exit(1);
  }
  console.log("autotest: tous les cas passent");
}

async function main() {
  if (args.includes("--self-test")) {
    selfTest();
    return;
  }
  const candidates = candidateEntries();
  console.log(`entrées savantes sans lien : ${candidates.length}`);

  const results = [];
  for (const candidate of candidates.slice(0, LIMIT)) {
    const hits = await crossref(candidate.title, candidate.year);
    let best = null;
    for (const hit of hits) {
      const score = similarity(candidate.title, hit.title);
      if (!best || score > best.score) best = { ...hit, score };
    }
    const yearOk = candidate.year === null || best?.year == null || Math.abs(best.year - candidate.year) <= 1;
    const prefixOk = best ? KNOWN_PREFIXES.includes(prefixOf(best.doi)) : false;
    // Une entrée entre guillemets cite un article ; sans guillemets, un livre.
    const entryIsArticle = /[«"“]/u.test(candidate.entry);
    const matchIsArticle = best ? ["journal-article", "proceedings-article", "posted-content"].includes(best.type) : false;
    const typeOk = best ? entryIsArticle === matchIsArticle : false;
    const { accepted, reason } = decide({ score: best?.score ?? 0, yearOk, prefixOk, typeOk, hasMatch: Boolean(best) });
    results.push({ file: candidate.file, title: candidate.title, year: candidate.year, match: best, accepted, reason });
    console.log(`${accepted ? "OK  " : "--  "} ${(best?.score ?? 0).toFixed(2)} ${accepted ? best.doi : `(${reason})`} | ${candidate.title.slice(0, 58)}`);
  }

  const usable = results.filter((result) => result.accepted);
  console.log(`\n${usable.length}/${results.length} appariements acceptés au seuil ${MIN}`);

  if (APPLY && usable.length > 0) {
    const { applied, touched } = applyToNotes(usable);
    console.log(`${applied} entrée(s) liée(s) dans ${touched.size} fichier(s)`);
    for (const [file, count] of touched) console.log(`  ${count}x ${file.split("/").pop()}`);
    console.log("vérifier ensuite : node scripts/build-blog-data.mjs && node scripts/check-blog-content.mjs && node scripts/audit-blog-source-links.mjs");
  }
  if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify(results, null, 2));
}

main();

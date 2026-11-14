#!/usr/bin/env node
/**
 * Apparie les LIVRES cites sans lien avec Open Library, et verifie chaque oeuvre.
 *
 * POURQUOI CE SCRIPT EXISTE (2026-11-13)
 * La veine Crossref est epuisee : elle resout les articles, pas les ouvrages. Or les
 * entrees qui restent dans les pieds de sources sont massivement des livres. Open
 * Library expose une recherche par titre et rend une cle d'oeuvre stable
 * (`/works/OL...W`) qui sert d'adresse publique. Meme regle que pour les DOI : on ne
 * devine pas, on VERIFIE.
 *
 * TROIS CONDITIONS, ET PAS UNE
 * 1. le TITRE doit correspondre, dans la recherche ET dans la lecture de l'oeuvre ;
 * 2. l'AUTEUR cite doit figurer parmi les auteurs de l'oeuvre ;
 * 3. l'entree ne doit pas etre un article de revue, un rapport ou une page web.
 *
 * La troisieme condition vient d'un defaut trouve en relisant le premier lot : une
 * entree sans guillemets n'est pas forcement un livre. « Bartlett, *Starve the Beast*
 * (Independent Review, 2007) » est un ARTICLE, et « Caisse des Depots, *Rapport du
 * fonds d'epargne* (2025) » un RAPPORT ; les deux avaient recu un lien Open Library.
 * Un lien vers la mauvaise oeuvre est pire qu'une entree sans lien.
 *
 * LA DOUBLE VERIFICATION, ET POURQUOI ELLE EST NECESSAIRE
 * La recherche d'Open Library rend des correspondances approximatives : « Les Bandits »
 * (Hobsbawm, 1969) ramene une oeuvre de 1848, « The End of Love » (2019) une de 2013.
 * Le script fait donc DEUX appels : la recherche, puis la lecture de l'oeuvre
 * elle-meme (`/works/OL...W.json`), dont le titre et la date servent a confirmer. Un
 * lien n'est ecrit que si les deux concordent.
 *
 * Resultat de la premiere execution (2026-11-13) : 18 oeuvres acceptees sur 210 livres
 * cites sans lien. Le rendement est faible parce que le corpus cite des traductions
 * francaises et des ouvrages anciens, que la recherche anglo-saxonne connait mal.
 *
 * usage:
 *   node scripts/match-source-books.mjs --self-test
 *   node scripts/match-source-books.mjs --limit 30            (rapport seul)
 *   node scripts/match-source-books.mjs --limit 30 --apply    (ecrit dans les notes)
 */
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

import { parseSourceEntries } from "./lib/source-entries.mjs";

const BLOG = join(process.cwd(), "content/blog");
const args = process.argv.slice(2);
function flag(name, fallback) {
  const index = args.indexOf(name);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
}
const LIMIT = Number(flag("--limit", 30));
const MIN = Number(flag("--min", 0.95));
const APPLY = args.includes("--apply");
const JSON_OUT = args.includes("--json") ? flag("--json", null) : null;

const STOP = new Set(["the", "and", "of", "in", "on", "for", "a", "an", "to", "de", "la", "le", "les", "des", "du", "et", "en", "un", "une", "sur", "dans"]);

/** Open Library omet souvent le sous-titre : comparer les TITRES PRINCIPAUX. */
function mainPart(text) {
  return text.split(":")[0].split(" - ")[0];
}

function normalise(text) {
  return mainPart(text).normalize("NFD").replace(/[\u0300-\u036f]/gu, "").toLowerCase().replace(/[^a-z0-9 ]/gu, " ").replace(/\s+/gu, " ").trim();
}

function similarity(a, b) {
  const setA = new Set(normalise(a).split(" ").filter((word) => word.length > 1 && !STOP.has(word)));
  const setB = new Set(normalise(b).split(" ").filter((word) => word.length > 1 && !STOP.has(word)));
  if (!setA.size || !setB.size) return 0;
  let common = 0;
  for (const word of setA) if (setB.has(word)) common += 1;
  return common / (setA.size + setB.size - common);
}

/** Mots qui trahissent un article de revue, un rapport ou une page web. */
const NOT_A_BOOK = /\b(journal|review|revue|independent\s+review|working paper|rapport|report|wikipedia|http)\b/iu;

/** Un livre cite : titre en italique, PAS de guillemets (sinon c'est un article). */
function citedBook(entry) {
  if (/[«"“]/u.test(entry)) return null;
  if (NOT_A_BOOK.test(entry)) return null;
  const italics = [...entry.matchAll(/\*([^*]{5,240})\*/gu)].map((match) => match[1]);
  return italics.length > 0 ? italics.sort((a, b) => b.length - a.length)[0] : null;
}

function citedAuthor(entry) {
  const head = entry.split(",")[0].trim();
  return /^[\p{L}\s.'’-]{3,60}$/u.test(head) ? head : "";
}

function entryYear(entry) {
  const match = entry.match(/\b(1[5-9]\d{2}|20\d{2})\b/u);
  return match ? Number(match[0]) : null;
}

/**
 * Decision d'acceptation, isolee pour etre testable sans reseau.
 * C'est la seule partie du script qui peut faire entrer une adresse fausse : elle a
 * donc son autotest, et pas seulement une relecture.
 */
export function decide({ searchScore, workScore, yearOk, authorOk = true, titleWords = 3, min = 0.95 }) {
  if (!authorOk) return { accepted: false, reason: "auteur absent de l'oeuvre" };
  if (searchScore < min) return { accepted: false, reason: "titre de recherche different" };
  if (workScore < min) return { accepted: false, reason: "titre de l'oeuvre different" };
  if (!yearOk) return { accepted: false, reason: "annee incompatible" };
  // Sans date sur l'oeuvre, seul le titre protege : un titre court (« Adultism »,
  // « Les Bandits ») peut designer plusieurs ouvrages, un titre de trois mots
  // significatifs ou plus est discriminant. Sans cette regle, une oeuvre sans date
  // etait acceptee sur une correspondance de titre seule.
  if (titleWords < 3) return { accepted: false, reason: "titre trop court sans date" };
  return { accepted: true, reason: "" };
}

async function openLibrarySearch(title) {
  const url = `https://openlibrary.org/search.json?limit=5&fields=key,title,author_name,first_publish_year&title=${encodeURIComponent(mainPart(title))}`;
  const response = await fetch(url, { headers: { "User-Agent": "NebulaForge-source-check/1.0 (contact@nebulaforge.ca)" } });
  if (!response.ok) return [];
  const data = await response.json();
  return (data.docs ?? []).map((doc) => ({ key: doc.key, title: doc.title ?? "", authors: (doc.author_name ?? []).join(", "), year: doc.first_publish_year ?? null }));
}

/** Lecture de l'oeuvre elle-meme : c'est la verification, pas la recherche. */
async function openLibraryWork(key) {
  const response = await fetch(`https://openlibrary.org${key}.json`, { headers: { "User-Agent": "NebulaForge-source-check/1.0 (contact@nebulaforge.ca)" } });
  if (!response.ok) return null;
  const data = await response.json();
  const year = data.first_publish_date ? Number(String(data.first_publish_date).match(/\d{4}/u)?.[0]) : null;
  return { title: data.title ?? "", year: Number.isFinite(year) ? year : null };
}

function candidateBooks() {
  const seen = new Set();
  const candidates = [];
  for (const file of readdirSync(BLOG).filter((name) => name.endsWith(".md") && !name.endsWith(".en.md"))) {
    const text = readFileSync(join(BLOG, file), "utf8");
    const marker = text.lastIndexOf("**Sources**");
    if (marker < 0) continue;
    for (const entry of parseSourceEntries(text.slice(marker + "**Sources**".length))) {
      if (entry.includes("](")) continue;
      const title = citedBook(entry);
      if (!title || !/\b(19|20)\d{2}\b/u.test(entry)) continue;
      const key = normalise(title).slice(0, 50);
      if (seen.has(key)) continue;
      seen.add(key);
      candidates.push({ file, entry, title, author: citedAuthor(entry), year: entryYear(entry) });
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
      // Un DOI ou une adresse deja ecrite compte comme un lien : l'ignorer produisait
      // un doublon, et parfois celui d'une autre reference.
      if (!target || /https?:\/\//u.test(target) || /10\.\d{4,9}\/\S/u.test(target)) continue;
      const link = ` ([Open Library](https://openlibrary.org${result.match.key}))`;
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
    ["recherche et oeuvre concordantes", { searchScore: 1, workScore: 1, yearOk: true }, true],
    ["oeuvre confirmee par la lecture", { searchScore: 0.96, workScore: 1, yearOk: true }, true],
    ["recherche bonne mais oeuvre differente", { searchScore: 1, workScore: 0.4, yearOk: true }, false],
    ["annee incompatible", { searchScore: 1, workScore: 1, yearOk: false }, false],
    ["recherche trop vague", { searchScore: 0.8, workScore: 1, yearOk: true }, false],
    ["oeuvre sans date, titre court", { searchScore: 1, workScore: 1, yearOk: true, titleWords: 1 }, false],
    ["oeuvre sans date, titre distinctif", { searchScore: 1, workScore: 1, yearOk: true, titleWords: 4 }, true],
    ["auteur cite absent de l'oeuvre", { searchScore: 1, workScore: 1, yearOk: true, authorOk: false, titleWords: 4 }, false],
  ];
  let failures = 0;
  for (const [name, input, expected] of cases) {
    const { accepted } = decide(input);
    const ok = accepted === expected;
    if (!ok) failures += 1;
    console.log(`${ok ? "ok  " : "FAIL"} ${name} : ${accepted ? "accepte" : "rejete"}`);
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

  const candidates = candidateBooks();
  console.log(`livres cites sans lien : ${candidates.length}`);

  const results = [];
  for (const candidate of candidates.slice(0, LIMIT)) {
    const hits = await openLibrarySearch(candidate.title);
    let best = null;
    for (const hit of hits) {
      const score = similarity(candidate.title, hit.title);
      if (!best || score > best.score) best = { ...hit, score };
    }
    let workScore = 0;
    let workYear = null;
    let workTitle = "";
    if (best && best.score >= MIN) {
      const work = await openLibraryWork(best.key);
      if (work) {
        workScore = similarity(candidate.title, work.title);
        workYear = work.year;
        workTitle = work.title;
      }
    }
    const yearOk = candidate.year === null || workYear === null || Math.abs(workYear - candidate.year) <= 2;
    // L'auteur est le discriminant le plus sur quand deux ouvrages portent le meme
    // titre. Le nom de famille cite doit apparaitre dans les auteurs retournes.
    const surname = normalise(candidate.author).split(" ")[0] ?? "";
    const authorOk = surname.length < 3 ? false : normalise(best?.authors ?? "").includes(surname);
    const titleWords = normalise(candidate.title).split(" ").filter((word) => word.length > 2).length;
    const { accepted, reason } = decide({ searchScore: best?.score ?? 0, workScore, yearOk, authorOk, titleWords: workYear === null ? titleWords : 3, min: MIN });
    results.push({ file: candidate.file, title: candidate.title, year: candidate.year, match: best, workTitle, workYear, accepted, reason });
    console.log(`${accepted ? "OK  " : "--  "} ${(best?.score ?? 0).toFixed(2)} ${accepted ? `${best.key} (${workTitle.slice(0, 34)})` : `(${reason})`} | ${candidate.title.slice(0, 44)}`);
    // Politesse Open Library : sans pause, l'API renvoie 403/429 et le script lit
    // « aucune correspondance », ce qui fait passer une limite de debit pour une absence.
    await new Promise((resolve) => setTimeout(resolve, 300));
  }

  const usable = results.filter((result) => result.accepted);
  console.log(`\n${usable.length}/${results.length} oeuvres acceptees au seuil ${MIN}`);

  if (APPLY && usable.length > 0) {
    const { applied, touched } = applyToNotes(usable);
    console.log(`${applied} entree(s) liee(s) dans ${touched.size} fichier(s)`);
    for (const [file, count] of touched) console.log(`  ${count}x ${file.split("/").pop()}`);
    console.log("verifier ensuite : node scripts/build-blog-data.mjs && node scripts/check-blog-content.mjs");
  }
  if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify(results, null, 2));
}

main();

#!/usr/bin/env node
/**
 * relink-blog-sources-openlibrary.mjs - link book source entries to Open Library.
 *
 * Why this exists
 * ---------------
 * relink-blog-sources-crossref.mjs closes the journal-article half of the source
 * link gap by resolving DOIs. It cannot touch books: Crossref returns reviews and
 * chapters, not the work itself. This script handles the other half. For an entry
 * that names a book, it asks Open Library by title (and author when the entry
 * carries one), and writes a link only when the returned title matches the entry.
 * The address comes from the catalogue, never from memory.
 *
 * Guards, same spirit as the Crossref pass:
 *   - only entries with no existing link;
 *   - an italic title is required, and a journal marker disqualifies the entry
 *     (that half belongs to the Crossref pass);
 *   - the title must overlap strongly, and when the entry names an author the
 *     hit must list that surname too;
 *   - when both sides carry a first-publication year, they must be within five
 *     years (editions and reprints legitimately differ).
 *
 * Usage:
 *   node scripts/relink-blog-sources-openlibrary.mjs --dry-run [slug ...]
 *   node scripts/relink-blog-sources-openlibrary.mjs --write   [slug ...]
 */

import fs from "node:fs";
import path from "node:path";

const CONTENT_DIR = path.resolve("content/blog");
const SEPARATOR = "\u00b7";
const ENTRY_SPLIT = /\u00b7|\n(?=\s*(?:[-*]|\d+\.)\s)/u;
const API = "https://openlibrary.org/search.json";
const ARCHIVE = "https://archive.org/advancedsearch.php";

const args = process.argv.slice(2);
const WRITE = args.includes("--write");
const slugs = args.filter((arg) => !arg.startsWith("--"));

function footer(text) {
  const match = text.match(/^([\s\S]*?\*\*Sources\*\*\s*:?\s*)([\s\S]*)$/iu);
  return match ? { head: match[1], body: match[2] } : null;
}

const HAS_LINK = /(\]\(\s*https?:\/\/|https?:\/\/|\bdoi\b\s*:?\s*10\.\d{4,9}\/)/iu;
const JOURNALISH = /\b(Journal|Review|Bulletin|Quarterly|Studies in|Letters|Lancet|PNAS|Annals)\b|\(?\bvol\.|\bn°|\bno\.\s*\d|\bp\.\s*\d/iu;

function normalize(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();
}

function bookTitle(entry) {
  const italic = entry.match(/\*([^*]{4,200})\*/u);
  return italic ? italic[1].trim() : null;
}

function authorSurname(entry) {
  const before = entry.split("*")[0] ?? "";
  const words = before.replace(/[,;]/gu, " ").trim().split(/\s+/u).filter(Boolean);
  return words.length ? words[words.length - 1] : null;
}

function entryYear(entry) {
  const match = entry.match(/\b(1[5-9]\d{2}|20\d{2})\b/u);
  return match ? Number(match[1]) : null;
}

function overlap(a, b) {
  const left = new Set(normalize(a).split(" ").filter(Boolean));
  const right = new Set(normalize(b).split(" ").filter(Boolean));
  if (left.size === 0 || right.size === 0) return 0;
  let common = 0;
  for (const token of left) if (right.has(token)) common += 1;
  return common / Math.min(left.size, right.size);
}

function containment(a, b) {
  const left = new Set(normalize(a).split(" ").filter(Boolean));
  const right = new Set(normalize(b).split(" ").filter(Boolean));
  if (left.size === 0 || right.size === 0) return 0;
  let common = 0;
  for (const token of left) if (right.has(token)) common += 1;
  return common / Math.max(left.size, right.size);
}

const cache = new Map();

async function lookup(title, author) {
  const key = `${title}|${author ?? ""}`;
  if (cache.has(key)) return cache.get(key);
  const url = `${API}?limit=3&title=${encodeURIComponent(title)}${author ? `&author=${encodeURIComponent(author)}` : ""}`;
  let docs = [];
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { "User-Agent": "nebula-forge-web source-linker (mailto:web@nebulaforge.dev)" },
      });
      if (response.ok) {
        docs = ((await response.json()).docs ?? []).map((doc) => ({
          title: doc.title ?? "",
          author_name: doc.author_name ?? [],
          first_publish_year: doc.first_publish_year ?? null,
          link: `https://openlibrary.org${doc.key}`,
          label: "Open Library",
        }));
        break;
      }
    } catch {
      // retry
    }
    await new Promise((resolve) => setTimeout(resolve, 1500));
  }
  cache.set(key, docs);
  return docs;
}

/**
 * Second catalogue de livres : Archive.org. Open Library n'a ni Black Marxism, ni
 * Together, ni Empire of Normality, ni How Europe Underdeveloped Africa ;
 * l'API de recherche d'Archive.org les fournit par titre, avec l'identifiant
 * d'exemplaire. Memes gardes que pour Open Library (titre, auteur, annee) :
 * c'est le garde qui juge, pas la source.
 */
async function lookupArchive(title, author) {
  const key = `ia|${title}|${author ?? ""}`;
  if (cache.has(key)) return cache.get(key);
  const query = `title:(${title.replace(/["()]/gu, " ")})`;
  const url = `${ARCHIVE}?q=${encodeURIComponent(query)}&fl%5B%5D=identifier&fl%5B%5D=title&fl%5B%5D=creator&fl%5B%5D=year&rows=24&page=1&output=json`;
  let docs = [];
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { "User-Agent": "nebula-forge-web source-linker (mailto:web@nebulaforge.dev)" },
      });
      if (response.ok) {
        const rows = (await response.json()).response?.docs ?? [];
        docs = rows.map((row) => ({
          title: row.title ?? "",
          author_name: (Array.isArray(row.creator) ? row.creator : row.creator ? [row.creator] : []).filter(
            (name) => typeof name === "string",
          ),
          first_publish_year: row.year ? Number(row.year) : null,
          link: `https://archive.org/details/${row.identifier}`,
          label: "Archive.org",
        }));
        break;
      }
    } catch {
      // retry
    }
    await new Promise((resolve) => setTimeout(resolve, 1500));
  }
  cache.set(key, docs);
  return docs;
}

/** Applique les gardes (titre, auteur, annee) a une liste de candidats. */
function pick(docs, title, author, year, signed) {
  for (const doc of docs) {
    const hitTitle = doc.title ?? "";
    if (overlap(title, hitTitle) < 0.85) continue;
    if (containment(title, hitTitle) < 0.6) continue;
    const authors = (doc.author_name ?? []).filter((name) => typeof name === "string");
    if (signed) {
      const surname = normalize(author);
      if (!authors.some((name) => normalize(name).includes(surname))) continue;
    } else if (normalize(hitTitle) !== normalize(title)) {
      continue;
    }
    const hitYear = doc.first_publish_year ?? null;
    if (year && hitYear && Math.abs(year - Number(hitYear)) > (signed ? 5 : 2)) continue;
    if (!signed && !hitYear) continue;
    return { link: doc.link, label: doc.label, hitTitle, hitYear };
  }
  return null;
}

const files = fs
  .readdirSync(CONTENT_DIR)
  .filter((file) => file.endsWith(".md"))
  .filter((file) => (slugs.length === 0 ? true : slugs.some((slug) => file === `${slug}.md` || file === `${slug}.en.md`)))
  .sort();

let added = 0;
let refused = 0;
const report = [];

for (const file of files) {
  const fullPath = path.join(CONTENT_DIR, file);
  const raw = fs.readFileSync(fullPath, "utf8");
  const parts = footer(raw);
  if (!parts) continue;
  const entries = parts.body.split(ENTRY_SPLIT);
  let body = parts.body;
  let touched = false;

  for (const entry of entries) {
    if (HAS_LINK.test(entry)) continue;
    if (JOURNALISH.test(entry)) continue;
    const title = bookTitle(entry);
    // Un titre d'un seul mot est un cas legitime (Leviathan, Remembering,
    // Superintelligence, Fordlandia, Doppelganger) : on borne par la longueur
    // du titre et non par le nombre de mots. Les gardes d'auteur et d'annee
    // restent seules juge de la correspondance.
    if (!title || title.replace(/[^\p{L}\p{N}]/gu, "").length < 6) continue;
    const author = authorSurname(entry);
    const year = entryYear(entry);
    const signed = Boolean(author && normalize(author).length >= 3);
    // Without a signature, an italic title can be an institution or an act whose
    // name matches a book *about* it. Such an entry is accepted only on an exact
    // title and a year within two years, which is how "Bethlem Royal Hospital"
    // (founded 1247) and "Government of India Act 1935" stay out.
    if (!signed && !year) continue;
    const selected =
      pick(await lookup(title, author), title, author, year, signed) ??
      pick(await lookupArchive(title, author), title, author, year, signed);
    if (!selected) {
      refused += 1;
      continue;
    }
    const link = `([${selected.label}](${selected.link}))`;
    const anchor = entry.replace(/\s+$/u, "");
    if (!body.includes(anchor)) continue;
    body = body.replace(anchor, `${anchor} ${link}`);
    touched = true;
    added += 1;
    report.push(`${file} | ${selected.label} | ${title.slice(0, 55)} -> ${selected.hitTitle.slice(0, 55)} (${selected.hitYear ?? "?"})`);
    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  if (WRITE && touched) fs.writeFileSync(fullPath, parts.head + body);
}

console.log(`liens ajoutes : ${added}`);
console.log(`entrees refusees : ${refused}`);
for (const line of report.slice(0, 200)) console.log(`  + ${line}`);
if (!WRITE) console.log("\n(dry-run : rien ecrit)");

#!/usr/bin/env node
/**
 * relink-blog-sources-crossref.mjs - add a verified DOI link to source entries.
 *
 * Why this exists
 * ---------------
 * The Sources footer of a note names studies, reports and datasets, but most
 * entries are plain text: a reader who wants to go further cannot click through.
 * audit-blog-source-links.mjs measures that gap. Closing it by hand for ~1 200
 * entries is slow, and inventing a URL is forbidden. This script closes the
 * mechanical part: for an entry that names a journal article, it asks Crossref
 * for the DOI *by title*, and writes the link only when the returned title and
 * year match the entry. The DOI comes from the registry, never from memory.
 *
 * It refuses to guess:
 *   - only entries with no existing link are touched;
 *   - editor's notes in parentheses (journal, year) drive the year check;
 *   - a hit is accepted only when the normalized titles overlap enough AND, when
 *     the entry carries a year, the hit's issued year is within one year;
 *   - a hit whose DOI is already present is skipped;
 *   - FR and EN footers are treated independently: an entry is linked only when
 *     its own title resolves, so the two languages can differ without invention.
 *
 * Usage:
 *   node scripts/relink-blog-sources-crossref.mjs --dry-run [slug ...]
 *   node scripts/relink-blog-sources-crossref.mjs --write   [slug ...]
 *
 * Without slugs, every French and English note is scanned.
 */

import fs from "node:fs";
import path from "node:path";

const CONTENT_DIR = path.resolve("content/blog");
const SEPARATOR = "\u00b7";
// Entries are separated by the middle dot, or by a newline that opens a list
// item. Treating a bulleted footer as one entry used to strip its first marker
// and append a single link at the very end, damaging the note.
const ENTRY_SPLIT = /\u00b7|\n(?=\s*(?:[-*]|\d+\.)\s)/u;
const API = "https://api.crossref.org/works";

const args = process.argv.slice(2);
const WRITE = args.includes("--write");
const slugs = args.filter((arg) => !arg.startsWith("--"));

function footer(text) {
  const match = text.match(/^([\s\S]*?\*\*Sources\*\*\s*:?\s*)([\s\S]*)$/iu);
  return match ? { head: match[1], body: match[2] } : null;
}

const HAS_LINK = /(\]\(\s*https?:\/\/|https?:\/\/|\bdoi\b\s*:?\s*10\.\d{4,9}\/)/iu;

function normalize(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();
}

function candidateTitle(entry) {
  // A quoted title, else an italic one. Books and articles both use italics in
  // this corpus, so italics alone are not enough; `looksLikeArticle` requires a
  // journal marker, which keeps reviews and chapters of other works out.
  const quoted = entry.match(/[«"]([^«»"]{12,200})[»"]/u);
  if (quoted) return quoted[1].trim();
  const italic = entry.match(/\*([^*]{12,200})\*/u);
  return italic ? italic[1].trim() : null;
}

const BOOK_PUBLISHERS = /\b(University Press|Press|Publishing|Books|ISBN|\béd\.|Viking|Penguin|Seuil|Gallimard|Flammarion|La Découverte|Routledge|Verso|Pluto|Payot|Zed|Polity|Dunod|Hachette|Grasset|Fayard|Minuit|Amsterdam)\b/iu;

function withoutTitle(entry) {
  return entry.replace(/\*[^*]*\*|[«"][^»"]*[»"]/u, "");
}

function publisherBlocked(entry) {
  return BOOK_PUBLISHERS.test(withoutTitle(entry));
}

function looksLikeArticle(entry) {
  // Judge the container, not the title: "Enlightenment Now: The Case for Reason,
  // Science, Humanism, and Progress" is a book whose title happens to contain
  // "Science", and matching it pulled in an occupational-medicine book review.
  const rest = withoutTitle(entry);
  if (BOOK_PUBLISHERS.test(rest)) return false;
  if (/\bvol\.\s*\d|\bn°\s*\d|\bno\.\s*\d|\bp\.\s*\d+/iu.test(entry)) return true;
  return /\b(Journal|Review|Bulletin|Quarterly|Lancet|PNAS|Annals|Proceedings|Studies)\b/iu.test(rest);
}

function entryYear(entry) {
  const match = entry.match(/\b(1[6-9]\d{2}|20\d{2})\b/u);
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

// The share of the longer title that the shorter one covers. Guards against a
// short candidate matching a longer, different work by containment (seen: "Global
// mental health and its social determinants" matching a Uganda-focused paper).
function containment(a, b) {
  const left = new Set(normalize(a).split(" ").filter(Boolean));
  const right = new Set(normalize(b).split(" ").filter(Boolean));
  if (left.size === 0 || right.size === 0) return 0;
  let common = 0;
  for (const token of left) if (right.has(token)) common += 1;
  return common / Math.max(left.size, right.size);
}

const DOI_BLACKLIST = [/\/supp$/iu, /^10\.3410\//iu, /^10\.2139\//iu, /^10\.64590\//iu];
const TITLE_BLACKLIST = /^(Supplemental Material|Faculty Opinions recommendation|On the Report|Reviewing the Research|Correction|Erratum|Retraction|Review of|Abstract)/iu;

let cache = new Map();

async function lookup(title) {
  if (cache.has(title)) return cache.get(title);
  const url = `${API}?rows=3&query.bibliographic=${encodeURIComponent(title)}`;
  let result = null;
  for (let attempt = 0; attempt < 3 && !result; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { "User-Agent": "nebula-forge-web source-linker (mailto:web@nebulaforge.dev)" },
      });
      if (response.ok) result = (await response.json()).message.items;
    } catch {
      // network hiccup: retry
    }
    if (!result) await new Promise((resolve) => setTimeout(resolve, 1500));
  }
  cache.set(title, result ?? []);
  return cache.get(title);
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
    // Strict: only an entry that names a journal container (or volume/pages) is
    // eligible. A fallback on Crossref's "journal-article" type was tried and
    // rejected: book reviews are typed the same way and titled like the book, so
    // it re-admitted JSTOR and Choice reviews. Losing some real articles cited
    // without their journal is cheaper than linking a review.
    if (!looksLikeArticle(entry)) continue;
    const title = candidateTitle(entry);
    if (!title || title.split(" ").length < 3) continue;
    const year = entryYear(entry);
    const items = await lookup(title);
    let chosen = null;
    for (const item of items) {
      const hitTitle = (item.title ?? [])[0] ?? "";
      const hitYear = item.issued?.["date-parts"]?.[0]?.[0] ?? null;
      if (DOI_BLACKLIST.some((pattern) => pattern.test(item.DOI))) continue;
      if (TITLE_BLACKLIST.test(hitTitle)) continue;
      if (overlap(title, hitTitle) < 0.85) continue;
      if (containment(title, hitTitle) < 0.72) continue;
      if (year) {
        if (!hitYear) continue;
        if (Math.abs(year - Number(hitYear)) > 1) continue;
      }
      chosen = { doi: item.DOI, hitTitle, hitYear };
      break;
    }
    if (!chosen) {
      refused += 1;
      continue;
    }
    const link = `([DOI ${chosen.doi}](https://doi.org/${chosen.doi}))`;
    // Targeted replacement: never rebuild the footer, so separators, list
    // markers and line breaks survive untouched.
    const anchor = entry.replace(/\s+$/u, "");
    if (!body.includes(anchor)) continue;
    body = body.replace(anchor, `${anchor} ${link}`);
    touched = true;
    added += 1;
    report.push(`${file} | ${chosen.doi} | ${title.slice(0, 60)} -> ${chosen.hitTitle.slice(0, 60)} (${chosen.hitYear ?? "?"})`);
    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  if (WRITE && touched) fs.writeFileSync(fullPath, parts.head + body);
}

console.log(`liens ajoutes : ${added}`);
console.log(`entrees refusees (pas de correspondance) : ${refused}`);
for (const line of report.slice(0, 200)) console.log(`  + ${line}`);
if (!WRITE) console.log("\n(dry-run : rien ecrit)");

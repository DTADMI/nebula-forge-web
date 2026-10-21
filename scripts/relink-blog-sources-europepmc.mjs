#!/usr/bin/env node
/**
 * relink-blog-sources-europepmc.mjs - resolve biomedical articles to a DOI or a PMC link.
 *
 * Why this exists
 * ---------------
 * relink-blog-sources-crossref.mjs resolves journal articles through Crossref. It
 * misses part of the biomedical corpus: counselling, psychiatry, public-health and
 * psychology journals that Europe PMC indexes with a different title form. This
 * script asks Europe PMC by title, and writes a link only when the returned title
 * matches the entry. It prefers the DOI, and falls back to the Europe PMC record
 * (MED/PMC id) when no DOI is exposed.
 *
 * Guards, same spirit as the Crossref pass:
 *   - only entries with no existing link;
 *   - a quoted or italic title is required, and the entry must look biomedical
 *     (otherwise the Crossref pass owns it);
 *   - title overlap >= 0.85 and symmetric containment >= 0.72;
 *   - when both sides carry a year, they must be within two years;
 *   - a review or editorial marker in the returned title is refused.
 *
 * Usage:
 *   node scripts/relink-blog-sources-europepmc.mjs --dry-run [slug ...]
 *   node scripts/relink-blog-sources-europepmc.mjs --write   [slug ...]
 */

import fs from "node:fs";
import path from "node:path";

const CONTENT_DIR = path.resolve("content/blog");
const ENTRY_SPLIT = /\u00b7|\n(?=\s*(?:[-*]|\d+\.)\s)/u;
const HAS_LINK = /(\]\(\s*https?:\/\/|https?:\/\/|\bdoi\b\s*:?\s*10\.\d{4,9}\/)/iu;
const BIOMED = /(Lancet|JAMA|BMJ|PubMed|PMC|Psychiatr|Psycholog|Medicine|Medical|Health|Affective Disorders|Schizophrenia|Addiction|Trauma|Nursing|Epidemi|Clinical|Patient|Therap|Counsel|Deterioration|Stigma|Burnout|Disorder|Depression|Meta-analysis)/iu;
const API = "https://www.ebi.ac.uk/europepmc/webservices/rest/search";
const REFUSED_TITLE = /^(Correction|Erratum|Retraction|Comment on|Commentary|Editorial|Letter to)/iu;

const args = process.argv.slice(2);
const WRITE = args.includes("--write");
const slugs = args.filter((arg) => !arg.startsWith("--"));

function footer(text) {
  const match = text.match(/^([\s\S]*?\*\*Sources\*\*\s*:?\s*)([\s\S]*)$/iu);
  return match ? { head: match[1], body: match[2] } : null;
}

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
  const quoted = entry.match(/[«"]([^«»"]{12,200})[»"]/u);
  if (quoted) return quoted[1].trim();
  const italic = entry.match(/\*([^*]{12,200})\*/u);
  return italic ? italic[1].trim() : null;
}

function entryYear(entry) {
  const match = entry.match(/\b(19\d{2}|20\d{2})\b/u);
  return match ? Number(match[1]) : null;
}

function ratio(a, b, mode) {
  const left = new Set(normalize(a).split(" ").filter(Boolean));
  const right = new Set(normalize(b).split(" ").filter(Boolean));
  if (!left.size || !right.size) return 0;
  let common = 0;
  for (const token of left) if (right.has(token)) common += 1;
  return common / (mode === "max" ? Math.max(left.size, right.size) : Math.min(left.size, right.size));
}

const cache = new Map();

async function lookup(title) {
  if (cache.has(title)) return cache.get(title);
  const url = `${API}?format=json&pageSize=5&query=${encodeURIComponent(`TITLE:"${title}"`)}`;
  let items = [];
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { "user-agent": "nebula-forge-web source-linker (mailto:web@nebulaforge.dev)" },
      });
      if (response.ok) {
        items = (await response.json())?.resultList?.result ?? [];
        break;
      }
    } catch {
      // retry
    }
    await new Promise((done) => setTimeout(done, 1200));
  }
  cache.set(title, items);
  return items;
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
  const parts = footer(fs.readFileSync(fullPath, "utf8"));
  if (!parts) continue;
  const entries = parts.body.split(ENTRY_SPLIT);
  let body = parts.body;
  let touched = false;

  for (const entry of entries) {
    if (HAS_LINK.test(entry)) continue;
    if (!BIOMED.test(entry)) continue;
    const title = candidateTitle(entry);
    if (!title || title.split(" ").length < 3) continue;
    const year = entryYear(entry);
    const items = await lookup(title);
    let chosen = null;
    for (const item of items) {
      const hitTitle = item.title ?? "";
      if (REFUSED_TITLE.test(hitTitle)) continue;
      if (ratio(title, hitTitle, "min") < 0.85) continue;
      if (ratio(title, hitTitle, "max") < 0.72) continue;
      const hitYear = item.pubYear ? Number(item.pubYear) : null;
      if (year && hitYear && Math.abs(year - hitYear) > 2) continue;
      if (item.doi) chosen = { link: `https://doi.org/${item.doi}`, label: `DOI ${item.doi}` };
      else if (item.pmcid) chosen = { link: `https://europepmc.org/article/PMC/${item.pmcid}`, label: "Europe PMC" };
      else if (item.pmid) chosen = { link: `https://europepmc.org/article/MED/${item.pmid}`, label: "Europe PMC" };
      else continue;
      chosen.title = hitTitle;
      chosen.year = hitYear;
      break;
    }
    if (!chosen) {
      refused += 1;
      continue;
    }
    const link = `([${chosen.label}](${chosen.link}))`;
    const anchor = entry.replace(/\s+$/u, "");
    if (!body.includes(anchor)) continue;
    body = body.replace(anchor, `${anchor} ${link}`);
    touched = true;
    added += 1;
    report.push(`${file} | ${chosen.link} | ${title.slice(0, 55)} -> ${chosen.title.slice(0, 55)} (${chosen.year ?? "?"})`);
    await new Promise((done) => setTimeout(done, 200));
  }

  if (WRITE && touched) fs.writeFileSync(fullPath, parts.head + body);
}

console.log(`liens ajoutes : ${added}`);
console.log(`entrees refusees : ${refused}`);
for (const line of report.slice(0, 200)) console.log(`  + ${line}`);
if (!WRITE) console.log("\n(dry-run : rien ecrit)");

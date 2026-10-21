#!/usr/bin/env node
/**
 * relink-blog-sources-wikipedia.mjs - link source entries that cite Wikipedia.
 *
 * Why this exists
 * ---------------
 * Some source entries name a Wikipedia article (a licence for citing an
 * encyclopaedia for a date, a classification or a list of primary sources).
 * Those articles left no link, so a reader could not reach them. This script
 * asks the Wikipedia API for the exact title, follows redirects, and writes a
 * link only when the API answers with a page (not a "missing" marker) whose
 * normalized title matches the entry. It never guesses a title.
 *
 * Usage:
 *   node scripts/relink-blog-sources-wikipedia.mjs --dry-run [slug ...]
 *   node scripts/relink-blog-sources-wikipedia.mjs --write   [slug ...]
 */

import fs from "node:fs";
import path from "node:path";

const CONTENT_DIR = path.resolve("content/blog");
const ENTRY_SPLIT = /\u00b7|\n(?=\s*(?:[-*]|\d+\.)\s)/u;
const HAS_LINK = /(\]\(\s*https?:\/\/|https?:\/\/|\bdoi\b\s*:?\s*10\.\d{4,9}\/)/iu;
const WIKI_MARK = /Wikip[eé]dia/iu;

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
  const quoted = entry.match(/[«"]([^«»"]{4,120})[»"]/u);
  if (quoted) return quoted[1].trim();
  const italic = entry.match(/\*([^*]{4,120})\*/u);
  return italic ? italic[1].trim() : null;
}

const cache = new Map();

async function resolve(lang, title) {
  const key = `${lang}|${title}`;
  if (cache.has(key)) return cache.get(key);
  const url = `https://${lang}.wikipedia.org/w/api.php?action=query&redirects=1&format=json&titles=${encodeURIComponent(title)}`;
  let answer = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { "User-Agent": "nebula-forge-web source-linker (mailto:web@nebulaforge.dev)" },
      });
      if (response.ok) {
        answer = (await response.json()).query;
        break;
      }
    } catch {
      // retry
    }
    await new Promise((done) => setTimeout(done, 1000));
  }
  cache.set(key, answer);
  return answer;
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
  const lang = file.endsWith(".en.md") ? "en" : "fr";
  const entries = parts.body.split(ENTRY_SPLIT);
  let body = parts.body;
  let touched = false;

  for (const entry of entries) {
    if (HAS_LINK.test(entry)) continue;
    if (!WIKI_MARK.test(entry)) continue;
    const title = candidateTitle(entry);
    if (!title || title.split(" ").length < 1) continue;
    const query = await resolve(lang, title);
    const pages = query?.pages ?? {};
    const page = Object.values(pages)[0];
    if (!page || page.missing !== undefined) {
      refused += 1;
      continue;
    }
    if (query?.redirects) {
      // The API followed a redirect: the resolved title is the reliable anchor.
      page.title = query.redirects[query.redirects.length - 1].to;
    }
    if (normalize(page.title) !== normalize(title) && !normalize(page.title).includes(normalize(title))) {
      refused += 1;
      continue;
    }
    const slug = encodeURIComponent(page.title.replace(/ /gu, "_"));
    const link = `([Wikipedia](https://${lang}.wikipedia.org/wiki/${slug}))`;
    const anchor = entry.replace(/\s+$/u, "");
    if (!body.includes(anchor)) continue;
    body = body.replace(anchor, `${anchor} ${link}`);
    touched = true;
    added += 1;
    report.push(`${file} | ${page.title}`);
    await new Promise((done) => setTimeout(done, 150));
  }

  if (WRITE && touched) fs.writeFileSync(fullPath, parts.head + body);
}

console.log(`liens ajoutes : ${added}`);
console.log(`entrees refusees : ${refused}`);
for (const line of report.slice(0, 200)) console.log(`  + ${line}`);
if (!WRITE) console.log("\n(dry-run : rien ecrit)");

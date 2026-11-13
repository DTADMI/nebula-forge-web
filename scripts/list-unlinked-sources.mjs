#!/usr/bin/env node
/**
 * list-unlinked-sources.mjs - quelles entrees de sources n'ont pas encore de lien ?
 *
 * POURQUOI CE SCRIPT EXISTE
 * -------------------------
 * `audit-blog-source-links.mjs` ne parcourt que les notes FRANCAISES (`*.md`) :
 * c'est lui qui produit l'indicateur de couverture. En travaillant a la main sur
 * les notes anglaises (`*.en.md`), on edite une entree sans savoir qu'elle porte
 * DEJA un lien, et on en pose un second : le 2026-10-21, trois doublons Open
 * Library ont ete crees ainsi, et c'est la garde de `check-blog-content.mjs` qui
 * les a arretes avant le commit.
 *
 * Ce script donne la meme liste pour les DEUX langues, par note, avant toute
 * edition. Une entree qui n'apparait pas ici porte deja un lien : ne pas y
 * toucher.
 *
 * Usage :
 *   node scripts/list-unlinked-sources.mjs <slug> [<slug> ...]
 *   node scripts/list-unlinked-sources.mjs --all      # toutes les notes ayant du reste
 *
 * Sortie : trois lignes par note (FR, EN, puis les entrees non liees numerotees).
 */

import fs from "node:fs";

import { parseSourceEntries } from "./lib/source-entries.mjs";
import path from "node:path";

const CONTENT_DIR = path.resolve("content/blog");
const ENTRY_SEPARATOR = "\u00b7"; // le corpus separe les sources par un point median

function sourceFooter(text) {
  const match = text.match(/\*\*Sources\*\*\s*:?\s*([\s\S]*)$/iu);
  return match?.[1]?.trim() ?? "";
}

/** Une entree est liee si elle porte un lien markdown, une URL nue ou un DOI. */
function hasLink(entry) {
  if (/\]\(\s*https?:\/\//iu.test(entry)) return true;
  if (/https?:\/\//iu.test(entry)) return true;
  return /\bdoi\b\s*:?\s*10\.\d{4,9}\//iu.test(entry);
}

function entriesOf(file) {
  if (!fs.existsSync(file)) return [];
  const footer = sourceFooter(fs.readFileSync(file, "utf8"));
  if (!footer) return [];
  // Module pur partage avec l'audit : un fragment d'un seul caractere laisse par
  // une abreviation ordinale (`1re`, `2e`) n'est pas une entree de source.
  return parseSourceEntries(footer);
}

const args = process.argv.slice(2);
const slugs = args.includes("--all")
  ? fs
      .readdirSync(CONTENT_DIR)
      .filter((file) => file.endsWith(".md") && !file.endsWith(".en.md"))
      .map((file) => file.replace(/\.md$/u, ""))
      .sort()
  : args.filter((arg) => !arg.startsWith("--"));

let showChrome = false;
for (const slug of slugs) {
  const fr = entriesOf(path.join(CONTENT_DIR, `${slug}.md`));
  const en = entriesOf(path.join(CONTENT_DIR, `${slug}.en.md`));
  const frMissing = fr.filter((entry) => !hasLink(entry));
  const enMissing = en.filter((entry) => !hasLink(entry));
  if (frMissing.length === 0 && enMissing.length === 0) continue;
  showChrome = true;
  console.log(`\n${slug}  (FR ${frMissing.length}/${fr.length} sans lien, EN ${enMissing.length}/${en.length})`);
  for (const [label, list] of [["FR", frMissing], ["EN", enMissing]]) {
    if (list.length === 0) continue;
    console.log(`  ${label}:`);
    for (const entry of list) console.log(`    - ${entry.replace(/\s+/gu, " ").slice(0, 130)}`);
  }
}
if (!showChrome) console.log("Aucune entree sans lien pour les notes demandees.");

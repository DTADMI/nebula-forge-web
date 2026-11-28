#!/usr/bin/env node
// check-blog-public-sources.mjs - une source publiee est verifiable par le lecteur.
//
// POURQUOI CE GARDE EXISTE (2026-11-28)
// Des sections Sources citaient des chemins internes (`docs/technical/...`,
// `scripts/...`, `.agents/...`) et des « notes internes ». Le lecteur ne peut pas
// les ouvrir : ce n'est pas une source, c'est une trace de travail presentee comme
// une preuve. La regle : citer la source primaire que le document compile, ou
// publier le document comme page de methode et le lier ; sinon, retirer.
//
// Usage : node scripts/check-blog-public-sources.mjs
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const DIR = path.join(process.cwd(), "content", "blog");
const PATTERN =
  /(?:docs\/(?:technical|creative)|scripts\/political-data|\.agents\/|AGENTS\.md|note interne|notes internes|document interne|documents internes)/iu;

const failures = [];
for (const name of readdirSync(DIR).filter((file) => file.endsWith(".md"))) {
  const text = readFileSync(path.join(DIR, name), "utf8");
  const index = text.indexOf("**Sources**");
  if (index === -1) continue;
  const sources = text.slice(index).replace(/https?:\/\/\S+/gu, " ");
  const match = PATTERN.exec(sources);
  if (match) {
    failures.push({ name, match: match[0], excerpt: sources.slice(Math.max(0, match.index - 60), match.index + 100).replace(/\s+/gu, " ") });
  }
}

if (failures.length === 0) {
  console.log("Blog public-sources guard passed: no internal path in a Sources footer.");
  process.exit(0);
}

console.error(`Blog public-sources guard failed (${failures.length}) :`);
for (const failure of failures) console.error(`- content/blog/${failure.name} : « ${failure.match} » — ${failure.excerpt}`);
console.error("Cite la source primaire, ou publie le document interne comme page de methode et lie-la.");
process.exit(1);

#!/usr/bin/env node
// audit-blog-voice.mjs - measure how far each note is from the human voice.
//
// WHY
//   The 2026-10-19 style pass added the off-page BLOCKING guard
//   (check-blog-offpage.mjs) and the NF-BLOG-006 rules in the blog-writing-style
//   skill. This audit is the ADVISORY counterpart: it scores every French note on
//   the markers of the old-blog voice (see
//   docs/reference/ancien-blog-darnaryelfantaisie/ANALYSE-STYLES.md) and flags
//   the ones that read like a machine, so "review the whole corpus for style"
//   becomes a measured queue instead of an impression.
//
// MARKERS (heuristic, never a verdict)
//   - formulaic openers ("Separon", "Prenons", "Voila pourquoi"...) : a paragraph
//     that opens on the same ready-made hinge as a dozen others.
//   - bold density : bold runs per 100 words; past ~6, the bolding replaces the
//     reasoning instead of marking it.
//   - no voice : neither first person ("je", "j'") nor direct address
//     ("vous", "on", "nous") in the body.
//
// USAGE
//   node scripts/audit-blog-voice.mjs
//   node scripts/audit-blog-voice.mjs --top 30
//   node scripts/audit-blog-voice.mjs --json
import fs from "node:fs";
import path from "node:path";

const DIR = path.resolve("content", "blog");
const TOP_IDX = process.argv.indexOf("--top");
const TOP = TOP_IDX >= 0 ? Number(process.argv[TOP_IDX + 1]) || 20 : 20;
const JSON_OUT = process.argv.includes("--json");
const WRITE = process.argv.includes("--write");

const FORMULAIC = [
  /^S[eé]parons\b/,
  /^Prenons\b/,
  /^Voil[aà] pourquoi\b/,
  /^Regardez\b/,
  /^Revenons\b/,
  /^Notons\b/,
  /^Rappelons\b/,
  /^Soulignons\b/,
  /^Il faut (noter|dire|savoir)\b/,
  /^Commen[cç]ons\b/,
  /^Imaginons\b/,
];

function analyse(text) {
  const body = text
    .replace(/^---[\s\S]*?\n---\n/, "")
    .split(/\n\*\*Sources\*\*/)[0] ?? text;
  const paragraphs = body
    .split("\n\n")
    .map((p) => p.trim())
    .filter((p) => p && !p.startsWith("#") && !p.startsWith(">") && !p.startsWith("-") && !p.startsWith("*") && !/^\d+\./.test(p));
  // Le denominateur couvre TOUT le corps (comme le numerateur) : sinon les
  // puces, titres et citations portent du gras sans apporter de mots, et une
  // note structurelle (lexique, comparatif) est signalee a tort.
  const words = body.split(/\s+/).filter(Boolean).length || 1;
  const bold = (body.match(/\*\*[^*]+\*\*/g) ?? []).length;
  const boldDensity = (bold / words) * 100;
  const formulaic = paragraphs.filter((p) => FORMULAIC.some((re) => re.test(p))).length;
  const voice = /\b(je|j’|j'|moi)\b/i.test(body);
  const address = /\b(vous|on|nous)\b/i.test(body);
  const flags = [];
  if (formulaic >= 2) flags.push(`ouvertures-mecaniques(${formulaic})`);
  if (boldDensity > 6) flags.push(`gras(${boldDensity.toFixed(1)}/100m)`);
  if (!voice && !address) flags.push("sans-voix");
  return { words, formulaic, boldDensity, voice, address, flags };
}

const files = fs
  .readdirSync(DIR)
  .filter((f) => f.endsWith(".md") && !f.endsWith(".en.md"))
  .sort();

const rows = files.map((f) => {
  const slug = f.replace(/\.md$/, "");
  return { slug, ...analyse(fs.readFileSync(path.join(DIR, f), "utf8")) };
});

const flagged = rows.filter((r) => r.flags.length > 0).sort((a, b) => b.flags.length - a.flags.length || a.words - b.words);

if (JSON_OUT) {
  process.stdout.write(JSON.stringify(rows, null, 2) + "\n");
} else if (WRITE) {
  const lines = [
    "# File de travail : voix des notes NFW",
    "",
    "> Genere par `node scripts/audit-blog-voice.mjs --write`. Ne pas editer a la main.",
    "> Marqueurs : gras dense (> 6 pour 100 mots), ouvertures mecaniques (>= 2), absence de voix.",
    "> Un signal n'est pas un verdict : une note structurelle (lexique, comparatif) a le gras legitime.",
    "",
    `Notes analysees : ${rows.length}. Notes avec au moins un signal : ${flagged.length}.`,
    "",
    "| Note | Signal | Gras/100m |",
    "| --- | --- | --- |",
    ...flagged.map((r) => `| \`${r.slug}\` | ${r.flags.join(", ")} | ${r.boldDensity.toFixed(1)} |`),
  ];
  const OUT = path.resolve("docs", "technical", "blog-style-backlog.md");
  fs.writeFileSync(OUT, lines.join("\n") + "\n");
  console.log(`blog-style-backlog: ${flagged.length} note(s) ecrite(s) dans docs/technical/blog-style-backlog.md`);
} else {
  console.log(`Audit de voix NFW : ${rows.length} notes analysees.`);
  console.log(`Ouvertures mecaniques: ${rows.filter((r) => r.formulaic >= 2).length} note(s) avec >=2.`);
  console.log(`Gras dense (>6/100 mots): ${rows.filter((r) => r.boldDensity > 6).length} note(s).`);
  console.log(`Sans voix ni adresse : ${rows.filter((r) => !r.voice && !r.address).length} note(s).`);
  console.log(`Notes avec au moins un signal : ${flagged.length}.`);
  console.log("Queue de travail (a traiter par lots) :");
  for (const r of flagged.slice(0, TOP)) console.log(`  - ${r.slug} : ${r.flags.join(", ")}`);
  if (flagged.length > TOP) console.log(`  ... et ${flagged.length - TOP} autre(s) (--top N).`);
}

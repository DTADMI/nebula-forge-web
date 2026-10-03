#!/usr/bin/env node
/**
 * nfw-blog-refonte-tracker.mjs - regenerate the NFW blog rewrite tracker.
 *
 * Reads the pathos audit (`audit-blog-pathos.mjs --json`) and inspects each
 * French note for the depth-block markers, then writes
 * `docs/technical/blog-refonte-tracker.md`.
 *
 * Usage:
 *   node scripts/nfw-blog-refonte-tracker.mjs
 *   node scripts/nfw-blog-refonte-tracker.mjs --check   # exit 1 if stale
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const OUT = path.join("docs", "technical", "blog-refonte-tracker.md");
const BLOG_DIR = path.join("content", "blog");

const audit = JSON.parse(
  execFileSync("node", ["scripts/audit-blog-pathos.mjs", "--json"], {
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024,
  })
);

function lot(row) {
  if (row.status === "a travailler") return 1;
  if (row.status === "partiel") return 2;
  if (row.status === "complet") return 3;
  return 0;
}

function hasDepthBlocks(slug) {
  const file = path.join(BLOG_DIR, `${slug}.md`);
  if (!fs.existsSync(file)) return false;
  const text = fs.readFileSync(file, "utf8");
  return /\*\*(?:Approfondir|Go deeper)\s*:/.test(text);
}

const counts = {};
for (const row of audit) counts[row.status] = (counts[row.status] ?? 0) + 1;
const rows = [...audit].sort(
  (a, b) => lot(a) - lot(b) || a.slug.localeCompare(b.slug)
);

const lines = [];
lines.push("# Suivi de la refonte des notes NFW");
lines.push("");
lines.push("**Propriétaire** : Nebula Forge / darke.000  ");
lines.push("**Dernière mise à jour** : 2026-10-03");
lines.push("");
lines.push("> Fichier généré par `scripts/nfw-blog-refonte-tracker.mjs`. Ne pas éditer à");
lines.push("> la main. Statut = signaux pathos détectés automatiquement ; « profondeur »");
lines.push("> = présence d'au moins un bloc `Approfondir`. Ce sont des indices, pas un");
lines.push("> verdict de qualité.");
lines.push("");
lines.push("## Avancement");
lines.push("");
lines.push("| Statut | Nb | Lot |");
lines.push("| --- | --- | --- |");
lines.push(`| à travailler | ${counts["a travailler"] ?? 0} | 1 |`);
lines.push(`| partiel | ${counts["partiel"] ?? 0} | 2 |`);
lines.push(`| complet | ${counts["complet"] ?? 0} | 3 |`);
lines.push(`| exempt (sujet grave) | ${counts["exempt (grave)"] ?? 0} | - |`);
lines.push("");
lines.push("## Notes");
lines.push("");
lines.push("| Lot | Slug | Registre | Statut | Profondeur |");
lines.push("| --- | --- | --- | --- | --- |");
for (const row of rows) {
  const l = lot(row) || "-";
  lines.push(
    `| ${l} | \`${row.slug}\` | ${row.register ?? "?"} | ${row.status} | ${
      hasDepthBlocks(row.slug) ? "✔" : ""
    } |`
  );
}
lines.push("");

const content = lines.join("\n");
const check = process.argv.includes("--check");
if (check) {
  const current = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : "";
  if (current !== content) {
    console.error("blog-refonte-tracker.md is out of date - run: node scripts/nfw-blog-refonte-tracker.mjs");
    process.exit(1);
  }
  console.log("blog-refonte-tracker.md is up to date.");
} else {
  fs.writeFileSync(OUT, content, "utf8");
  console.log(`blog-refonte-tracker: ${rows.length} notes written to ${OUT}`);
}

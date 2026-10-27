#!/usr/bin/env node
/**
 * patch-source-footer.mjs - remplacer une chaine DANS le pied de sources seulement.
 *
 * POURQUOI CE SCRIPT EXISTE
 * -------------------------
 * Deux fois dans la campagne de liens (2026-10-21, `fin-rente-locative` puis
 * `enclosure-communs-vol-revente`), l'outil d'edition a refuse la modification :
 * la chaine visee apparaissait aussi dans le CORPS du texte, donc elle n'etait
 * pas unique, et l'edition echouait ou risquait de toucher la mauvaise
 * occurrence. La bonne cible est toujours le pied de sources. Ce script decoupe
 * le fichier au marqueur `**Sources**`, remplace dans le pied uniquement, et
 * ECHOUE si l'occurrence n'est pas exactement une : jamais de remplacement
 * silencieux, jamais de doute sur ce qui a ete touche.
 *
 * Usage :
 *   node scripts/patch-source-footer.mjs <fichier> "<ancien>" "<nouveau>" [--dry-run]
 *
 * Sortie : code 0 si le remplacement a eu lieu (ou si --dry-run l'a simule),
 * code 1 si le marqueur `**Sources**` est absent, si l'ancien texte apparait
 * zero fois ou plus d'une fois dans le pied, ou si les arguments manquent.
 */

import fs from "node:fs";

const [, , file, oldText, newText, ...flags] = process.argv;
const dryRun = flags.includes("--dry-run");

if (!file || oldText === undefined || newText === undefined) {
  console.error('Usage : node scripts/patch-source-footer.mjs <fichier> "<ancien>" "<nouveau>" [--dry-run]');
  process.exit(1);
}

const text = fs.readFileSync(file, "utf8");
const marker = text.search(/\*\*Sources\*\*/u);
if (marker < 0) {
  console.error(`${file} : aucun pied de sources (**Sources**) - rien fait`);
  process.exit(1);
}

const head = text.slice(0, marker);
const foot = text.slice(marker);

const occurrences = foot.split(oldText).length - 1;
if (occurrences !== 1) {
  console.error(
    `${file} : "${oldText.slice(0, 60)}" apparait ${occurrences} fois dans le pied ` +
      `(il en faut exactement 1) - rien fait`,
  );
  process.exit(1);
}

const patched = foot.split(oldText).join(newText);
if (dryRun) {
  console.log(`${file} : remplacement simule (1 occurrence dans le pied)`);
  process.exit(0);
}

fs.writeFileSync(file, head + patched);
console.log(`${file} : pied de sources mis a jour (1 occurrence)`);

#!/usr/bin/env node
// check-blog-offpage.mjs - a note never leans on a conversation the reader cannot see.
//
// WHY
//   A note written from a private exchange (a chat, a call, an argument) can
//   silently reference it ("mon interlocutrice me répondait que...", "comme on
//   me l'a dit", "dans notre discussion"). The reader has no access to that
//   conversation, so the text feels disjointed and reads like a machine
//   summarising an absent context. The old-blog voice (see
//   docs/reference/ancien-blog-darnaryelfantaisie/ANALYSE-STYLES.md) never did
//   this: every objection is stated in the text itself ("on me répondra que...").
//
//   This guard fails on the curated phrasings that name an off-page exchange.
//
// USAGE
//   node scripts/check-blog-offpage.mjs
import fs from "node:fs";
import path from "node:path";

const DIR = path.resolve("content", "blog");

const PATTERNS = [
  { re: /mon interlocuteur/iu, why: "renvoi a un interlocuteur hors page" },
  { re: /mon interlocutrice/iu, why: "renvoi a un interlocuteur hors page" },
  { re: /mes interlocuteurs?/iu, why: "renvoi a un interlocuteur hors page" },
  { re: /mes interlocutrices/iu, why: "renvoi a un interlocuteur hors page" },
  { re: /l'argument de mon /iu, why: "argument attribue a une personne hors page" },
  { re: /notre (discussion|conversation|echange|échange)\b/iu, why: "renvoi a un echange hors page" },
  { re: /cette (discussion|conversation) (privee|privée|que nous)/iu, why: "renvoi a un echange hors page" },
  { re: /dans la discussion que/iu, why: "renvoi a un echange hors page" },
  { re: /comme on me l'a dit/iu, why: "propos attribues a une personne hors page" },
  { re: /comme on me l’a dit/iu, why: "propos attribues a une personne hors page" },
  { re: /my interlocutor/iu, why: "reference to an off-page interlocutor" },
  { re: /our (discussion|conversation|exchange)\b/iu, why: "reference to an off-page exchange" },
  { re: /as we discussed/iu, why: "reference to an off-page exchange" },
];

const files = fs.readdirSync(DIR).filter((f) => f.endsWith(".md"));
const hits = [];

for (const file of files) {
  const lines = fs.readFileSync(path.join(DIR, file), "utf8").split("\n");
  lines.forEach((line, i) => {
    for (const { re, why } of PATTERNS) {
      if (re.test(line)) hits.push(`${file}:${i + 1} - ${why}`);
    }
  });
}

if (hits.length > 0) {
  console.error("Off-page guard: une note ne renvoie jamais a un echange que le lecteur ne peut pas lire.");
  console.error("Reformuler l'objection dans le texte (ex. « on me repondra que... »).");
  for (const h of hits) console.error(`  - ${h}`);
  process.exit(1);
}

console.log(`Off-page guard: ${files.length} fichier(s) sans renvoi a une conversation hors page.`);

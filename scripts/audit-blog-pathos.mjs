#!/usr/bin/env node
/**
 * audit-blog-pathos.mjs - NF-BLOG-004 coverage audit for NFW blog notes.
 *
 * Non-blocking reporting tool. It inspects every French note (paired with its
 * English twin) and reports the tone register and the presence of the three
 * pathos signals required by NF-BLOG-004 where the subject allows:
 *   1. immersion  - a lived scene or direct address to the reader
 *   2. pop        - an illuminating pop-culture reference
 *   3. humor      - an aimed humorous moment
 *
 * It is a LEAD, not a verdict: a keyword match never proves quality, and a
 * missing keyword never proves absence (a joke can land without the word
 * "ironie"). Use it to prioritise manual passes, not to gate a commit.
 *
 * Usage:
 *   node scripts/audit-blog-pathos.mjs            # table
 *   node scripts/audit-blog-pathos.mjs --dry-run  # summary only
 *   node scripts/audit-blog-pathos.mjs --json     # machine-readable
 */
import fs from "node:fs";
import path from "node:path";

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

const POP = [
  "matrix", "star wars", "dune", "fullmetal", "hell's kitchen", "hells kitchen",
  "monopoly", "netflix", "harry potter", "game of thrones", "simpsons",
  "kaamelott", "tolkien", "ghibli", "squid game", "black mirror",
  "seigneur des anneaux", "hôtel california", "hotel california", "roach motel",
  "uber eats", "doordash", "tiktok", "disney", "pokémon", "pokemon",
  "sauron", "l'étoile noire", "death star", "néo", "neo de", "dark vador",
  "darth vader", "le hobbit", "walking dead", "nintendo", "playstation",
  "la vie est belle", "it's a wonderful life", "george bailey", "les misérables",
  "miserables", "thénardier", "thenardier", "dead space", "alien",
  "the west wing", "squid game", "twin peaks", "blade runner",
  "magicien d'oz", "wizard of oz", "blues brothers", "nomadland",
  "don't look up", "dont look up", "star trek", "seul sur mars",
  "the martian", "do they know it's christmas", "manifestation",
  "parks and recreation", "truman show", "the extraction", "moneyball",
  "risk", "succession", "skylines",
];

const HUMOR = [
  "ironie", "ironique", "absurde", "absurdité", "ridicule", "drôle", "humour",
  "blague", "sarcasme", "kafka", "absurd", "ridiculous", "satir", "funny",
  "punch", "cocasse", "loufoque", "burlesque",
];

const SCENE_OPEN = [
  "vous avez", "avez-vous", "imaginez", "pensez à", "vous payez", "vous êtes",
  "vous connaissez", "have you ever", "imagine ", "think about", "you pay",
  "you are", "you know the", "picture this",
];

const GRAVE = [
  "féminicide", "excision", "génocide", "génocidaire", "viol ", "viols",
  "meurtre", "meurtres", "esclav", "colonisation", "colonialisme",
  "xénophobie", "validisme", "fascisme", "fasciste", "guerre", "impérialisme",
  "prison", "travail forcé", "déportation", "suicide", "génocides",
];

const WARM = [
  "amitie", "amour", "non-monogamie", "parentalite", "grand-age",
  "sante-mentale", "ecole", "alienation", "logement", "enfer-restauration",
  "handicap",
];

const NARRATIVE = [
  "syndicalisme", "avant-capitalisme", "droit-de-vote", "bataille-non-votants",
  "tunnel-accumulation",
];

const REFUTATIVE = [
  "mythe", "fausses", "annihilation", "cynisme", "economie-jeu", "pauperisation",
];

const SATIRICAL = [
  "business-bien-etre", "dark-patterns", "design-pro-social", "semiologie",
  "chiffrage", "tunnel-accumulation", "mythe-raretescarcity",
];

function count(text, list) {
  const lower = text.toLowerCase();
  return list.reduce((n, kw) => n + (lower.split(kw).length - 1), 0);
}

function hasAny(text, list) {
  const lower = text.toLowerCase();
  return list.some((kw) => lower.includes(kw));
}

function registerOf(slug, graveCount) {
  if (graveCount >= 2) return "solennel";
  if (SATIRICAL.some((s) => slug.includes(s))) return "satirique";
  if (REFUTATIVE.some((s) => slug.includes(s))) return "refutatif";
  if (WARM.some((s) => slug.includes(s))) return "chaleureux";
  if (NARRATIVE.some((s) => slug.includes(s))) return "narratif";
  return "analytique";
}

function auditNote(slug) {
  const frPath = path.join(BLOG_DIR, `${slug}.md`);
  const enPath = path.join(BLOG_DIR, `${slug}.en.md`);
  if (!fs.existsSync(frPath)) return null;
  const fr = fs.readFileSync(frPath, "utf8");
  const en = fs.existsSync(enPath) ? fs.readFileSync(enPath, "utf8") : "";
  const combined = `${fr}\n${en}`;
  const opening = `${fr.slice(0, 2600)}\n${en.slice(0, 2600)}`;

  const graveCount = count(combined, GRAVE);
  const register = registerOf(slug, graveCount);
  const pop = hasAny(combined, POP);
  const humor = hasAny(combined, HUMOR);
  const immersion =
    hasAny(opening, SCENE_OPEN) ||
    count(opening, ["vous ", "your ", "you "]) >= 3;

  let status;
  if (register === "solennel") status = "exempt (grave)";
  else if (immersion && (pop || humor)) status = "complet";
  else if (pop || humor || immersion) status = "partiel";
  else status = "a travailler";

  return { slug, register, pop, humor, immersion, status };
}

const args = process.argv.slice(2);
const json = args.includes("--json");
const dry = args.includes("--dry-run");

const slugs = fs
  .readdirSync(BLOG_DIR)
  .filter((f) => f.endsWith(".md") && !f.endsWith(".en.md"))
  .map((f) => f.replace(/\.md$/, ""))
  .sort();

const rows = slugs.map(auditNote).filter(Boolean);

if (json) {
  process.stdout.write(JSON.stringify(rows, null, 2) + "\n");
} else if (dry) {
  const counts = rows.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {});
  console.log(`Pathos audit: ${rows.length} notes`);
  for (const [k, v] of Object.entries(counts)) console.log(`  ${k}: ${v}`);
  console.log("Priority list:");
  for (const r of rows.filter((r) => r.status === "a travailler")) {
    console.log(`  - ${r.register.padEnd(11)} ${r.slug}`);
  }
} else {
  const byReg = {};
  for (const r of rows) (byReg[r.register] ||= []).push(r);
  for (const reg of Object.keys(byReg).sort()) {
    console.log(`\n## ${reg}`);
    for (const r of byReg[reg]) {
      const flags = [
        r.pop ? "pop" : "   ",
        r.humor ? "hum" : "   ",
        r.immersion ? "imm" : "   ",
      ].join(" ");
      console.log(`  ${r.status.padEnd(14)} [${flags}] ${r.slug}`);
    }
  }
  const todo = rows.filter((r) => r.status === "a travailler").length;
  console.log(`\n${todo} note(s) with no pathos signal - manual review.`);
}

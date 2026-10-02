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
 * Grave-subject detection (v2, 2026-10-02)
 * ----------------------------------------
 * A grave subject (mass atrocity, sexual violence, femicide, slavery, mourning)
 * exempts a note from the humor/pop/immersion requirement. The first version
 * used a flat ">= 2 keyword hits anywhere" rule over the concatenated FR + EN
 * text. It produced false positives:
 *   - "meurtre" and "meurtres" were two separate list entries, so one word
 *     could reach the threshold alone;
 *   - substring matching let "fasciste" match inside "antifasciste";
 *   - concatenating FR and EN doubled every count;
 *   - a 2,500-word political essay that merely mentioned fascism was flagged
 *     as a solemn commemorative text.
 * v2 follows standard text-classification practice (see the register and
 * sensitive-topic literature): word-boundary matching to avoid substring hits,
 * concept grouping so a term family counts once, term weighting (mass
 * atrocities > political themes), and position weighting (a concept in the
 * title or excerpt is the announced subject, not an incidental mention).
 *
 * Usage:
 *   node scripts/audit-blog-pathos.mjs            # table
 *   node scripts/audit-blog-pathos.mjs --dry-run  # summary only
 *   node scripts/audit-blog-pathos.mjs --json     # machine-readable
 *   node scripts/audit-blog-pathos.mjs --explain  # show grave concepts per note
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";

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

// Grave concepts, grouped so a term family counts once. `weight` distinguishes
// a mass atrocity (3), a personal tragedy (2) and a political theme (1) that a
// political essay may legitimately mention without being a solemn text.
const GRAVE_CONCEPTS = [
  { id: "genocide", weight: 3, re: /\b(génocides?|génocidaires?|extermination|holocauste|shoah|massacres?)\b/giu },
  { id: "sexual-violence", weight: 3, re: /\b(viols?|excision|mutilations? génitales?|agressions? sexuelles?|violences? sexuelles?)\b/giu },
  { id: "femicide", weight: 3, re: /\bféminicides?\b/giu },
  { id: "slavery", weight: 3, re: /\b(esclavages?|esclavagistes?|esclaves?|traite négrière)\b/giu },
  { id: "mass-atrocity", weight: 2, re: /\b(meurtres?|meurtri(?:er|ère)s?|assassinats?|homicides?|déportations?|travail forcé|crimes? de guerre|crimes? contre l'humanité)\b/giu },
  { id: "mourning", weight: 2, re: /\b(deuils?|commémorations?|hommage aux victimes|suicides?)\b/giu },
  { id: "war", weight: 1, re: /\b(guerres?|conflits? armés?|bombardements?)\b/giu },
  { id: "fascism", weight: 1, re: /\b(fascismes?|fascistes?|nazisme|nazis?|néonazis?)\b/giu },
  { id: "colonialism", weight: 1, re: /\b(colonialismes?|colonisation|apartheid|décolonisation)\b/giu },
  { id: "imperialism", weight: 1, re: /\bimpérialismes?\b/giu },
];

function splitFrontmatter(raw) {
  if (!raw.startsWith("---")) return { frontmatter: {}, body: raw };
  const end = raw.indexOf("\n---", 3);
  if (end < 0) return { frontmatter: {}, body: raw };
  const fmText = raw.slice(3, end).trim();
  const body = raw.slice(end + 4).replace(/^\n/, "");
  let frontmatter = {};
  try {
    frontmatter = fmText ? parseYaml(fmText) : {};
  } catch {
    frontmatter = {};
  }
  return { frontmatter, body };
}

/** The announced subject: title + excerpt + the opening of the body. */
function announcedZone(frRaw, enRaw) {
  const fr = splitFrontmatter(frRaw);
  const en = splitFrontmatter(enRaw);
  return [
    fr.frontmatter.title,
    fr.frontmatter.excerpt,
    en.frontmatter.title,
    en.frontmatter.excerpt,
    fr.body.slice(0, 500),
    en.body.slice(0, 300),
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * Return the grave concepts present in `text`, each once, with its weight.
 * @param {string} text
 * @returns {{ ids: string[], score: number }}
 */
function collectGraveConcepts(text) {
  const ids = [];
  let score = 0;
  if (!text) return { ids, score };

  for (const concept of GRAVE_CONCEPTS) {
    concept.re.lastIndex = 0;
    const match = concept.re.exec(text);
    if (!match) continue;
    ids.push(concept.id);
    score += concept.weight;
  }
  return { ids, score };
}

/**
 * Decide whether a note's subject is grave (exempt from the pathos signals).
 * Rules (documented, deterministic):
 *   - a mass-atrocity / sexual-violence / femicide / slavery / mourning concept
 *     in the announced subject (title or excerpt) -> grave;
 *   - two distinct political themes (war, fascism, colonialism, imperialism) in
 *     the announced subject -> grave;
 *   - one political theme in the announced subject AND a high aggregate score
 *     (>= 4) -> grave.
 * A political essay that merely mentions fascism in its body does NOT qualify.
 * @param {string} announced title + excerpt + opening
 * @param {string} body body text
 */
function assessGrave(announced, body) {
  const total = collectGraveConcepts(`${announced}\n${body}`);
  // Concepts in the announced subject only: title + excerpt + opening. A body
  // mention must never leak into the central zone, so it is measured on the
  // announced string alone, not on a leading slice of the whole text.
  const central = collectGraveConcepts(announced);
  const centralIds = central.ids;
  const centralScore = central.score;
  const weightOf = (id) => GRAVE_CONCEPTS.find((x) => x.id === id)?.weight ?? 0;
  const coreCentral = centralIds.some((id) => weightOf(id) >= 2);
  const politicalCentral = centralIds.filter((id) => weightOf(id) === 1).length;
  const solemn =
    coreCentral || politicalCentral >= 2 || (politicalCentral >= 1 && total.score >= 4);
  return {
    ids: total.ids,
    score: total.score,
    centralIds,
    centralScore,
    coreCentral,
    politicalCentral,
    solemn,
  };
}

function count(text, list) {
  const lower = text.toLowerCase();
  return list.reduce((n, kw) => n + (lower.split(kw).length - 1), 0);
}

function hasAny(text, list) {
  const lower = text.toLowerCase();
  return list.some((kw) => lower.includes(kw));
}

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

function registerOf(slug, solemn) {
  if (solemn) return "solennel";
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

  // The announced subject (title + excerpt + opening) decides the register;
  // body mentions alone must not exempt a note.
  const announced = announcedZone(fr, en);
  const body = `${splitFrontmatter(fr).body}\n${splitFrontmatter(en).body}`;
  const grave = assessGrave(announced, body);
  const register = registerOf(slug, grave.solemn);

  const combined = `${fr}\n${en}`;
  const opening = `${fr.slice(0, 2600)}\n${en.slice(0, 2600)}`;
  const pop = hasAny(combined, POP);
  const humor = hasAny(combined, HUMOR);
  const immersion =
    hasAny(opening, SCENE_OPEN) ||
    count(opening, ["vous ", "your ", "you "]) >= 3;

  let status;
  if (grave.solemn) status = "exempt (grave)";
  else if (immersion && (pop || humor)) status = "complet";
  else if (pop || humor || immersion) status = "partiel";
  else status = "a travailler";

  return { slug, register, pop, humor, immersion, status, grave };
}

const isMain =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  const args = process.argv.slice(2);
  const json = args.includes("--json");
  const dry = args.includes("--dry-run");
  const explain = args.includes("--explain");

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
        const graveNote = explain
          ? `  grave={score:${r.grave.score}, central:${r.grave.centralScore}, ids:[${r.grave.ids.join(",")}]}`
          : "";
        console.log(`  ${r.status.padEnd(14)} [${flags}] ${r.slug}${graveNote}`);
      }
    }
    const todo = rows.filter((r) => r.status === "a travailler").length;
    console.log(`\n${todo} note(s) with no pathos signal - manual review.`);
  }
}

export {
  GRAVE_CONCEPTS,
  collectGraveConcepts,
  assessGrave,
  announcedZone,
  splitFrontmatter,
  registerOf,
  auditNote,
  count,
  hasAny,
};

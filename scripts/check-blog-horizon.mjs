#!/usr/bin/env node
// check-blog-horizon.mjs - NF-BLOG-007 : une analyse ne ferme pas l'horizon.
//
// POURQUOI CE GARDE EXISTE
//   Un texte qui denonce justement un mecanisme peut finir par enseigner
//   l'impuissance : le lecteur comprend le probleme et repart sans prise. La
//   regle editoriale (NF-BLOG-007) demande l'inverse : l'analyse doit donner a
//   penser et laisser ouverts des possibles, inspires de ce qui a deja marche.
//
// CE QUE LE GARDE NE FAIT PAS
//   Il ne juge pas le ton d'un texte : il mesure trois signatures mecaniques et
//   laisse l'humain trancher sur le reste.
//
// PERIMETRE (la regle est conditionnelle, pas universelle)
//   Inclus : les categories politiques (voir POLICY_CATEGORIES) et toute note qui
//   declare `horizon: required` dans son entete.
//   Exclus : culture et medias, creation et methode, annonces, sante, societe au
//   sens large. Une critique de disque, une annonce de projet ou une note
//   commemorative n'ont pas a proposer de debouches : en imposer un produirait du
//   remplissage, ce que la charte interdit.
//
// TROIS NIVEAUX
//   1. fail : une formule de fermeture affirmee comme verdict du texte
//      ("il n'y a rien a faire", "aucune solution n'existe", "l'espoir est mort").
//      Une citation, une these attribuee ou une formule nommee ne declenche pas.
//   2. fail : une note qui annonce un programme (titre ou slug : programme,
//      propositions, que faire, solutions, pistes) ou qui declare
//      `horizon: required` doit porter un bloc constructif (ce qui a marche, ce
//      qu'on peut faire, pistes, propositions).
//   3. plancher : une note du perimetre doit ouvrir au moins une porte (une
//      possibilite enoncee, un cas documente, une piste). Les notes anterieures a
//      la regle sont inscrites dans scripts/horizon-baseline.json ; le cliquet
//      interdit d'y ajouter et exige de retirer une entree devenue conforme.
//
// USAGE
//   node scripts/check-blog-horizon.mjs             audit, code 1 si ecart dur
//   node scripts/check-blog-horizon.mjs --report     tableau seul
//   node scripts/check-blog-horizon.mjs --self-test  prouve que le garde bloque

import fs from "node:fs";
import path from "node:path";

const CONTENT_DIR = path.resolve("content/blog");
const BASELINE_FILE = path.resolve("scripts/horizon-baseline.json");
const EXEMPTIONS_FILE = path.resolve("scripts/horizon-exemptions.json");

/** Categories ou une analyse politique est attendue. Meme liste que l'audit
 *  des normes (audit-blog-standards.mjs) pour ne pas creer deux verites. */
const POLICY_CATEGORIES = new Set([
  "Économie politique",
  "Démocratie & Société",
  "Philosophie politique",
  "Travail & Démocratie",
  "Justice & Société",
  "Urbanisme & Société",
  "Political Economy",
  "Democracy & Society",
  "Political Philosophy",
  "Justice & Society",
]);

/** Formules de fermeture : elles nient toute prise. Tres haute precision. */
const CLOSING = [
  /il n'y a rien (?:a|à) faire/iu,
  /il n'y a plus rien (?:a|à) faire/iu,
  /on ne peut rien (?:y )?faire(?=\s*(?:[.,;:!?»]|$))/iu,
  /aucune solution n'existe/iu,
  /il n'existe aucune solution/iu,
  /rien ne changera jamais/iu,
  /tout espoir est perdu/iu,
  /l'espoir est mort/iu,
  /nous sommes condamn/iu,
  /c'est sans issue/iu,
  /there is nothing to be done/iu,
  /nothing can be done/iu,
  /no solution exists/iu,
  /nothing will ever change/iu,
  /all hope is lost/iu,
  /hope is dead/iu,
  /we are doomed/iu,
  /there is no way out/iu,
];

/** Formules ambigues : signalees, jamais bloquantes (un seuil, une echeance ou
 *  un slogan adverse peuvent les employer legitimement). */
const AMBIGUOUS = [
  /il n'y a pas d'alternative/iu,
  /il est (?:deja |déjà )?trop tard/iu,
  /rien ne peut changer/iu,
  /there is no alternative/iu,
  /it is (?:already )?too late/iu,
  /nothing can change/iu,
];

/** Un indice de citation, de these attribuee ou de formule nommee : la phrase
 *  rapportee n'est pas le verdict du texte. */
/** Un retournement dans la meme ligne : la formule est un decor, pas un verdict.
 *  Seul un retournement QUI SUIT la formule compte ("..., mais", ". Yet"). */
const REFUTATION =
  /(?:,\s*(?:mais|or|pourtant|cependant|toutefois)\b|\b(?:yet|but|however)\b|\ben r[eé]alit[eé]\b|\bin reality\b)/iu;

const ATTRIBUTION =
  /[«»"]|\bformule\b|\bslogan\b|\bthese\b|\bthèse\b|\bpretend|\bprétend|\brepete|\brépète|\bmythe\b|\bTINA\b|\bcitation\b|\bdisai(?:t|ent)\b|\bmots? d[eu]\b|\bquote[sd]?\b|\bslogan\b|\bon (?:vous |nous )?(?:dit|repete|répète|assure)\b|\bqui (?:vous |nous )?(?:assure|repete|répète|promet)\b|\ble discours\b|\bla voix\b|\bl'argument\b|\bselon\b|\bwe are told\b|\bthey say\b|\bthe (?:argument|voice|claim|message|discourse)\b|\bassur(?:ing|es|e) (?:you|us)\b|\baccording to\b/iu;

/** Une porte ouverte : une possibilite enoncee, un cas qui a marche, une piste. */
const OPENING = [
  /\bon peut\b/iu,
  /\bon pourrait\b/iu,
  /\bil est possible\b/iu,
  /\bil existe\b/iu,
  /\bil existe des\b/iu,
  /\bnous pouvons\b/iu,
  /\bce qui (?:a (?:deja |déjà )?march(?:e|é)?|fonctionne|reussit|réussit)\b/iu,
  /\bce qui a marche\b/iu,
  /\bdes cas document/iu,
  /\bexperiences? (?:document|reussi|concluante)/iu,
  /\bexpériences? (?:document|réussi|concluante)/iu,
  /\bpistes?\b/iu,
  /\bsolutions?\b/iu,
  /\bpropositions?\b/iu,
  /\bwe can\b/iu,
  /\bwe could\b/iu,
  /\bit is possible\b/iu,
  /\bwhat works\b/iu,
  /\bwhat has worked\b/iu,
];

/** Un bloc constructif : un titre ou un paragraphe qui porte une reponse. */
const CONSTRUCTIVE_BLOCK = [
  /ce qui (?:a (?:deja |déjà )?march(?:e|é)?|fonctionne|reussit|réussit)/iu,
  /ce qu'on peut faire/iu,
  /ce qu'il (?:reste|faut) (?:a|à) faire/iu,
  /que faire/iu,
  /pistes? (?:concretes|concrètes|d'action)/iu,
  /solutions? (?:concretes|concrètes)/iu,
  /propositions?/iu,
  /horizon/iu,
  /a l'echelle|à l'échelle/iu,
  /what works/iu,
  /what has worked/iu,
  /what can be done/iu,
  /way forward/iu,
  /concrete steps/iu,
  /documented experiments/iu,
];

function parseFile(text) {
  const fm = text.startsWith("---") ? text.slice(3, text.indexOf("\n---", 3)) : "";
  const body = text.startsWith("---") ? text.slice(text.indexOf("\n---", 3) + 4) : text;
  const get = (key) => fm.match(new RegExp(`^${key}:\\s*"?([^"\\n]+)"?\\s*$`, "m"))?.[1]?.trim() ?? "";
  return {
    category: get("category"),
    title: get("title"),
    slug: get("slug"),
    status: get("status"),
    horizon: get("horizon"),
    body,
  };
}

const stripLinks = (text) => text.replace(/\[[^\]]*\]\([^)]*\)/gu, " ");
const articles = (text) => stripLinks(text).split(/\n+/);

/** @returns {{failures: string[], warnings: string[]}} */
export function analyse(id, { category, title, slug, horizon, body, bodyEn = "" }, options = {}) {
  const failures = [];
  const warnings = [];
  const scope = options.scope;
  if (!scope) return { failures, warnings };

  for (const [label, text] of [["French", body], ["English", bodyEn]]) {
    if (!text) continue;
    for (const line of articles(text)) {
      const quoted = ATTRIBUTION.test(line);
      const closing = CLOSING.map((re) => re.exec(line)).find(Boolean);
      const reversed = closing ? REFUTATION.test(line.slice(closing.index + closing[0].length)) : false;
      if (!quoted && !reversed && closing) {
        failures.push(`${id}: ${label} line closes the horizon ("${line.trim().slice(0, 90)}") - open a door or attribute the formula`);
      }
      if (!quoted && AMBIGUOUS.some((re) => re.test(line))) {
        warnings.push(`${id}: ${label} ambiguous closing formula ("${line.trim().slice(0, 80)}") - confirm the text refutes it`);
      }
    }
  }

  // Seule une declaration explicite engage l'auteur : le titre ou le slug ne
  // disent pas si la note propose un programme ou critique celui des autres.
  const declared = horizon === "required";
  if (declared) {
    const hasBlock = CONSTRUCTIVE_BLOCK.some((re) => re.test(body)) || CONSTRUCTIVE_BLOCK.some((re) => re.test(bodyEn));
    if (!hasBlock) {
      failures.push(`${id}: declares horizon: required but carries no constructive block (ce qui a marche / ce qu'on peut faire / pistes / propositions)`);
    }
  }

  if (!OPENING.some((re) => re.test(body))) {
    if (options.baselined) {
      options.usedBaseline?.push(id);
    } else {
      failures.push(`${id}: no opening (a stated possibility, a documented case, a path) - NF-BLOG-007, or register the note in scripts/horizon-baseline.json`);
    }
  }

  return { failures, warnings };
}

function loadJson(file, fallback) {
  if (!fs.existsSync(file)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}

function runAudit() {
  const exemptions = loadJson(EXEMPTIONS_FILE, { notes: {} });
  const baseline = loadJson(BASELINE_FILE, { notes: [] });
  const baselineSet = new Set(baseline.notes ?? []);
  const usedBaseline = [];
  const usedExemptions = new Set();

  const files = fs
    .readdirSync(CONTENT_DIR)
    .filter((f) => f.endsWith(".md") && !f.endsWith(".en.md"))
    .sort();

  const failures = [];
  const warnings = [];
  let scoped = 0;
  let outOfScope = 0;
  let drafts = 0;

  for (const file of files) {
    const id = file.replace(/\.md$/, "");
    const fr = parseFile(fs.readFileSync(path.join(CONTENT_DIR, file), "utf8"));
    if (fr.status === "draft") {
      drafts += 1;
      continue;
    }
    const enPath = path.join(CONTENT_DIR, `${id}.en.md`);
    const bodyEn = fs.existsSync(enPath) ? parseFile(fs.readFileSync(enPath, "utf8")).body : "";

    const inScope = POLICY_CATEGORIES.has(fr.category) || fr.horizon === "required";
    if (!inScope) {
      outOfScope += 1;
      continue;
    }
    const exemption = exemptions.notes?.[id];
    if (exemption) {
      usedExemptions.add(id);
      if (!exemption.reason || exemption.reason.trim().length < 40) {
        failures.push(`${id}: exemption without a motivated reason (40 characters minimum)`);
      }
      continue;
    }
    scoped += 1;
    const result = analyse(
      id,
      { category: fr.category, title: fr.title, slug: fr.slug, horizon: fr.horizon, body: fr.body, bodyEn },
      { scope: true, baselined: baselineSet.has(id), usedBaseline },
    );
    failures.push(...result.failures);
    warnings.push(...result.warnings);
  }

  for (const id of Object.keys(exemptions.notes ?? {})) {
    if (!usedExemptions.has(id)) {
      failures.push(`${id}: stale exemption - the note is out of scope, deleted or now compliant; remove it from scripts/horizon-exemptions.json`);
    }
  }
  for (const id of baselineSet) {
    if (!usedBaseline.includes(id)) {
      failures.push(`${id}: stale baseline entry - the note now passes or is out of scope; remove it from scripts/horizon-baseline.json`);
    }
  }

  const report = [
    `Horizon guard: ${scoped} note(s) in scope, ${outOfScope} out of scope (culture, medias, creation, annonces, sante, societe), ${drafts} draft(s) skipped.`,
    `Baseline (notes written before the rule): ${usedBaseline.length} still open, ${baselineSet.size - usedBaseline.length} to prune.`,
  ];
  console.log(report.join("\n"));

  if (process.argv.includes("--report")) {
    for (const w of warnings) console.log(`  warning ${w}`);
    return 0;
  }
  for (const w of warnings) console.log(`  warning ${w}`);
  if (failures.length > 0) {
    console.error(`Horizon guard failed with ${failures.length} issue(s):`);
    for (const f of failures) console.error(`  - ${f}`);
    return 1;
  }
  console.log("Horizon guard passed.");
  return 0;
}

function selfTest() {
  const ok = [];
  const fail = [];
  const base = { category: "Économie politique", title: "Une note", slug: "une-note", horizon: "", body: "Le texte explique un mecanisme. On peut mesurer l'effet.", bodyEn: "" };

  const run = (label, note, expected, options = { scope: true }) => {
    const { failures } = analyse("fixture", { ...base, ...note }, options);
    const got = failures.length > 0;
    (got === expected ? ok : fail).push(`${label} (attendu ${expected ? "echec" : "passage"}, obtenu ${got ? "echec" : "passage"})`);
  };

  run("formule de fermeture affirmee", { body: "On peut agir. La conclusion est simple : il n'y a rien a faire." }, true);
  run("formule de fermeture citee", { body: "On peut agir. Le slogan adverse disait « il n'y a rien a faire », et le texte le refute." }, false);
  run("formule ambigue citee", { body: "On peut agir. « Il n'y a pas d'alternative », repete la formule neoliberale." }, false);
  run("aucune porte ouverte", { body: "Le texte decrit le probleme et s'arrete la." }, true);
  run("formule de fermeture retournee dans la ligne", { body: "On peut agir. Rien ne peut etre fait, dit-on ; or tout ce qui suit montre le contraire." }, false);
  run("description spatiale, pas une fermeture", { body: "On peut marcher. Des zones ou l'on ne peut rien faire a pied, sans trottoir." }, false);
  run("note hors perimetre", {}, false, { scope: false });
  run("titre qui parle de programme sans declaration", { title: "Un programme pour demain", body: "On peut agir." }, false);
  run("formule attribuee a une voix adverse", { body: "On peut agir. La voix qui vous assure qu'il n'y a rien a faire." }, false);
  run("formule attribuee en anglais", { body: "We can act. The voice assuring you there is nothing to be done.", bodyEn: "We can act. The voice assuring you there is nothing to be done." }, false);
  run("declare required sans bloc", { horizon: "required", body: "On peut agir." }, true);
  run("declare required avec ce qu'il reste a faire", { horizon: "required", body: "On peut agir.\n\n## Ce qu'il reste a faire\n\nTrois gestes concrets." }, false);
  run("plancher avec baseline", { body: "Le texte decrit le probleme et s'arrete la." }, false, { scope: true, baselined: true, usedBaseline: [] });

  console.log(`Self-test horizon: ${ok.length} passed, ${fail.length} failed.`);
  for (const f of fail) console.error(`  - ${f}`);
  return fail.length === 0 ? 0 : 1;
}

if (process.argv.includes("--self-test")) {
  process.exit(selfTest());
} else {
  process.exit(runAudit());
}

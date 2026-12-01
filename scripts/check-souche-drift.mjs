#!/usr/bin/env node
/**
 * Garde de derive entre le moteur de Souche et sa copie dans la vitrine.
 *
 * POURQUOI UNE GARDE, ET PAS UNE BONNE INTENTION
 * Une copie « qu'on pensera a mettre a jour » derive toujours : on corrige un bug dans le
 * depot de Souche, la vitrine garde l'ancien, et la demonstration montre un resultat que le
 * produit ne produit plus. Le manifeste porte l'empreinte de la SOURCE au moment de la
 * copie, donc deux derives sont attrapees :
 *   1. la copie a ete modifiee a la main (empreinte de la copie differente du manifeste) ;
 *   2. la source a avance sans recopie (empreinte de la source differente du manifeste).
 *
 * Usage :
 *   node scripts/check-souche-drift.mjs           # verifie
 *   node scripts/check-souche-drift.mjs --update  # recopie et reecrit le manifeste
 *   node scripts/check-souche-drift.mjs --selftest
 */
import { readFileSync, writeFileSync, existsSync, readdirSync, copyFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const root = new URL("..", import.meta.url).pathname;
const target = root + "lib/souche";
const sourceRoot = root + "../souche/src";
const sourceEngine = sourceRoot + "/engine";

/**
 * La liste vient de la SOURCE, pas de la copie.
 *
 * POURQUOI : la premiere version listait le contenu du dossier de destination. Un module
 * neuf cote source n'y apparaissait donc jamais, la copie ne le recevait pas, et son import
 * echouait a la compilation de la vitrine (mesure : `engine/lv.ts` ajoute, copie muette,
 * `Cannot find module './lv'`). Une liste qui nie l'existence d'un fichier ne peut pas le
 * garder.
 */
const sourceAvailableAtLoad = existsSync(sourceEngine);
const COPIED = sourceAvailableAtLoad
  ? [
      ...readdirSync(sourceEngine).filter((name) => name.endsWith(".ts")).map((name) => ["engine/" + name, sourceEngine + "/" + name]),
      ["geometry.ts", sourceRoot + "/app/charts/geometry.ts"],
      ["localize.ts", sourceRoot + "/app/charts/localize.ts"],
      // La suite de conformite est copiee comme le moteur : c'est ce qui garantit que
      // les deux cotes comparent leurs resultats a la MEME reference, au lieu de la
      // tenir a jour chacun de son cote. Le runner importe "../engine", donc le meme
      // fichier resout correctement dans lib/souche/conformance comme dans
      // souche/src/conformance : aucune divergence n'est necessaire.
      ["conformance/cases.json", sourceRoot + "/conformance/cases.json"],
      ["conformance/golden.json", sourceRoot + "/conformance/golden.json"],
      ["conformance/runner.ts", sourceRoot + "/conformance/runner.ts"],
    ]
  : [];

const sha = (path) => createHash("sha256").update(readFileSync(path)).digest("hex");
/**
 * La copie n'est pas un `cp` : les imports qui remontent vers `src/engine` deviennent des
 * imports locaux, sinon la copie ne compile pas. La transformation est appliquee des deux
 * cotes (copie et source) avant l'empreinte, donc elle ne peut pas creer de faux ecart.
 */
const adjustImports = (content) => content.replaceAll('"../../engine/', '"./engine/');
/**
 * Empreinte de la copie, ou null si le fichier n'existe pas encore.
 *
 * POURQUOI PAS UNE LECTURE DIRECTE
 * Un module neuf cote source n'a pas de copie : la premiere version plantait en ENOENT au
 * lieu de nommer le probleme (mesure : `engine/isolation.ts`). Une garde qui plante ne dit
 * pas quoi faire ; une garde qui parle, si.
 */
const copyHash = (name) => (existsSync(target + "/" + name) ? sha(target + "/" + name) : null);
const sourceHash = (name, sourcePath) =>
  createHash("sha256").update(adjustImports(readFileSync(sourcePath, "utf8"))).digest("hex");

function manifestPath() {
  return target + "/MANIFEST.json";
}

function update() {
  for (const [name, sourcePath] of COPIED) {
    if (!existsSync(sourcePath)) throw new Error(`source absente : ${sourcePath}`);
    writeFileSync(target + "/" + name, adjustImports(readFileSync(sourcePath, "utf8")));
  }
  const manifest = {
    generatedBy: "scripts/check-souche-drift.mjs --update",
    source: "souche/src (moteur, conformite) et souche/src/app/charts (geometrie et traduction)",
    // La copie herite de la licence de la source, et cet identifiant est ecrit
    // par le generateur : libre a la main, il deriverait au premier --update.
    license: "AGPL-3.0-or-later",
    files: Object.fromEntries(COPIED.map(([name, sourcePath]) => [name, sourceHash(name, sourcePath)])),
  };
  writeFileSync(manifestPath(), JSON.stringify(manifest, null, 2) + "\n");
  console.log(`copie mise a jour : ${COPIED.length} fichiers`);
}

/** La garde, separable du disque pour etre testee. */
export function drift(copyHashes, sourceHashes, manifestHashes, sourceAvailable = true) {
  const problems = [];
  for (const [name, expected] of Object.entries(manifestHashes)) {
    if (copyHashes[name] === null || copyHashes[name] === undefined) {
      problems.push(`fichier absent de la copie : ${name}`);
    } else if (copyHashes[name] !== expected) {
      problems.push(`copie modifiee a la main : ${name}`);
    }
    if (sourceAvailable && sourceHashes[name] !== undefined && sourceHashes[name] !== expected) {
      problems.push(`source plus recente que la copie : ${name}`);
    }
  }
  for (const name of Object.keys(copyHashes)) {
    if (!(name in manifestHashes)) problems.push(`fichier copie absent du manifeste : ${name}`);
  }
  return problems;
}

function selftest() {
  const manifest = { "engine/rng.ts": "aaa" };
  const cases = [
    ["copie intacte", { "engine/rng.ts": "aaa" }, { "engine/rng.ts": "aaa" }, manifest, true, 0],
    ["copie editee", { "engine/rng.ts": "bbb" }, { "engine/rng.ts": "aaa" }, manifest, true, 1],
    ["source avancee", { "engine/rng.ts": "aaa" }, { "engine/rng.ts": "ccc" }, manifest, true, 1],
    ["source absente du poste", { "engine/rng.ts": "aaa" }, {}, manifest, false, 0],
    ["fichier en trop", { "engine/rng.ts": "aaa", "engine/x.ts": "ddd" }, {}, manifest, false, 1],
    ["copie absente (module neuf)", { "engine/rng.ts": null }, { "engine/rng.ts": "aaa" }, manifest, true, 1],
  ];
  let failures = 0;
  for (const [name, copyHashes, sourceHashes, manifestHashes, sourceAvailable, expected] of cases) {
    const found = drift(copyHashes, sourceHashes, manifestHashes, sourceAvailable).length;
    const ok = found === expected;
    if (!ok) failures += 1;
    console.log(`${ok ? "OK  " : "ECHEC"} ${name} : ${found} defaut(s) (attendu ${expected})`);
  }
  // Regime de parite : une divergence declaree passe, une non declarea echoue, et une
  // entree qui ne correspond a rien est obsolete (c'est elle qui ferait oublier la garde).
  const parite = [
    ["divergence declaree acceptee", reconcile(["engine/rng.ts : hash different"], [{ file: "engine/rng.ts", reason: "adaptation", date: "2026-11-30" }], {}, {}).problems.length, 0],
    ["divergence non declaree refusee", reconcile(["engine/rng.ts : hash different"], [], {}, {}).problems.length, 1],
    ["entree obsolete signalee", reconcile([], [{ file: "engine/rng.ts", reason: "adaptation", date: "2026-11-30" }], {}, {}).obsolete.length, 1],
    ["entree sans raison refusee", reconcile(["engine/x.ts : hash different"], [{ file: "engine/x.ts", date: "2026-11-30" }], {}, {}).obsolete.length, 1],
  ];
  for (const [name, found, expected] of parite) {
    const ok = found === expected;
    if (!ok) failures += 1;
    console.log(`${ok ? "OK  " : "ECHEC"} ${name} : ${found} (attendu ${expected})`);
  }
  const total = cases.length + parite.length;
  console.log(failures === 0 ? `autotest : ${total}/${total}` : `autotest : ${failures} echec(s)`);
  process.exit(failures === 0 ? 0 : 1);
}

/**
 * Regime de parite : une divergence DECLAREE n'est plus une erreur, et une entree
 * qui ne correspond plus a aucune divergence est une erreur.
 *
 * Pure, donc testable sans toucher au disque. Chaque message de derive commence
 * par le chemin du fichier, ce qui permet d'associer une divergence declaree a son
 * message sans analyser de texte libre.
 */
export function reconcile(problems, declared, copyHashes, sourceHashes) {
  const kept = [];
  const cited = new Set();
  for (const problem of problems) {
    const entry = declared.find((candidate) => problem.startsWith(candidate.file));
    if (entry) {
      cited.add(entry.file);
      continue;
    }
    kept.push(problem);
  }
  const obsolete = declared
    .filter((entry) => !cited.has(entry.file))
    .map((entry) => `divergence declaree mais absente : ${entry.file} (entree obsolete, la retirer)`);
  const invalid = declared
    .filter((entry) => !entry.reason || !entry.date)
    .map((entry) => `divergence declaree sans raison ou sans date : ${entry.file}`);
  return { problems: kept, obsolete: [...obsolete, ...invalid] };
}

const args = new Set(process.argv.slice(2));
if (args.has("--selftest")) selftest();
if (args.has("--update")) {
  update();
  process.exit(0);
}

if (!existsSync(manifestPath())) {
  console.error("ECHEC : manifeste absent, lancer --update");
  process.exit(1);
}
const manifest = JSON.parse(readFileSync(manifestPath(), "utf8"));
const sourceAvailable = existsSync(sourceEngine);
const copyHashes = Object.fromEntries(COPIED.map(([name]) => [name, copyHash(name)]));
const sourceHashes = sourceAvailable
  ? Object.fromEntries(COPIED.map(([name, sourcePath]) => [name, existsSync(sourcePath) ? sourceHash(name, sourcePath) : undefined]))
  : {};

const rawProblems = drift(copyHashes, sourceHashes, manifest.files, sourceAvailable);
const divergencePath = target + "/DIVERGENCE.json";
const declared = existsSync(divergencePath) ? (JSON.parse(readFileSync(divergencePath, "utf8")).files ?? []) : [];
const { problems, obsolete } = reconcile(rawProblems, declared, copyHashes, sourceHashes);

if (obsolete.length > 0) {
  for (const problem of obsolete) console.error(`ECHEC : ${problem}`);
  process.exit(1);
}
if (declared.length > 0) {
  console.log(`divergences declarees : ${declared.map((entry) => entry.file).join(", ")}`);
}
if (problems.length > 0) {
  for (const problem of problems) console.error(`ECHEC : ${problem}`);
  console.error("corriger par : node scripts/check-souche-drift.mjs --update (et committer la copie)");
  process.exit(1);
}
console.log(`OK : copie conforme au manifeste (${Object.keys(copyHashes).length} fichiers${sourceAvailable ? ", source comparee" : ", source absente"})`);

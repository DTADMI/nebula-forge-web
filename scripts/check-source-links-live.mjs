#!/usr/bin/env node
/**
 * Verifie que les liens de sources du corpus repondent encore.
 *
 * POURQUOI CE SCRIPT EXISTE (2026-11-13)
 * Le corpus porte 1 734 liens uniques. Une passe d'ecriture verifie qu'un lien existe
 * au moment ou on l'ajoute (Crossref, Open Library) ; rien ne verifie qu'il répond
 * encore six mois plus tard. Un DOI mort est pire qu'une entrée sans lien, parce qu'il
 * a l'apparence d'une preuve et renvoie une erreur.
 *
 * TROIS ÉTATS, PAS DEUX - ET C'EST LE POINT
 * Un 403 n'est pas un lien mort : c'est un éditeur qui refuse les robots (Taylor &
 * Francis, Cairn, JSTOR, Elsevier le font massivement). Confondre les deux ferait
 * supprimer des liens parfaitement valides, ou pire, faire croire a une verification
 * qui n'a pas eu lieu. Le script distingue donc :
 *   - ok        : 200, 202, 3xx ;
 *   - protégé   : 401, 403, 429 - le lien existe, l'acces est filtre ;
 *   - mort      : 404, 410, 500+ répété - a vérifier a la main, puis a retirer ;
 *   - muet      : pas de réponse (delai depasse).
 *
 * Mesure du 2026-11-13 sur les 85 DOI ajoutes dans la session : 32 en 200, 3 en 202,
 * 50 en 403, ZERO en 404. Les liens ajoutes resolvent tous.
 *
 * usage:
 *   node scripts/check-source-links-live.mjs --self-test
 *   node scripts/check-source-links-live.mjs --limit 40
 *   node scripts/check-source-links-live.mjs --limit 40 --only doi --json /tmp/liens.json
 */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BLOG = join(process.cwd(), "content/blog");
const args = process.argv.slice(2);
function flag(name, fallback) {
  const index = args.indexOf(name);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
}
const LIMIT = Number(flag("--limit", 60));
const ONLY = flag("--only", "all");
const JSON_OUT = args.includes("--json") ? flag("--json", null) : null;

/** Classe un code HTTP. Fonction pure : elle a son autotest, sans reseau. */
export function classify(code) {
  if (code >= 200 && code < 400) return "ok";
  if (code === 401 || code === 403 || code === 429) return "protégé";
  if (code === 404 || code === 410 || code >= 500) return "mort";
  if (code === 0 || code === 408) return "muet";
  return "indetermine";
}

/**
 * Extrait les destinations de liens markdown en respectant les PARENTHESES
 * EQUILIBREES. Les DOI Elsevier en contiennent (« 10.1016/0030-5073(76)90005-2 ») :
 * couper a la première parenthèse fermante fabriquait de faux 404 lors du premier
 * essai de verification, et un faux 404 fait supprimer un lien valide.
 */
export function extractLinks(text) {
  const urls = new Set();
  let cursor = 0;
  while (true) {
    const start = text.indexOf("](http", cursor);
    if (start < 0) break;
    const index = start + 2;
    let depth = 1; // la parenthèse ouvrante de la destination est déjà consommee
    let end = index;
    while (end < text.length) {
      const char = text[end];
      if (char === "(") depth += 1;
      else if (char === ")") {
        depth -= 1;
        if (depth === 0) break;
      } else if (char === " " || char === "\n") break;
      end += 1;
    }
    urls.add(text.slice(index, end));
    cursor = end;
  }
  return [...urls];
}

function collect() {
  const urls = new Set();
  for (const file of readdirSync(BLOG).filter((name) => name.endsWith(".md"))) {
    for (const url of extractLinks(readFileSync(join(BLOG, file), "utf8"))) {
      if (ONLY === "doi" && !url.includes("doi.org")) continue;
      if (ONLY === "openlibrary" && !url.includes("openlibrary.org")) continue;
      if (ONLY === "wikipedia" && !url.includes("wikipedia.org")) continue;
      urls.add(url.replace(/[.,;]+$/u, ""));
    }
  }
  return [...urls].sort();
}

async function once(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(url, {
      redirect: "follow",
      signal: controller.signal,
      headers: { "User-Agent": "Mozilla/5.0 (compatible; NebulaForge-linkcheck)" },
    });
    return response.status;
  } catch {
    return 0;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Deux essais pour les états transitoires.
 *
 * Mesure du 2026-11-13 : le premier passage a classe « mort » un DOI Frontiers qui
 * repondait 200 vingt minutes plus tard, et « muet » un DOI qui repondait 302. Un 5xx
 * ou un delai depasse n'est pas une preuve de disparition ; sans ce reessai, le script
 * aurait fait retirer deux liens valides.
 */
async function check(url) {
  const first = await once(url);
  const state = classify(first);
  if (state !== "mort" && state !== "muet") return first;
  await new Promise((resolve) => setTimeout(resolve, 2000));
  return once(url);
}

function selfTest() {
  const cases = [
    [200, "ok"], [202, "ok"], [301, "ok"], [403, "protégé"], [429, "protégé"],
    [404, "mort"], [410, "mort"], [503, "mort"], [0, "muet"],
  ];
  let failures = 0;
  for (const [code, expected] of cases) {
    const got = classify(code);
    if (got !== expected) {
      failures += 1;
      console.log(`FAIL code ${code} : ${got}, attendu ${expected}`);
    }
  }
  const links = extractLinks("[DOI 10.1016/0030-5073(76)90005-2](https://doi.org/10.1016/0030-5073(76)90005-2) et [x](https://exemple.ca/a)");
  if (!links.includes("https://doi.org/10.1016/0030-5073(76)90005-2")) {
    failures += 1;
    console.log("FAIL parenthèse equilibree : le DOI Elsevier est tronque");
  }
  if (failures > 0) {
    console.error(`autotest: ${failures} cas en echec`);
    process.exit(1);
  }
  console.log(`autotest: ${cases.length} codes + parentheses equilibrees : tout passe`);
}

async function main() {
  if (args.includes("--self-test")) {
    selfTest();
    return;
  }

  const urls = collect();
  console.log(`liens a vérifier : ${urls.length} (filtre: ${ONLY})`);

  const results = [];
  let consecutiveSilent = 0;
  for (const url of urls.slice(0, LIMIT)) {
    const code = await check(url);
    const state = classify(code);
    // Une source injoignable n'est pas 266 liens morts. Open Library a bloque l'IP
    // après environ 450 requêtes le 2026-11-13 ; le premier passage a rendu « muet »
    // 266 fois, ce qui ressemble a un desastre et n'est qu'un blocage. On s'arrete et
    // on le dit, au lieu de produire un rapport faux.
    if (state === "muet") {
      consecutiveSilent += 1;
      if (consecutiveSilent >= 5) {
        console.error(`\nSOURCE INJOIGNABLE : 5 echecs de connexion consecutifs sur ${new URL(url).host}.`);
        console.error("Ce n'est pas un lien mort : vérifier le reseau, ou attendre la fin d'un blocage par IP");
        console.error("(Open Library bloque une IP après un balayage massif - constate le 2026-11-13).");
        process.exitCode = 2;
        break;
      }
    } else {
      consecutiveSilent = 0;
    }
    results.push({ url, code, state });
    if (state !== "ok") console.log(`${state.padEnd(9)} ${String(code).padStart(3)} ${url}`);
    // Open Library limite le debit et répond 429 : sans pause plus longue, le 429 est
    // classe « protégé » et masque un eventuel lien mort. La pause est donc adaptee au
    // domaine, pas constante.
    await new Promise((resolve) => setTimeout(resolve, url.includes("openlibrary.org") ? 450 : 150));
  }

  const counts = results.reduce((acc, item) => ({ ...acc, [item.state]: (acc[item.state] ?? 0) + 1 }), {});
  console.log(`\n${results.length} verifies :`, counts);
  if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify(results, null, 2));
}

main();

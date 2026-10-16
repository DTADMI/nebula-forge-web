#!/usr/bin/env node
// collect-quebec-votes.mjs - collecteur du registre des votes de l'Assemblee
// nationale du Quebec (et, avec --montreal, des proces-verbaux de la Ville).
//
// Pourquoi un navigateur : le registre est une page ASP.NET dont la liste des
// votes n'est jamais dans le HTML initial. Le 2026-10-16 la mecanique reelle a
// ete identifiee :
//   1. charger /fr/travaux-parlementaires/registre-des-votes/index.html ;
//   2. retirer le bandeau cookies Didomi (#didomi-host) ;
//   3. choisir la session dans
//      #ctl00_ColCentre_ContenuColonneGauche_ddlChoixSessionLegislature ;
//   4. cliquer input.btnRechercheVotes (fonction LancerRecherche) ;
//   5. la liste vient d'une page-method AJAX :
//        POST /Gabarits/RegistreDesVotes.aspx/Rechercher
//        -> {"d":{"Donnees":[{DateVote,Titre,Numero,VoteURL,SessionLegislature}],
//                 "NombreTotalDonnees":N,"NomRequete":"..."}}
//      Avec quantiteParPage=1000, une seule requete suffit par session.
//
// Ce qu'il ne faut PAS faire (constate) : appeler window.RechercheTravaux() - la
// recherche generique remplit #grilleResultats avec des documents (journaux des
// debats, feuilletons), jamais les votes. C'etait le bug du collecteur jusqu'au
// 2026-10-16.
//
// Usage :
//   node scripts/political-data/collect-quebec-votes.mjs                 # toutes les sessions du registre
//   node scripts/political-data/collect-quebec-votes.mjs --headed        # voir le navigateur
//   node scripts/political-data/collect-quebec-votes.mjs --montreal      # proces-verbaux de la Ville
//
// Prerequis : `pnpm exec playwright install chromium`.

import fs from "node:fs";
import { chromium } from "@playwright/test";

const args = process.argv.slice(2);
const HEADED = args.includes("--headed");
const MONTREAL = args.includes("--montreal");
const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36";

const REGISTER_URL = "https://www.assnat.qc.ca/fr/travaux-parlementaires/registre-des-votes/index.html";
const SEARCH_ENDPOINT = "https://www.assnat.qc.ca/Gabarits/RegistreDesVotes.aspx/Rechercher";
const SESSION_SELECT = "#ctl00_ColCentre_ContenuColonneGauche_ddlChoixSessionLegislature";
const SEARCH_BUTTON = "input.btnRechercheVotes";

// Les sessions proposees par le registre (depuis le debut de la 42e legislature).
const SESSIONS = [
  { id: "1621", label: "43e legislature, 3e session (5 mai 2026 - 27 aout 2026)" },
  { id: "1617", label: "43e legislature, 2e session (30 septembre 2025 - 8 avril 2026)" },
  { id: "1611", label: "43e legislature, 1re session (29 novembre 2022 - 10 septembre 2025)" },
  { id: "1607", label: "42e legislature, 2e session (19 octobre 2021 - 28 aout 2022)" },
  { id: "1579", label: "42e legislature, 1re session (27 novembre 2018 - 13 octobre 2021)" },
];

async function dismissConsent(page) {
  await page.evaluate(() => {
    document.querySelector("#didomi-host")?.remove();
    document.querySelector("#didomi-popup")?.remove();
  });
}

function esc(value) {
  return String(value ?? "").replace(/\|/g, "\\|").replace(/\s+/g, " ").trim();
}

const PAGE_SIZE = 1000;

/** One page of the register search, newest first. */
async function fetchPage(page, id, numPage) {
  const response = await page.request.post(SEARCH_ENDPOINT, {
    timeout: 90000,
    headers: { "Content-Type": "application/json; charset=utf-8", "X-Requested-With": "XMLHttpRequest" },
    data: {
      motsCles: "",
      sessionLegislature: id,
      colonneTri: "thDefaut",
      directionTri: "1",
      numPage: String(numPage),
      quantiteParPage: String(PAGE_SIZE),
      codeLangue: "fr",
      rafraichirEtatPagination: "true",
    },
  });
  if (!response.ok()) throw new Error(`session ${id}, page ${numPage}: HTTP ${response.status()}`);
  const payload = await response.json();
  const data = payload?.d ?? payload;
  return { total: data.NombreTotalDonnees ?? 0, rows: Array.isArray(data.Donnees) ? data.Donnees : [] };
}

/** Fetch every recorded division of one session, newest first.
 * The endpoint caps a page at 1000 rows (42-1 holds 1250), so paginate until
 * the announced total is reached instead of trusting a single mega-page. */
async function fetchSession(page, id) {
  await page.selectOption(SESSION_SELECT, id);
  // The click establishes the search state (LancerRecherche) before the direct
  // page-method call; without it the first call can return an HTML error page.
  await page.locator(SEARCH_BUTTON).first().click({ force: true }).catch(() => {});
  await page.waitForTimeout(6000);
  const rows = [];
  let total = 0;
  for (let numPage = 0; numPage < 20; numPage += 1) {
    const result = await fetchPage(page, id, numPage);
    total = result.total;
    rows.push(...result.rows);
    if (result.rows.length === 0 || rows.length >= total) break;
  }
  return { total, rows };
}

async function collectAssnat(page) {
  const out = [];
  const dump = {};
  await page.goto(REGISTER_URL, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(6000);
  await dismissConsent(page);

  if (!(await page.locator(SESSION_SELECT).count())) {
    throw new Error("selecteur de session introuvable sur le registre des votes");
  }

  let grandTotal = 0;
  const summary = [];
  for (const session of SESSIONS) {
    const { total, rows } = await fetchSession(page, session.id);
    grandTotal += rows.length;
    // Drop the per-row __type (constant) and the repeated session label to keep
    // the JSON lean; the fields kept are the ones the table needs.
    dump[session.id] = {
      label: session.label,
      total,
      rows: rows.map(({ DateVote, Numero, Titre, VoteURL }) => ({ DateVote, Numero, Titre, VoteURL })),
    };
    const dates = rows.map((r) => r.DateVote).filter(Boolean).sort();
    summary.push([session.label, rows.length, dates[0] ?? "-", dates[dates.length - 1] ?? "-"]);
    out.push(`## ${session.label}`, "");
    if (rows.length === 0) {
      out.push("_Aucun vote enregistre pour cette session._", "");
      continue;
    }
    out.push("| Date | No | Titre | Lien |");
    out.push("| --- | --- | --- | --- |");
    for (const row of rows) {
      out.push(`| ${esc(row.DateVote)} | ${esc(row.Numero)} | ${esc(row.Titre)} | [fiche](${row.VoteURL}) |`);
    }
    out.push("", `_${rows.length} vote(s) enregistre(s)${total !== rows.length ? ` sur ${total}` : ""}._`, "");
  }

  const jsonPath = "docs/technical/political-data-quebec-votes.json";
  // Minified: ~2300 rows pretty-printed push the file past 1 MB for no benefit.
  fs.writeFileSync(jsonPath, JSON.stringify(dump));

  const header = [
    "## Portee",
    "",
    "Le registre couvre les votes **par appel nominal** depuis le debut de la 42e legislature (les votes a main levee n'y figurent pas). La capture la plus ancienne obtenue est le **2018-11-30**.",
    "",
    "| Session | Divisions | Plus ancienne | Plus recente |",
    "| --- | --- | --- | --- |",
    ...summary.map(([label, n, first, last]) => `| ${esc(label)} | ${n} | ${first} | ${last} |`),
    "",
    `**Total : ${grandTotal} divisions.**`,
    "",
    `Chaque ligne vient de la page-method officielle \`RegistreDesVotes.aspx/Rechercher\` et pointe vers sa **fiche** (resultat et positions par depute). Donnees brutes reutilisables : \`${jsonPath}\`.`,
    "",
  ];
  out.unshift(...header);
  return out;
}

async function collectMontreal(page) {
  const out = [];
  // L'ancienne URL /proces-verbaux repond desormais "page introuvable". La page
  // vivante est /conseils-decisionnels/conseil-municipal ; les archives et les
  // documents officiels vivent ailleurs (portail + repertoire Constellio).
  await page.goto("https://montreal.ca/conseils-decisionnels/conseil-municipal", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(8000);
  await dismissConsent(page);
  const links = await page
    .locator("a")
    .evaluateAll((as) => as.map((a) => ({ text: (a.innerText || "").trim(), href: a.href })).filter((l) => l.href));
  const seen = new Set();
  const docs = links.filter((l) => {
    if (!/proces-?verbaux|ordre du jour|archives des|document/i.test(l.href + " " + l.text)) return false;
    if (seen.has(l.href)) return false;
    seen.add(l.href);
    return true;
  });
  out.push("## Acces officiels", "");
  out.push("| Ressource | Lien |");
  out.push("| --- | --- |");
  out.push("| Conseil municipal (page vivante) | https://montreal.ca/conseils-decisionnels/conseil-municipal |");
  out.push("| Archives : ordres du jour et proces-verbaux | http://ville.montreal.qc.ca/portal/page?_pageid=5798,85945578&_dad=portal&_schema=PORTAL |");
  out.push("| Repertoire des documents officiels (Constellio) | https://mtl.ged.montreal.ca/constellio/?collection=mtlca&portal=REPDOCVDM |");
  out.push("");
  out.push("## Liens detectes sur la page du conseil", "");
  out.push("| Libelle | Lien |");
  out.push("| --- | --- |");
  for (const d of docs) out.push(`| ${esc(d.text || "(sans titre)")} | ${d.href} |`);
  out.push("");
  out.push("> Au conseil municipal, une partie des votes se fait **a main levee** et n'est pas nominative : la source utile est le **proces-verbal** (resolutions et reglements adoptes), pas un tableau nominatif.", "");
  out.push(`_${docs.length} lien(s) utile(s) detecte(s) sur ${links.length} liens._`, "");
  return out;
}

async function main() {
  const browser = await chromium.launch({ headless: !HEADED });
  const page = await browser.newPage({ userAgent: UA });
  try {
    const title = MONTREAL
      ? "# Proces-verbaux de la Ville de Montreal"
      : "# Registre des votes de l'Assemblee nationale du Quebec";
    const body = MONTREAL ? await collectMontreal(page) : await collectAssnat(page);
    const doc = [
      title,
      "",
      `**Proprietaire** : Nebula Forge Web · **Genere par** : \`scripts/political-data/collect-quebec-votes.mjs\` · **Date** : ${new Date().toISOString().slice(0, 10)}`,
      "",
      ...body,
    ].join("\n");
    console.log(doc);
    const target = MONTREAL
      ? "docs/technical/political-data-montreal-proces-verbaux.md"
      : "docs/technical/political-data-quebec-votes.md";
    console.error(`\n(Astuce : rediriger la sortie vers ${target})`);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(`error: ${err.message}`);
  console.error("Verifier que Chromium est installe : pnpm exec playwright install chromium");
  process.exit(1);
});

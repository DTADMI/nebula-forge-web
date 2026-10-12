#!/usr/bin/env node
// collect-quebec-votes.mjs - collecteur Playwright du registre des votes de
// l'Assemblee nationale du Quebec et des proces-verbaux de la Ville de Montreal.
//
// Pourquoi un navigateur : les deux portails sont rendus cote client (Assnat en
// ASP.NET WebForms avec postback ; Montreal en JavaScript). Le HTML brut ne
// contient pas les donnees. Voir docs/technical/political-data-quebec-votes-plan.md.
//
// Mecanismes Assnat reverses le 2026-10-06 :
//   - la page se charge seulement avec un User-Agent navigateur et
//     waitUntil "domcontentloaded" (networkidle ne se stabilise jamais) ;
//   - un bandeau cookies Didomi (#didomi-host) intercepte les clics : le retirer ;
//   - le bouton "Rechercher" appelle la fonction JS RechercheTravaux() ;
//   - les resultats sont dans la grille #grilleResultats (table ASP.NET).
//
// Usage :
//   node scripts/political-data/collect-quebec-votes.mjs                 # Assnat, sessions 43e
//   node scripts/political-data/collect-quebec-votes.mjs --type "1|3"    # filtrer un type de document
//   node scripts/political-data/collect-quebec-votes.mjs --headed        # voir le navigateur
//   node scripts/political-data/collect-quebec-votes.mjs --debug         # dump du HTML dans /tmp
//   node scripts/political-data/collect-quebec-votes.mjs --montreal      # proces-verbaux
//
// Prerequis : `pnpm exec playwright install chromium`.

import fs from "node:fs";
import { chromium } from "@playwright/test";

const args = process.argv.slice(2);
const HEADED = args.includes("--headed");
const DEBUG = args.includes("--debug");
const MONTREAL = args.includes("--montreal");
const typeIndex = args.indexOf("--type");
const DOC_TYPE = typeIndex >= 0 ? args[typeIndex + 1] : null;

const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36";

// Identifiants de session releves dans le selecteur du registre (2026-10-06).
const SESSIONS = [
  { id: "1621", label: "43e legislature, 3e session (5 mai 2026 - 27 aout 2026)" },
  { id: "1617", label: "43e legislature, 2e session (30 septembre 2025 - 8 avril 2026)" },
  { id: "1611", label: "43e legislature, 1re session (29 novembre 2022 - 10 septembre 2025)" },
];

const VOTE_RE = /registre-des-votes\/\d+|scrutin|vote/i;

async function dismissConsent(page) {
  await page.evaluate(() => {
    document.querySelector("#didomi-host")?.remove();
    document.querySelector("#didomi-popup")?.remove();
  });
}

async function collectAssnat(page) {
  const out = [];
  // The registre renders votes from a page-method XHR:
  //   POST /Gabarits/RegistreDesVotes.aspx/Rechercher  ->  {"d": {"Donnees": [...]}}
  // Scraping #grilleResultats only sees rendered HTML; intercepting the JSON
  // gives the structured rows (and their exact schema). A headed run writes
  // them to /tmp/assnat-votes-*.json so the schema can be finalised once.
  const captured = [];
  page.on("response", async (res) => {
    if (!/RegistreDesVotes\.aspx\/(Rechercher|Paginer)/i.test(res.url())) return;
    try {
      captured.push({ url: res.url(), payload: await res.json() });
    } catch {
      // Not JSON (error page): ignore, the DOM fallback still runs.
    }
  });
  await page.goto("https://www.assnat.qc.ca/fr/travaux-parlementaires/registre-des-votes/index.html", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(4000);
  await dismissConsent(page);
  const select = "#ctl00_ColCentre_ContenuColonneGauche_ddlChoixSessionLegislature";
  const typeSelect = "#ctl00_ColGauche_RechercheTravaux_ddlChoixTypeDocuments";

  for (const s of SESSIONS) {
    if (!(await page.locator(select).count())) {
      out.push("> Selecteur de session introuvable. Relancer avec --debug pour inspecter le DOM.");
      break;
    }
    await page.selectOption(select, s.id).catch(() => {});
    await page.waitForTimeout(2500);
    if (DOC_TYPE && (await page.locator(typeSelect).count())) {
      await page.selectOption(typeSelect, DOC_TYPE).catch(() => {});
      await page.waitForTimeout(1500);
    }
    // Le clic direct est bloque par l'overlay : invoquer la fonction JS du site.
    await page.evaluate(() => window.RechercheTravaux && window.RechercheTravaux());
    await page.waitForTimeout(7000);
    const rows = await page.locator("#grilleResultats tr").evaluateAll((trs) =>
      trs
        .map((tr) => ({
          text: (tr.innerText || "").replace(/\s+/g, " ").trim(),
          href: tr.querySelector("a")?.getAttribute("href") || "",
        }))
        .filter((r) => r.text.length > 8),
    );
    out.push(`## ${s.label}`);
    out.push("");
    if (rows.length === 0) {
      out.push("_Aucune ligne dans #grilleResultats. Le filtrer par type de document (--type) ou relancer avec --debug._");
    } else {
      out.push("| Resultat | Lien |");
      out.push("| --- | --- |");
      for (const r of rows) {
        const flagged = VOTE_RE.test(r.text + " " + r.href) ? " **(vote?)**" : "";
        out.push(`| ${r.text.replace(/\|/g, "\\|")}${flagged} | ${r.href || "-"} |`);
      }
    }
    out.push("");
    out.push(`_${rows.length} ligne(s) pour la session ${s.id}._`);
    out.push("");
  }

  if (captured.length > 0) {
    out.push("## JSON capture (RegistreDesVotes.aspx/Rechercher)");
    out.push("");
    let index = 0;
    for (const entry of captured) {
      const d = entry.payload?.d ?? entry.payload;
      const rowsList = Array.isArray(d?.Donnees) ? d.Donnees : [];
      const keys = rowsList[0] && typeof rowsList[0] === "object" ? Object.keys(rowsList[0]).join(", ") : "(aucune ligne)";
      const file = `/tmp/assnat-votes-${index}.json`;
      try {
        fs.writeFileSync(file, JSON.stringify(entry.payload, null, 2));
      } catch {
        // Writing is best-effort.
      }
      out.push(`- **${rowsList.length}** ligne(s) - champs : ${keys} - dump : \`${file}\``);
      index += 1;
    }
    out.push("");
    out.push("_Le schema exact est dans /tmp/assnat-votes-*.json ; le tableau final se construit a partir de ces champs._");
    out.push("");
  }

  return out;
}

async function collectMontreal(page) {
  const out = [];
  await page.goto("https://montreal.ca/proces-verbaux", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(7000);
  await dismissConsent(page);
  const links = await page
    .locator("a")
    .evaluateAll((as) => as.map((a) => ({ text: (a.innerText || "").trim(), href: a.href })).filter((l) => l.href));
  const docs = links.filter((l) => /\.pdf|proces|verbal|seance|conseil|document/i.test(l.href + " " + l.text));
  out.push("## Proces-verbaux (liens detectes)");
  out.push("");
  out.push("| Libelle | Lien |");
  out.push("| --- | --- |");
  for (const d of docs) out.push(`| ${(d.text || "(sans titre)").replace(/\|/g, "\\|")} | ${d.href} |`);
  out.push("");
  out.push(`_${docs.length} lien(s) detecte(s) sur ${links.length} liens._`);
  return out;
}

async function main() {
  const browser = await chromium.launch({ headless: !HEADED });
  const page = await browser.newPage({ userAgent: UA });
  try {
    const title = MONTREAL ? "# Proces-verbaux de la Ville de Montreal" : "# Registre des votes de l'Assemblee nationale du Quebec";
    const body = MONTREAL ? await collectMontreal(page) : await collectAssnat(page);
    if (DEBUG) {
      const html = await page.content();
      fs.writeFileSync("/tmp/assnat-debug.html", html);
      console.error(`debug: HTML ecrit dans /tmp/assnat-debug.html (${html.length} caracteres)`);
    }
    const doc = [
      title,
      "",
      `**Proprietaire** : Nebula Forge Web · **Genere par** : \`scripts/political-data/collect-quebec-votes.mjs\` · **Date** : ${new Date().toISOString().slice(0, 10)}`,
      "",
      ...body,
    ].join("\n");
    console.log(doc);
    const target = MONTREAL ? "docs/technical/political-data-montreal-proces-verbaux.md" : "docs/technical/political-data-quebec-votes.md";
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

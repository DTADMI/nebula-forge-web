#!/usr/bin/env node
// parse-openparliament-votes.mjs - votes par appel nominal via l'API
// openparliament.ca (JSON, sans cle, descriptions EN + FR).
//
// Complement du flux XML de la Chambre des communes (qui ne couvre que le
// Parlement courant) : openparliament donne acces aux legislatures anterieures,
// dont la 44e (C-64, C-31).
//
// Usage :
//   node scripts/political-data/parse-openparliament-votes.mjs 44-1 > out.md
//   node scripts/political-data/parse-openparliament-votes.mjs 44-1 "C-64"
//
// L'API demande un User-Agent identifiant l'usage.

const SESSION = process.argv[2] ?? "44-1";
const BILL = process.argv[3] ?? null; // filtre sur bill_url (ex. "C-64")
const UA = "nebula-forge-web-blog/1.0 (research; contact: nebulaforge.studio)";
const BASE = "https://api.openparliament.ca";

async function getAll(path) {
  const all = [];
  let url = `${BASE}${path}&format=json&limit=100`;
  let pages = 0;
  while (url && pages < 40) {
    pages += 1;
    const res = await fetch(url, { headers: { "user-agent": UA, accept: "application/json" } });
    if (!res.ok) throw new Error(`HTTP ${res.status} sur ${url}`);
    const body = await res.json();
    all.push(...body.objects);
    url = body.pagination?.next_url ? `${BASE}${body.pagination.next_url}` : null;
    await new Promise((r) => setTimeout(r, 400)); // respecter le service
  }
  return all;
}

function esc(s) {
  return String(s ?? "").replace(/\|/g, "\\|");
}

async function main() {
  const votes = await getAll(`/votes/?session=${SESSION}`);
  const filtered = BILL ? votes.filter((v) => (v.bill_url || "").toUpperCase().includes(BILL.toUpperCase())) : votes;
  const out = [];
  out.push(`# Votes par appel nominal - session ${SESSION}${BILL ? ` (filtre : ${BILL})` : ""}`);
  out.push("");
  out.push("**Propriétaire** : Nebula Forge Web · **Genere par** : `scripts/political-data/parse-openparliament-votes.mjs`");
  out.push("");
  out.push("**Source** : API openparliament.ca (JSON, sans clé ; descriptions EN + FR).");
  out.push(`**Portee** : **${filtered.length}** vote(s)${BILL ? " correspondant au filtre" : ""}. Pour/contre = totaux officiels ; le detail par depute est sur la fiche de chaque vote.`);
  out.push("");
  out.push("| No | Date | Sujet (FR) | Resultat | Pour | Contre | Appariés | Projet |");
  out.push("| --- | --- | --- | --- | --- | --- | --- | --- |");
  for (const v of filtered.slice().sort((a, b) => b.number - a.number)) {
    const bill = v.bill_url ? v.bill_url.replace("/bills/", "").replace(/\/$/, "") : "-";
    out.push(`| ${v.number} | ${v.date} | ${esc(v.description?.fr || v.description?.en)} | ${v.result} | ${v.yea_total} | ${v.nay_total} | ${v.paired_total} | ${bill} |`);
  }
  out.push("");
  out.push("> Détail par député : `https://openparliament.ca${filtered[0]?.url ?? `/votes/${SESSION}/`}`");
  console.log(out.join("\n"));
}

main().catch((err) => {
  console.error(`error: ${err.message}`);
  process.exit(1);
});

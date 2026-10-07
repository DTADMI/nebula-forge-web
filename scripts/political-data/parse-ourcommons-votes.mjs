#!/usr/bin/env node
// parse-ourcommons-votes.mjs - tableau exhaustif des votes par appel nominal
// de la Chambre des communes, depuis le flux XML officiel.
//
// Source : https://www.ourcommons.ca/members/en/votes/xml (XML, sans cle).
// Le flux liste chaque division (numero, date, sujet, resultat, pour/contre/
// apparies, projet de loi). Les votes individuels par depute se trouvent dans
// un flux par division (voir docs/technical/political-data-federal-votes-45.md).
//
// Usage :
//   node scripts/political-data/parse-ourcommons-votes.mjs [parlement] [session]
//   node scripts/political-data/parse-ourcommons-votes.mjs 45 1 > out.md
//
// NF-DATA-001 : produit la donnee au lieu de constater son absence.

const PARL = process.argv[2] ?? "45";
const SESSION = process.argv[3] ?? "1";
const FILTER = process.argv[4] ?? null; // ex. "amend" pour les divisions d'amendement
const URL = "https://www.ourcommons.ca/members/en/votes/xml";

function tag(block, name) {
  const m = block.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`, "i"));
  return m ? m[1].replace(/<!\[CDATA\[|\]\]>/g, "").trim() : "";
}

async function main() {
  const res = await fetch(URL, { headers: { "user-agent": "nfw-blog/1.0 (research)" } });
  if (!res.ok) throw new Error(`HTTP ${res.status} sur ${URL}`);
  const xml = await res.text();
  const blocks = [...xml.matchAll(/<Vote>([\s\S]*?)<\/Vote>/gi)].map((m) => m[1]);
  const rows = [];
  for (const b of blocks) {
    if (tag(b, "ParliamentNumber") !== String(PARL)) continue;
    if (tag(b, "SessionNumber") !== String(SESSION)) continue;
    rows.push({
      date: tag(b, "DecisionEventDateTime").slice(0, 10),
      division: Number(tag(b, "DecisionDivisionNumber")),
      subject: tag(b, "DecisionDivisionSubject"),
      result: tag(b, "DecisionResultName"),
      yeas: tag(b, "DecisionDivisionNumberOfYeas"),
      nays: tag(b, "DecisionDivisionNumberOfNays"),
      paired: tag(b, "DecisionDivisionNumberOfPaired"),
      type: tag(b, "DecisionDivisionDocumentTypeName"),
      bill: tag(b, "BillNumberCode"),
    });
  }
  rows.sort((a, b) => b.division - a.division);
  const filtered = FILTER ? rows.filter((r) => new RegExp(FILTER, "i").test(r.subject)) : rows;

  const out = [];
  out.push(`# Votes par appel nominal - ${PARL}e Parlement, ${SESSION}re session${FILTER ? ` (filtre : /${FILTER}/i)` : ""}`);
  out.push("");
  out.push("**Propriétaire** : Nebula Forge Web · **Genere par** : `scripts/political-data/parse-ourcommons-votes.mjs`");
  out.push("");
  out.push("**Source** : Chambre des communes du Canada, flux XML officiel `https://www.ourcommons.ca/members/en/votes/xml`.");
  out.push(`**Portee** : **${filtered.length}** divisions${FILTER ? " correspondant au filtre" : ""} pour le ${PARL}e Parlement, session ${SESSION}. Pour/contre = totaux officiels (pas le detail par depute).`);
  out.push("");
  out.push("| Division | Date | Sujet | Resultat | Pour | Contre | Apparies | Projet |");
  out.push("| --- | --- | --- | --- | --- | --- | --- | --- |");
  const esc = (s) => s.replace(/\|/g, "\\|");
  for (const r of filtered) {
    out.push(`| ${r.division} | ${r.date} | ${esc(r.subject)} | ${r.result} | ${r.yeas} | ${r.nays} | ${r.paired} | ${r.bill || "-"} |`);
  }
  out.push("");
  out.push("## Detail par depute");
  out.push("");
  out.push("Chaque division a un flux par depute : `https://www.ourcommons.ca/Members/en/votes/{parl}/{session}/{division}/xml`.");
  out.push("A utiliser pour citer le vote d'un depute ou d'un parti sur un texte precis.");
  console.log(out.join("\n"));
}

main().catch((err) => {
  console.error(`error: ${err.message}`);
  process.exit(1);
});

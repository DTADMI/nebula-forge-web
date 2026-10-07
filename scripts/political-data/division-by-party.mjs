#!/usr/bin/env node
// division-by-party.mjs - decompte par parti d'un vote par appel nominal.
//
// Source : flux par depute de la Chambre des communes,
//   https://www.ourcommons.ca/Members/en/votes/{parl}/{session}/{division}/xml
// (XML, sans cle). Utile pour citer « qui a vote quoi » sur un texte precis.
//
// Usage :
//   node scripts/political-data/division-by-party.mjs 45 1 173 174 175
//
// Sortie : Markdown (Pour / Contre / Apparie / Absent), par caucus.

const [PARL, SESSION, ...DIVISIONS] = process.argv.slice(2);
if (!PARL || !SESSION || DIVISIONS.length === 0) {
  console.error("usage: node scripts/political-data/division-by-party.mjs <parl> <session> <division> [...]");
  process.exit(1);
}

function tag(block, name) {
  const m = block.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`, "i"));
  return m ? m[1].replace(/<!\[CDATA\[|\]\]>/g, "").trim() : "";
}

async function main() {
  const out = [];
  out.push("");
  out.push("## Détail par parti (décompte par caucus)");
  out.push("");
  for (const div of DIVISIONS) {
    const url = `https://www.ourcommons.ca/Members/en/votes/${PARL}/${SESSION}/${div}/xml`;
    const res = await fetch(url, { headers: { "user-agent": "nfw-blog/1.0 (research)" } });
    if (!res.ok) {
      out.push(`- division ${div} : erreur HTTP ${res.status}`);
      continue;
    }
    const xml = await res.text();
    const parts = [...xml.matchAll(/<VoteParticipant>([\s\S]*?)<\/VoteParticipant>/gi)].map((m) => m[1]);
    const byParty = new Map();
    let subject = "";
    for (const p of parts) {
      const party = tag(p, "CaucusShortName") || "Indépendant";
      const value = tag(p, "VoteValueName") || "Absent";
      if (!subject) subject = tag(p, "DecisionResultName");
      const b = byParty.get(party) ?? { Yea: 0, Nay: 0, Paired: 0, Other: 0 };
      if (value === "Yea") b.Yea += 1;
      else if (value === "Nay") b.Nay += 1;
      else if (value === "Paired") b.Paired += 1;
      else b.Other += 1;
      byParty.set(party, b);
    }
    const sorted = [...byParty.entries()].sort((a, b) => b[1].Yea + b[1].Nay - (a[1].Yea + a[1].Nay));
    out.push(`### Division ${div}`);
    out.push("");
    out.push("| Caucus | Pour | Contre | Apparié | Autre/Absent |");
    out.push("| --- | --- | --- | --- | --- |");
    for (const [party, b] of sorted) {
      out.push(`| ${party} | ${b.Yea} | ${b.Nay} | ${b.Paired} | ${b.Other} |`);
    }
    out.push("");
    out.push(`Source : \`${url}\`.`);
    out.push("");
  }
  console.log(out.join("\n"));
}

main().catch((err) => {
  console.error(`error: ${err.message}`);
  process.exit(1);
});

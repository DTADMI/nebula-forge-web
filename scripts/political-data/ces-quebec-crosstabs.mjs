#!/usr/bin/env node
// ces-quebec-crosstabs.mjs - crosstabs pondérés de la CES 2025, Québec et Canada.
//
// NF-DATA-001 / NF-RIGOR-002 : une donnee manquante est une tache. La recherche
// web etant indisponible, ce script exploite les microdonnees deja telechargees
// (Borealis, DOI 10.5683/SP4/SSIISF, CC BY-NC 4.0) pour produire l'analyse que
// les crosstabs de firmes (Leger/Pallas) bloquent en acces automatise.
//
// Usage:
//   node scripts/political-data/ces-quebec-crosstabs.mjs [chemin/vers/ces.tab]
//
// Par defaut : /tmp/ces.tab (fichier .tab, 76 Mo, 20 180 repondants, 1 440 vars).
// Sortie : Markdown sur stdout (a rediriger vers un .md si souhaite).
//
// Codes (codebook CES 2025) :
//   province : 11 = Quebec
//   vote     : 1 PLC, 2 PCC, 3 NPD, 4 Bloc, 5 Vert, 6 PPC, 7 autre, 8 annule, 9 NSP
//   education: 1-5 secondaire ou moins, 6-7 collegial/technique, 8 universite (partiel), 9-11 universite (diplome)
//   age      : cps25_age_in_years (continu)
//   genre    : 1 homme, 2 femme, 3 non-binaire, 4 autre
//   revenu   : 1 aucun, 2 1-30k, 3 30-60k, 4 60-90k, 5 90-110k, 6 110-150k, 7 150-200k, 8 >200k, 9 NSP

import fs from "node:fs";
import readline from "node:readline";

const TAB = process.argv[2] ?? "/tmp/ces.tab";
if (!fs.existsSync(TAB)) {
  console.error(`error: ${TAB} introuvable. Telecharger la CES 2025 (Borealis 10.5683/SP4/SSIISF).`);
  process.exit(1);
}

const PARTIES = { 1: "PLC", 2: "PCC", 3: "NPD", 4: "Bloc", 5: "Vert", 6: "PPC" };
const VALID_VOTE = new Set(["1", "2", "3", "4", "5", "6"]);

function eduGroup(code) {
  if (code === "" || code === "-99" || code === "12") return null;
  const n = Number(code);
  if (n >= 1 && n <= 5) return "Secondaire ou moins";
  if (n === 6 || n === 7) return "Collégial/technique";
  if (n === 8) return "Université (partiel)";
  if (n >= 9 && n <= 11) return "Université (diplômé)";
  return null;
}
function ageGroup(v) {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) return null;
  if (n < 35) return "18-34";
  if (n < 55) return "35-54";
  if (n < 65) return "55-64";
  return "65 et plus";
}
function incomeGroup(code) {
  if (code === "" || code === "-99" || code === "9") return null;
  const n = Number(code);
  if (n === 1 || n === 2) return "Faible (0-30k)";
  if (n >= 3 && n <= 5) return "Moyen (30-110k)";
  if (n >= 6 && n <= 8) return "Élevé (110k+)";
  return null;
}
function genderGroup(code) {
  if (code === "1") return "Hommes";
  if (code === "2") return "Femmes";
  if (code === "3" || code === "4") return "Autres";
  return null;
}

const GROUPS = [
  ["Scolarité", eduGroup],
  ["Âge", ageGroup],
  ["Genre", genderGroup],
  ["Revenu", incomeGroup],
];

async function main() {
  const rl = readline.createInterface({ input: fs.createReadStream(TAB), crlfDelay: Infinity });
  let idx = null;
  let first = true;
  // buckets[province][dim][group][party] = weighted
  const buckets = { QC: {}, CA: {} };
  const counts = { QC: {}, CA: {} };
  let rows = 0;

  for await (const line of rl) {
    if (first) {
      first = false;
      const header = line.split("\t");
      idx = {
        province: header.indexOf("cps25_province"),
        vote: header.indexOf("pes25_votechoice2025"),
        weight: header.indexOf("pes25_weight_general_all"),
        age: header.indexOf("cps25_age_in_years"),
        education: header.indexOf("cps25_education"),
        gender: header.indexOf("cps25_genderid"),
        income: header.indexOf("cps25_income"),
      };
      for (const key of Object.values(idx)) {
        if (key < 0) throw new Error("colonne introuvable dans le .tab (verifier la version)");
      }
      continue;
    }
    if (!line) continue;
    const f = line.split("\t");
    const vote = f[idx.vote];
    if (!VALID_VOTE.has(vote)) continue; // vote valide seulement
    const w = Number(f[idx.weight]) || 0;
    if (w <= 0) continue;
    const province = f[idx.province];
    const scopes = province === "11" ? ["QC", "CA"] : ["CA"];
    for (const scope of scopes) {
      for (const [dim, fn] of GROUPS) {
        const group = fn(f[idx[dim === "Scolarité" ? "education" : dim === "Âge" ? "age" : dim === "Genre" ? "gender" : "income"]]);
        if (!group) continue;
        const b = (buckets[scope][dim] ??= {});
        const g = (b[group] ??= { total: 0, parties: {} });
        g.total += w;
        g.parties[vote] = (g.parties[vote] ?? 0) + w;
        const c = (counts[scope][dim] ??= {});
        c[group] = (c[group] ?? 0) + 1;
      }
    }
    rows += 1;
  }

  const out = [];
  out.push("# Crosstabs CES 2025 (microdonnées pondérées) - Québec et Canada");
  out.push("");
  out.push("**Propriétaire** : Nebula Forge Web · **Généré par** : `scripts/political-data/ces-quebec-crosstabs.mjs`");
  out.push("");
  out.push("**Source** : Étude électorale canadienne (CES) 2025, dépôt Borealis, DOI `10.5683/SP4/SSIISF`, licence CC BY-NC 4.0.");
  out.push("Pondération par `pes25_weight_general_all`. Vote déclaré à l'élection fédérale de 2025 (codes valides seulement).");
  out.push("");
  out.push(`Répondants avec vote valide et poids positif : **${rows}**. Les effectifs par cellule sont en **non pondéré** (n) ; les parts sont **pondérées**.`);
  out.push("");
  for (const [scope, label] of [["QC", "Québec (sous-échantillon)"], ["CA", "Canada (ensemble)"]]) {
    out.push(`## ${label}`);
    out.push("");
    for (const [dim] of GROUPS) {
      const b = buckets[scope][dim];
      if (!b) continue;
      out.push(`### ${dim}`);
      out.push("");
      out.push(`| ${dim} | n | ${Object.values(PARTIES).join(" | ")} |`);
      out.push(`| --- | --- | ${Object.values(PARTIES).map(() => "---").join(" | ")} |`);
      for (const group of Object.keys(b).sort()) {
        const g = b[group];
        const cells = Object.keys(PARTIES).map((p) => {
          const share = g.total > 0 ? ((g.parties[p] ?? 0) / g.total) * 100 : 0;
          return share.toFixed(1);
        });
        out.push(`| ${group} | ${counts[scope][dim][group]} | ${cells.join(" | ")} |`);
      }
      out.push("");
    }
  }
  out.push("## Précautions");
  out.push("");
  out.push("- **Vote declare** : surrepresente le gagnant et sous-represente les perdants (biais de non-reponse).");
  out.push("- **Petits echantillons** : certaines cellules quebecoises (genre 'Autres', hauts revenus) sont minuscules ; lire les n.");
  out.push("- **Erreur ecologique** : ces parts decrivent des **individus** declares, pas des circonscriptions.");
  out.push("- **CES 2025 = federal**, pas provincial : le sous-echantillon quebecois eclaire l'election federale, pas la provinciale.");
  console.log(out.join("\n"));
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});

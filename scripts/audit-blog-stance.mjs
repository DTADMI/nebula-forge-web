#!/usr/bin/env node
// audit-blog-stance.mjs - mesurer le respect des regles editoriales de posture
// sur le corpus du blog NFW.
//
// POURQUOI
//   La posture du blog (marxiste materialiste, anti-imperialiste, decoloniale)
//   et le patron de debusquage refutatif sont des REGLES, pas des intentions.
//   Une regle qu'on ne mesure pas derive silencieusement. Ce script compte, par
//   note publiee : le bloc de debusquage, la diversite des exemples (monde et
//   ages), le vocabulaire materialiste, et le vocabulaire anti-imperialiste et
//   decolonial.
//
// LIMITE ASSUMEE
//   Ce sont des PROXIES lexicales. Elles detectent l'absence, pas la qualite : un
//   texte peut citer « Haiti » et dire n'importe quoi. L'audit sert a trouver les
//   notes a relire, pas a decerner un certificat.
import fs from "node:fs";
import path from "node:path";

import { analyseStance } from "./lib/blog-stance.mjs";

const DIR = "content/blog";
const EXEMPT = new Set([
  // La note de posture elle-meme, et les annonces produit.
  "position-editoriale-marxisme-materialiste-anti-imperialiste-decolonial",
]);

// Bornes compatibles Unicode. `\b` en JS est ASCII : une lettre accentuee est
// traitee comme un non-mot, donc un mot-cle finissant par un accent
// (« propriete », « salarie », « souverainete ») ne pouvait JAMAIS matcher.
const wb = (inner) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${inner})(?![\\p{L}\\p{N}])`, "iu");

const MATERIALIST = wb("classe|classes|lutte des classes|capital|capitalis|capitalisme|capitaliste|capitalistes|exploitation|exploite|prolétari|proletari|prolétariat|prolétaire|prolétaires|bourgeois|plus-value|moyens de production|salari[ée]s?|salariat|travailleurs?|travailleuses|propri[ée]t[ée]|matérialis|matérialisme|matérialiste|matérialistes|materialis|materialism|materialist|materialists|survaleur|rentier|rente");

const ANTI_IMPERIALIST = wb("impérialis|imperialis|impérialisme|impérialiste|impérialistes|colonialis|coloniale|coloniales|colonialisme|colonialiste|colonialistes|colonie|colonisation|décoloni|decoloni|décolonisation|décolonial|décoloniale|néocoloni|neocoloni|néocolonialisme|néocolonialiste|néocolonial|extraction|extractivis|extractivisme|extractiviste|Sud global|global South|autochtone|autochtones|Premières Nations|First Nations|spoliation|dépossession|depossession|souveraineté|souverainete|dette|endettement|blocus|embargo|ingérence|ingerence|coup d.État|Mossadegh|Arbenz|Lumumba|Allende|Nkrumah");

const DEBUNK = /(Ce qu'on nous dit|Ce qu’on nous dit|La réalité\b|The reality\b|What we are told)/i;

// Exemples hors Occident (ou peuples colonises), avec leurs variantes anglaises.
// Exemples hors Occident (ou peuples colonises), avec leurs variantes anglaises.
// Liste elargie le 2026-11-12 : elle ne reconnaissait ni le Japon, ni la Coree, ni l'Empire
// ottoman, ni Maurice ni Java, ce qui classait a tort comme « sans exemple hors Occident »
// des notes correctement documentees. Un marqueur doit couvrir les cas qu'il pretend mesurer.
const NON_WESTERN = wb("Afrique|Africa|Asie|Asia|Asie du Sud|South Asia|Asie du Sud-Est|Southeast Asia|Amerique latine|Latin America|Haiti|Haïti|Bresil|Brésil|Brazil|Chili|Chile|Cuba|Vietnam|Viet Nam|Palestine|Congo|Algerie|Algérie|Algeria|Bolivie|Bolivia|Mexique|Mexico|Iran|Nigeria|Kenya|Zimbabwe|Afrique du Sud|South Africa|Kerala|Rojava|zapatis|zapatiste|zapatistes|Zapatista|Mondragon|Mondragón|Burkina|Mali|Senegal|Sénégal|Cambodge|Cambodia|Laos|Indonesie|Indonésie|Indonesia|Java|Philippines|Chine|China|Japon|Japan|Coree|Corée|Korea|Inde|India|Pakistan|Bangladesh|Sri Lanka|Nepal|Népal|Birmanie|Myanmar|Thailande|Thaïlande|Malaisie|Malaysia|Mongolie|Tibet|Afghanistan|Jamaique|Jamaïque|Jamaica|Ghana|Ethiopie|Éthiopie|Ethiopia|Egypte|Égypte|Egypt|Irak|Iraq|Syrie|Syria|Liban|Lebanon|Tunisie|Tunisia|Maroc|Morocco|Maurice|Mauritius|Empire ottoman|Ottoman|Turquie|Turkey|Perou|Pérou|Peru|Colombie|Colombia|Equateur|Équateur|Ecuador|Guatemala|Guinee|Guinée|Guinea|Cote d.Ivoire|Côte d.Ivoire|Cameroon|Cameroun|Tchad|Chad|Niger|Mozambique|Angola|Namibie|Namibia|Zambie|Zambia|Tanzanie|Tanzania|Ouganda|Uganda|Rwanda|Burundi|Somalie|Somalia|Soudan|Sudan|Erythree|Érythrée|Eritrea|Madagascar|Benin|Bénin|Togo|Gabon|Liberia|Libéria|Sierra Leone|Gambie|Gambia|Mauritanie|Mauritania|Libye|Libya|Jordanie|Jordan|Yemen|Yémen|Oman|Koweit|Koweït|Qatar|Emirats|Émirats|Bahrein|Bahreïn|Kazakhstan|Ouzbekistan|Ouzbékistan|Azerbaidjan|Azerbaïdjan|Armenie|Arménie|Georgie|Géorgie|Bhoutan|Bhutan|Maldives|Brunei|Timor|Papouasie|Papua|Fidji|Fiji|Samoa|Tonga|Hawaii|Hawaï|Aborigenes|Aborigènes|Aboriginal|Maori|maorie|maories|Inuit|inuits|Cris|Cree|Navajo|Mapuche|mapuches|Aymara|aymaras|Quechua|quechuas|Sami|Saami|Aztèques|Aztec|Incas|Inca|Tibetain|Tibétain|sud-africain|sud-africaine|sud-africains|sud-africaines");


// Marqueurs historiques larges : siecles anciens et dates pre-1900.
// Drapeau `i` indispensable : « L'Antiquite » en debut de phrase ne matchait pas `antiquit`.
const HISTORICAL = /(XVI{1,3}e|XVII{1,3}e|XVIII{1,3}e|XIX{1,3}e|1[0-8][0-9]{2}|antiquit|Moyen Âge|Moyen Age|romain|Rome|Grèce antique|Athènes)\b|\b(1[0-7][0-9]{2}|18[0-9]{2})\b/i;

const files = fs.readdirSync(DIR).filter((f) => f.endsWith(".md") && !f.endsWith(".en.md"));

const rows = [];
for (const file of files) {
  const slug = file.replace(/\.md$/, "");
  if (EXEMPT.has(slug)) continue;
  const text = fs.readFileSync(path.join(DIR, file), "utf-8");
  // Voie declarative d'abord (frontmatter `stance:` avec reference citee), puis
  // repli lexical. Une declaration non appuyee est signalee.
  const { cover, unsupported } = analyseStance(text, {
    DEBUNK: undefined,
    debunk: DEBUNK,
    materialist: MATERIALIST,
    antiImp: ANTI_IMPERIALIST,
    nonWestern: NON_WESTERN,
    historical: HISTORICAL,
  });
  rows.push({
    slug,
    debunk: cover.debunk,
    materialist: cover.materialiste,
    antiImp: cover.antiImperialiste,
    nonWestern: cover.horsOccident,
    historical: cover.historique,
    unsupported,
  });
}

const n = rows.length;
const count = (k) => rows.filter((r) => r[k]).length;
const pct = (k) => ((count(k) / n) * 100).toFixed(1);

console.log(`Audit de posture editoriale : ${n} notes publiees (hors note de posture).`);
console.log("");
console.log(`  Debusquage refutatif (\"Ce qu'on nous dit / La realite\") : ${count("debunk")}/${n} (${pct("debunk")}%)`);
console.log(`  Vocabulaire materialiste (classe, capital, exploitation...) : ${count("materialist")}/${n} (${pct("materialist")}%)`);
console.log(`  Vocabulaire anti-imperialiste / decolonial : ${count("antiImp")}/${n} (${pct("antiImp")}%)`);
console.log(`  Exemple hors Occident : ${count("nonWestern")}/${n} (${pct("nonWestern")}%)`);
console.log(`  Exemple historique large : ${count("historical")}/${n} (${pct("historical")}%)`);

const gaps = rows.filter((r) => !r.materialist || !r.antiImp || !r.nonWestern);
console.log("");
console.log(`Notes sans au moins un des trois marqueurs (materialiste, anti-imperialiste, hors Occident) : ${gaps.length}`);
for (const g of gaps.slice(0, 40)) {
  const missing = [];
  if (!g.materialist) missing.push("materialiste");
  if (!g.antiImp) missing.push("anti-imperialiste");
  if (!g.nonWestern) missing.push("hors-Occident");
  if (!g.historical) missing.push("historique");
  console.log(`  - ${g.slug} : manque ${missing.join(", ")}`);
}
if (gaps.length > 40) console.log(`  ... et ${gaps.length - 40} autres`);

const unsupportedRows = rows.filter((r) => r.unsupported && r.unsupported.length > 0);
console.log("");
console.log(`Declarations de posture non appuyees par le texte : ${unsupportedRows.length}`);
for (const u of unsupportedRows.slice(0, 20)) {
  console.log(`  - ${u.slug} : ${u.unsupported.join(", ")} (reference declaree absente du corps)`);
}

// Un plan `--strict` echoue sur une declaration non appuyee. Utilise en CI quand
// une note declare sa posture : affirmer n'est pas montrer.
if (process.argv.includes("--strict") && unsupportedRows.length > 0) process.exit(1);

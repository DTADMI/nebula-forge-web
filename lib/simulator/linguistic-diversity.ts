/**
 * Module linguistique, identité & décolonisation — Simulateur v4
 *
 * Débunk :
 *   - Le concept de « Québécois de souche » et son caractère ethnique excluant
 *   - L'idée que l'immigration menace la langue française
 *   - La criminalisation des personnes migrantes
 *
 * Affirme :
 *   - Personne n'est « illégal » — en particulier sur des terres volées
 *   - La protection du français est légitime mais doit être facilitante, pas punitive
 *   - La valorisation des langues autochtones est une obligation morale et juridique
 *   - Tout le monde est immigré — la seule différence est la date d'arrivée
 *
 * Sources :
 *   - TRC (CVR) — Commission de vérité et réconciliation
 *   - StatCan — Langues autochtones 2021 : première baisse enregistrée
 *   - OQLF — Rapports d'inspection
 *   - Charte canadienne des droits et libertés
 *   - UNDRIP / DNUDPA
 */

// ═══════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════

export interface LinguisticDiversityParams {
  // --- Protection du français (approche facilitante) ---
  francisationPrograms: boolean;           // programmes de francisation gratuits, accessibles et bienveillants
  francisationInvestment: number;          // G$ investissement annuel en francisation
  workplaceFrenchSupport: boolean;         // soutien linguistique en milieu de travail (pas de sanctions)
  frenchCulturalPrograms: boolean;         // programmes culturels francophones accessibles aux nouveaux arrivants

  // --- Valorisation des langues autochtones ---
  indigenousLanguageFunding: number;       // G$ financement revitalisation langues autochtones
  indigenousImmersionSchools: boolean;     // écoles d'immersion en langue autochtone
  officialIndigenousLanguages: boolean;    // reconnaissance officielle des langues autochtones
  indigenousMediaSupport: boolean;         // soutien aux médias en langues autochtones

  // --- Anti-discrimination linguistique ---
  languageDiscriminationBan: boolean;      // interdiction discrimination linguistique emploi/logement
  interpreterServices: boolean;            // services d'interprétation publics gratuits
  multilingualPublicServices: boolean;     // services publics multilingues (santé, justice, éducation)
  linguisticRightsCommission: boolean;     // commission des droits linguistiques indépendante

  // --- Décolonisation identitaire ---
  antiRacismEducation: boolean;            // éducation antiraciste obligatoire dans les écoles
  historyColonialismCurriculum: boolean;   // programme scolaire sur l'histoire coloniale et autochtone
  newcomerWelcomePrograms: boolean;        // programmes d'accueil communautaires (jumelage, mentorat)
}

export interface IdentityMyth {
  id: string;
  myth: string;
  reality: string;
  evidence: string;
}

export interface LinguisticDiversityOutput {
  // --- Francisation ---
  francisationStudents: number;            // milliers personnes en francisation/an
  frenchProficiencyGain: number;           // % amélioration maîtrise du français (immigrants 2e génération)
  languageComplaintsReduction: number;     // % réduction plaintes linguistiques

  // --- Langues autochtones ---
  indigenousLanguagesStabilized: number;   // nombre langues sorties du risque d'extinction
  indigenousSpeakersGain: number;          // % augmentation locuteurs langues autochtones
  immersionSchoolsBuilt: number;           // écoles d'immersion créées

  // --- Anti-discrimination ---
  discriminationCasesReduced: number;      // % réduction plaintes discrimination linguistique
  interpreterSessions: number;             // milliers sessions d'interprétation fournies
  multilingualServicePoints: number;       // points de service multilingues créés

  // --- Cohésion sociale ---
  socialCohesionScore: number;             // 0-100 score cohésion sociale
  newcomerIntegrationScore: number;        // 0-100 score intégration nouveaux arrivants
  indigenousReconciliationScore: number;   // 0-100 score réconciliation autochtone

  // --- Mythes ---
  myths: IdentityMyth[];
}

// ═══════════════════════════════════════════════════════════════
// MYTHES IDENTITAIRES
// ═══════════════════════════════════════════════════════════════

export const IDENTITY_MYTHS: IdentityMyth[] = [
  {
    id: "de-souche",
    myth: "Les « Québécois de souche » sont les vrais Québécois. Les autres sont des « immigrants ».",
    reality: "Tout le monde est immigré. Les ancêtres français sont arrivés il y a ~400 ans, les ancêtres britanniques il y a ~250 ans. Les seuls peuples non-immigrants sont les 11 nations autochtones qui habitent le territoire depuis des millénaires. L'expression « de souche » est une construction raciste du 19e siècle — « souche » fait référence au « sang » et à la « race ».",
    evidence: "Le Québec compte 11 nations autochtones (Innus, Cris, Anishinaabe, Mohawks, Mi'kmaq, etc.) présentes depuis 10 000+ ans. L'expression « de souche » a été popularisée par le nationalisme ethnique du 19e-20e siècle. La Charte québécoise des droits interdit la discrimination ethnique.",
  },
  {
    id: "nobody-illegal",
    myth: "Les « immigrants illégaux » sont des criminels qui ne respectent pas les lois.",
    reality: "Personne n'est « illégal ». C'est une construction juridique qui criminalise des êtres humains. Sur des terres volées aux peuples autochtones, aucun État colonial n'a la légitimité morale de déclarer qui que ce soit « illégal ». Les personnes sans statut sont des travailleurs, des parents, des voisins — pas des criminels.",
    evidence: "Mouvement No One Is Illegal (fondé 1990s Allemagne). DNUDPA reconnaît la souveraineté autochtone sur les territoires non cédés. Montréal et Toronto sont sur des territoires autochtones non cédés (Kanien'kehá:ka, Wendat, Mississaugas).",
  },
  {
    id: "french-decline",
    myth: "Le français est menacé par l'immigration. Les immigrants refusent d'apprendre le français.",
    reality: "94% des immigrants arrivés avant 2016 parlent français ou anglais. La 2e génération maîtrise le français aussi bien — parfois mieux — que les contemporains d'immigration plus ancienne. Le vrai problème n'est pas l'immigration : c'est le sous-financement des programmes de francisation et l'approche punitive qui décourage plutôt que d'accueillir.",
    evidence: "OQLF : 98% des commerces montréalais offrent le service en français. Le Japon offre des cours de japonais gratuits et intensifs aux résidents étrangers — une approche facilitante, pas punitive.",
  },
  {
    id: "indigenous-languages",
    myth: "Les langues autochtones appartiennent au passé. L'important c'est de protéger le français ET l'anglais.",
    reality: "Plus de 70 langues autochtones sont parlées au Canada. Elles étaient là 10 000 ans avant le français et l'anglais. Elles sont en danger d'extinction à cause des pensionnats, du génocide culturel et de l'assimilation forcée. Leur disparition serait une perte irréversible pour l'humanité entière.",
    evidence: "2021 : première baisse enregistrée des locuteurs de langues autochtones (-4,3% vs 2016). La CVR (2015) qualifie les pensionnats de « génocide culturel ». 237 000 personnes parlent une langue autochtone au Canada (13% de la pop. autochtone).",
  },
];

// ═══════════════════════════════════════════════════════════════
// DÉFAUTS
// ═══════════════════════════════════════════════════════════════

export const DEFAULT_LINGUISTIC: LinguisticDiversityParams = {
  francisationPrograms: false,
  francisationInvestment: 0.2,
  workplaceFrenchSupport: false,
  frenchCulturalPrograms: false,
  indigenousLanguageFunding: 0,
  indigenousImmersionSchools: false,
  officialIndigenousLanguages: false,
  indigenousMediaSupport: false,
  languageDiscriminationBan: false,
  interpreterServices: false,
  multilingualPublicServices: false,
  linguisticRightsCommission: false,
  antiRacismEducation: false,
  historyColonialismCurriculum: false,
  newcomerWelcomePrograms: false,
};

// ═══════════════════════════════════════════════════════════════
// CONSTANTES
// ═══════════════════════════════════════════════════════════════

const QC_INDIGENOUS_LANGUAGES = 11;      // 11 langues autochtones au Québec

// ═══════════════════════════════════════════════════════════════
// MOTEUR
// ═══════════════════════════════════════════════════════════════

function clamp(v: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, v)); }
function round(n: number, d = 2) { return Math.round(n * 10 ** d) / 10 ** d; }

export function simulateLinguisticDiversity(p: LinguisticDiversityParams): LinguisticDiversityOutput {
  // --- Francisation ---
  const francisationStudents = round(
    (p.francisationPrograms ? p.francisationInvestment * 80 : 5) +
    (p.workplaceFrenchSupport ? 8 : 0) +
    (p.newcomerWelcomePrograms ? 3 : 0)
  );
  const frenchProficiencyGain = round(
    (p.francisationPrograms ? p.francisationInvestment * 15 : 0) +
    (p.frenchCulturalPrograms ? 8 : 0)
  );
  const languageComplaintsReduction = round(
    (p.francisationPrograms ? 40 : 0) +    // facilitation réduit les tensions, donc les plaintes
    (p.languageDiscriminationBan ? 15 : 0)
  );

  // --- Langues autochtones ---
  const indigenousLanguagesStabilized = round(
    p.indigenousLanguageFunding > 0.1
      ? Math.min(QC_INDIGENOUS_LANGUAGES, p.indigenousLanguageFunding * 8)
      : 0
  );
  const indigenousSpeakersGain = round(
    (p.indigenousImmersionSchools ? 12 : 0) +
    (p.indigenousLanguageFunding * 15) +
    (p.indigenousMediaSupport ? 5 : 0)
  );
  const immersionSchoolsBuilt = round(
    p.indigenousImmersionSchools ? Math.max(3, p.indigenousLanguageFunding * 6) : 0
  );

  // --- Anti-discrimination ---
  const discriminationCasesReduced = round(
    (p.languageDiscriminationBan ? 60 : 0) +
    (p.linguisticRightsCommission ? 20 : 0)
  );
  const interpreterSessions = round(p.interpreterServices ? 120 : 0);
  const multilingualServicePoints = round(p.multilingualPublicServices ? 350 : 0);

  // --- Score cohésion ---
  const socialCohesionScore = clamp(Math.round(
    (p.francisationPrograms ? 15 : 0) +
    (p.frenchCulturalPrograms ? 10 : 0) +
    (p.newcomerWelcomePrograms ? 15 : 0) +
    (p.antiRacismEducation ? 15 : 0) +
    (p.historyColonialismCurriculum ? 10 : 0) +
    (p.languageDiscriminationBan ? 10 : 0) +
    (p.linguisticRightsCommission ? 5 : 0)
  ), 0, 100);

  const newcomerIntegrationScore = clamp(Math.round(
    (p.francisationPrograms ? 20 : 0) +
    (p.newcomerWelcomePrograms ? 20 : 0) +
    (p.workplaceFrenchSupport ? 15 : 0) +
    (p.frenchCulturalPrograms ? 15 : 0) +
    (p.languageDiscriminationBan ? 15 : 0) +
    (p.multilingualPublicServices ? 15 : 0)
  ), 0, 100);

  const indigenousReconciliationScore = clamp(Math.round(
    (p.officialIndigenousLanguages ? 20 : 0) +
    (p.indigenousImmersionSchools ? 20 : 0) +
    (p.indigenousLanguageFunding * 30) +
    (p.indigenousMediaSupport ? 15 : 0) +
    (p.historyColonialismCurriculum ? 15 : 0) +
    (p.antiRacismEducation ? 10 : 0)
  ), 0, 100);

  return {
    francisationStudents,
    frenchProficiencyGain,
    languageComplaintsReduction,
    indigenousLanguagesStabilized,
    indigenousSpeakersGain,
    immersionSchoolsBuilt,
    discriminationCasesReduced,
    interpreterSessions,
    multilingualServicePoints,
    socialCohesionScore,
    newcomerIntegrationScore,
    indigenousReconciliationScore,
    myths: IDENTITY_MYTHS,
  };
}
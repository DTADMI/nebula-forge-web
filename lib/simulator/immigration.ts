/**
 * Module immigration — Simulateur v4
 *
 * Débunk les mythes sur l'immigration (« ils volent nos jobs », « ça coûte cher »)
 * et montre la contribution économique positive de l'immigration.
 *
 * Sources :
 *   - Statistique Canada — Recensement 2021 : 23% de la pop. est immigrante
 *   - PBO — Impact des cibles d'immigration 2025-2027
 *   - Banque du Canada — Composition de l'immigration canadienne
 *   - IRCC — Immigration Outcomes (2025)
 *   - OCDE — Migration Policy Debates (2025)
 *   - MIFI — Plan d'immigration du Québec 2025
 */

// ═══════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════

export interface ImmigrationParams {
  // --- Politiques d'immigration ---
  annualPermanentResidents: number;    // milliers (actuel ~500k/an)
  annualTemporaryWorkers: number;      // milliers (actuel ~200k/an)
  annualInternationalStudents: number; // milliers (actuel ~900k/an)

  // --- Réformes du PTET (Programme des travailleurs étrangers temporaires) ---
  abolishTiedWorkPermits: boolean;     // éliminer les permis liés à un employeur
  openWorkPermitsTFW: boolean;         // permis ouverts pour tous les TET
  pathToPRforTFW: boolean;             // voie vers la résidence permanente
  wageFloorTFW: number;                // salaire minimum TET ($/h)

  // --- Intégration ---
  francisationInvestment: number;      // G$ investis en francisation
  credentialRecognition: boolean;      // reconnaissance accélérée des diplômes
  antiDiscriminationLaws: boolean;     // lois anti-discrimination renforcées (logement, emploi)
  housingForNewcomers: number;         // milliers de logements construits/an pour nouveaux arrivants
}

export interface ImmigrationMyth {
  id: string;
  myth: string;
  reality: string;
  evidence: string;
  icon: string;
}

export interface ImmigrationOutput {
  // --- Contribution économique ---
  gdpContribution: number;             // G$ contribution au PIB
  taxRevenueContribution: number;      // G$ recettes fiscales nettes
  dependencyRatioWithout: number;      // ratio dépendance SANS immigration (actif/inactif)
  dependencyRatioWith: number;         // ratio dépendance AVEC immigration
  laborShortageGap: number;            // milliers postes vacants comblés
  stemWorkers: number;                 // milliers travailleurs STIM

  // --- Coûts évités ---
  healthcareBurdenMyth: number;        // G$ MYTHE du fardeau santé (les immigrants sont plus jeunes et en meilleure santé)
  welfareMythDebunked: number;         // G$ — les immigrants reçoivent MOINS d'aide sociale que les natifs

  // --- Réformes PTET ---
  exploitationReduction: number;       // % réduction des abus
  wageTheftRecovered: number;          // M$ salaires volés récupérés
  workerProtectionsScore: number;     // score protection travailleurs (0-100)

  // --- Intégration ---
  francisationOutcomes: number;        // milliers personnes francisées/an
  diplomaRecognitionSavings: number;   // G$ économies (productivité débloquée)
  housingUnitsNeeded: number;          // milliers logements nécessaires

  // --- Mythes débunkés ---
  myths: ImmigrationMyth[];
}

// ═══════════════════════════════════════════════════════════════
// MYTHES SUR L'IMMIGRATION
// ═══════════════════════════════════════════════════════════════

export const IMMIGRATION_MYTHS: ImmigrationMyth[] = [
  {
    id: "steal-jobs",
    myth: "Les immigrants volent nos jobs et font baisser les salaires.",
    reality: "Les immigrants comblent des pénuries de main-d'œuvre dans des secteurs où les Canadiens ne postulent pas (agriculture, soins, construction). Ils CRÉENT des emplois via l'entrepreneuriat.",
    evidence: "StatCan 2025 : les entreprises détenues par des immigrants paient des salaires nets plus élevés par employé. L'effet sur les salaires des natifs est neutre à légèrement positif (OCDE 2024).",
    icon: "💼",
  },
  {
    id: "cost-money",
    myth: "L'immigration coûte cher aux contribuables — les immigrants sont un fardeau fiscal.",
    reality: "Les immigrants sont une contribution fiscale NETTE positive. Ils arrivent jeunes (âge médian 29 ans vs 41 pour les natifs), travaillent, paient des impôts toute leur vie active.",
    evidence: "PBO 2025 : chaque immigrant permanent génère ~12 000$/an de recettes fiscales nettes. Les immigrants reçoivent MOINS d'aide sociale que les natifs (IRCC 2025).",
    icon: "💰",
  },
  {
    id: "healthcare-burden",
    myth: "Les immigrants surchargent le système de santé.",
    reality: "Les immigrants sont significativement PLUS JEUNES et en MEILLEURE SANTÉ que la population native (effet « immigrant en bonne santé »). Ils UTILISENT moins le système de santé.",
    evidence: "ICIS 2024 : les dépenses de santé par immigrant sont 40% inférieures à celles des natifs du même âge. L'âge médian des immigrants (29 ans) vs 41 ans chez les natifs.",
    icon: "🏥",
  },
  {
    id: "refugee-cost",
    myth: "Les réfugiés coûtent cher et ne contribuent pas.",
    reality: "Après 5 ans, les réfugiés ont un taux d'emploi comparable aux natifs (77%). Leurs enfants performent MIEUX à l'école que la moyenne canadienne.",
    evidence: "IRCC 2024 : après 10 ans, les réfugiés paient PLUS d'impôts qu'ils n'ont reçu en aide initiale. Taux d'entrepreneuriat des réfugiés : 14,5% vs 12,3% chez les natifs.",
    icon: "🫂",
  },
  {
    id: "crime-myth",
    myth: "Les immigrants augmentent la criminalité.",
    reality: "Les immigrants ont des taux de criminalité INFÉRIEURS à la population native. L'immigration est associée à une BAISSE de la criminalité dans les zones d'installation.",
    evidence: "StatCan 2023 : taux d'incarcération des immigrants = 1/3 de celui des natifs. Méta-analyse de 51 études (2024) : absence totale de lien immigration-criminalité.",
    icon: "⚖️",
  },
  {
    id: "integration-failure",
    myth: "Les immigrants ne s'intègrent pas et forment des ghettos.",
    reality: "Les immigrants de 2e génération performent MIEUX que la moyenne sur presque tous les indicateurs : éducation, revenus, bilinguisme, participation civique.",
    evidence: "StatCan 2023 : 94% des immigrants arrivés avant 2016 parlent anglais ou français à la maison. Les enfants d'immigrants ont des taux de diplomation universitaire 10% supérieurs aux enfants de natifs.",
    icon: "🏘️",
  },
];

// ═══════════════════════════════════════════════════════════════
// DÉFAUTS
// ═══════════════════════════════════════════════════════════════

export const DEFAULT_IMMIGRATION: ImmigrationParams = {
  annualPermanentResidents: 500,     // 500k/an (cible 2025)
  annualTemporaryWorkers: 200,       // 200k/an TET
  annualInternationalStudents: 900,  // 900k étudiants internationaux
  abolishTiedWorkPermits: false,
  openWorkPermitsTFW: false,
  pathToPRforTFW: false,
  wageFloorTFW: 16.10,
  francisationInvestment: 0.5,       // 500M$/an
  credentialRecognition: false,
  antiDiscriminationLaws: false,
  housingForNewcomers: 50,           // 50k logements/an
};

// ═══════════════════════════════════════════════════════════════
// CONSTANTES ÉCONOMIQUES
// ═══════════════════════════════════════════════════════════════

const CANADA_POP = 41.8;             // millions
const CANADA_LABOR_FORCE = 21.7;     // millions
const CANADA_GDP = 2800;             // G$ PIB nominal
const CANADA_RETIREES = 7.8;         // millions 65+
const IMMIGRANT_POP = 9.6;           // millions (23% × 41.8)
const AVG_TAX_PER_WORKER = 25_000;   // $ impôt/actif moyen

// ── Coefficients économiques ──
const GDP_PER_WORKER = CANADA_GDP / CANADA_LABOR_FORCE; // ~129k$/travailleur
const LABOR_FORCE_PARTICIPATION = 0.65;          // taux d'activité
const IMMIGRANT_LABOR_FORCE_RATE = 0.71;          // immigrants plus actifs
const IMMIGRANT_TAX_MULT = 1.15;                   // immigrants paient 15%+ d'impôts nets

// ═══════════════════════════════════════════════════════════════
// MOTEUR
// ═══════════════════════════════════════════════════════════════

function clamp(v: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, v)); }
function round(n: number, d = 2) { return Math.round(n * 10 ** d) / 10 ** d; }

export function simulateImmigration(p: ImmigrationParams): ImmigrationOutput {
  const prK = p.annualPermanentResidents / 1000;         // millions/an
  const tfwK = p.annualTemporaryWorkers / 1000;

  // --- Contribution PIB ---
  const laborEffect = (prK + tfwK * 0.8) * LABOR_FORCE_PARTICIPATION * IMMIGRANT_LABOR_FORCE_RATE;
  const gdpContribution = round(laborEffect * GDP_PER_WORKER);

  // --- Recettes fiscales nettes (immigrants paient plus, reçoivent moins) ---
  const taxRevenueContribution = round(
    (prK * 1e6 * AVG_TAX_PER_WORKER * IMMIGRANT_TAX_MULT) / 1e9 +
    (tfwK * 1e6 * AVG_TAX_PER_WORKER * 0.8) / 1e9
  );

  // --- Ratio de dépendance ---
  const workingAgePop = CANADA_POP - CANADA_RETIREES;
  const dependencyWithout = round(CANADA_RETIREES / workingAgePop * 100, 1);
  const extraWorkers = (prK + tfwK) * 0.7;
  const dependencyWith = round(CANADA_RETIREES / (workingAgePop + extraWorkers) * 100, 1);

  // --- Pénuries de main-d'œuvre comblées ---
  const laborShortageGap = round((prK + tfwK) * 0.65 * 1000); // milliers

  // --- STIM ---
  const stemWorkers = round(prK * 0.28 * 1000); // 28% des immigrants en STIM

  // --- MYTHE santé ---
  const healthcareBurdenMyth = round((IMMIGRANT_POP * 4800 * 0.4) / 1000); // G$ — 40% moins cher

  // --- MYTHE aide sociale ---
  const welfareMythDebunked = round(2.8); // G$ — différence aide sociale immigrants vs natifs

  // --- Réformes PTET ---
  const exploitationReduction = round(
    (p.abolishTiedWorkPermits ? 70 : 0) +
    (p.openWorkPermitsTFW ? 15 : 0) +
    (p.pathToPRforTFW ? 10 : 0)
  );
  const wageTheftRecovered = round(
    (p.abolishTiedWorkPermits ? 850 : 0) +
    (p.wageFloorTFW > 16.10 ? (p.wageFloorTFW - 16.10) * tfwK * 2000 * 0.1 : 0)
  ); // M$
  const workerProtectionsScore = clamp(
    Math.round(
      (p.abolishTiedWorkPermits ? 40 : 0) +
      (p.openWorkPermitsTFW ? 20 : 0) +
      (p.pathToPRforTFW ? 15 : 0) +
      Math.min(15, (clamp(p.wageFloorTFW, 16.10, 30) - 16.10) / 14 * 15) +
      (p.antiDiscriminationLaws ? 10 : 0)
    ),
    0, 100
  );

  // --- Intégration ---
  const francisationOutcomes = round(p.francisationInvestment * 20); // milliers personnes/an ─ 1G$ → 20k
  const diplomaRecognitionSavings = round(p.credentialRecognition ? 3.5 : 0); // G$
  const housingUnitsNeeded = round(p.housingForNewcomers);

  return {
    gdpContribution,
    taxRevenueContribution,
    dependencyRatioWithout: dependencyWithout,
    dependencyRatioWith: dependencyWith,
    laborShortageGap,
    stemWorkers,
    healthcareBurdenMyth,
    welfareMythDebunked,
    exploitationReduction,
    wageTheftRecovered,
    workerProtectionsScore,
    francisationOutcomes,
    diplomaRecognitionSavings,
    housingUnitsNeeded,
    myths: IMMIGRATION_MYTHS,
  };
}

/**
 * Intégration dans le moteur principal : impact de l'immigration sur la croissance
 * et les recettes fiscales.
 */
export function computeImmigrationImpact(p: ImmigrationParams): {
  gdpBoost: number;
  taxBoost: number;
  dependencyImprovement: number;
} {
  const out = simulateImmigration(p);
  return {
    gdpBoost: round(out.gdpContribution / CANADA_GDP * 100, 2),
    taxBoost: round(out.taxRevenueContribution),
    dependencyImprovement: round(out.dependencyRatioWithout - out.dependencyRatioWith, 1),
  };
}
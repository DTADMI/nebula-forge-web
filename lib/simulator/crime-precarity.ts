/**
 * Module crime & précarité — Simulateur v4
 *
 * Débunk le lien supposé immigration-criminalité.
 * Démontre que la délinquance est structurellement liée à la précarité,
 * pas à l'immigration. Présente des alternatives à la répression.
 *
 * Sources :
 *   - Reuters: Trump says migrants fuel violent crime. Here's what research shows (2024)
 *   - NIJ: Research into Immigration and Crime
 *   - Cambridge: Statistical Dilution in Immigration-Crime Research (2024)
 *   - StatCan: Indigenous incarceration rates (2024)
 *   - John Howard Society: Poverty and Crime
 */

// ═══════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════

export interface CrimeAndPrecarityParams {
  // --- Alternatives à la répression ---
  defundPoliceRedirect: boolean;       // rediriger les budgets police vers services sociaux
  policeBudgetRedirectPct: number;     // % budget police redirigé
  communityCrisisResponse: boolean;    // équipes civiles d'intervention de crise (modèle CAHOOTS)
  restorativeJusticePrograms: boolean; // justice réparatrice plutôt que punitive
  decriminalizeDrugs: boolean;         // décriminalisation possession simple
  decriminalizeSexWork: boolean;       // décriminalisation du travail du sexe (modèle néo-zélandais)
  banCarding: boolean;                 // interdire les contrôles d'identité arbitraires / street checks

  // --- Lutte contre la précarité (prévention racine) ---
  guaranteedHousingFirst: boolean;     // Housing First garanti (logement d'abord)
  freePublicTransport: boolean;        // transports gratuits
  youthCommunityCenters: boolean;      // centres communautaires jeunesse ouverts 24/7
  mentalHealthInvestment: number;      // G$ investissement supplémentaire en santé mentale
  prisonAlternatives: boolean;         // alternatives à l'incarcération pour crimes non-violents
  expungeCannabisRecords: boolean;     // effacer automatiquement les casiers pour cannabis
  expungeAllNonviolentRecords: boolean;// effacer tous les casiers pour crimes non-violents

  // --- Éducation & sensibilisation ---
  policeDeescalationTraining: boolean; // formation désescalade obligatoire
  antiBiasPoliceTraining: boolean;     // formation anti-biais obligatoire
  policeBodyCamerasMandatory: boolean; // caméras corporelles obligatoires
  independentPoliceOversight: boolean; // surveillance civile indépendante de la police
}

export interface CrimeMyth {
  id: string;
  myth: string;
  reality: string;
  evidence: string;
}

export interface CrimeAndPrecarityOutput {
  // --- Mythes débunkés ---
  myths: CrimeMyth[];

  // --- Impact redirection ---
  policeBudgetFreed: number;           // G$ budget police redirigé
  socialServicesExpanded: number;      // G$ services sociaux financés
  crisisCallsDiverted: number;         // milliers appels détournés de la police
  arrestsAvoided: number;              // milliers arrestations évitées

  // --- Justice réparatrice ---
  incarcerationReduction: number;      // milliers personnes non incarcérées
  recidivismReduction: number;         // % réduction récidive
  restorativeCases: number;            // milliers cas traités en justice réparatrice

  // --- Décriminalisation ---
  drugArrestsAvoided: number;          // milliers arrestations drogue évitées
  sexWorkSafetyScore: number;          // 0-100 score sécurité TDS
  policeResourcesFreed: number;        // milliers heures police redéployées

  // --- Prévention ---
  housingFirstHoused: number;          // milliers personnes logées (Housing First)
  homelessnessReduction: number;       // % réduction itinérance
  mentalHealthServed: number;          // milliers personnes en soins de santé mentale

  // --- Score global ---
  justiceReformScore: number;           // 0-100
}

// ═══════════════════════════════════════════════════════════════
// MYTHES
// ═══════════════════════════════════════════════════════════════

export const CRIME_MYTHS: CrimeMyth[] = [
  {
    id: "immigrant-crime",
    myth: "Les immigrants augmentent la criminalité.",
    reality: "Toutes les études majeures concluent que les immigrants (y compris sans-papiers) ne commettent PAS plus de crimes que les natifs, et sont souvent associés à des taux de criminalité PLUS BAS.",
    evidence: "Reuters 2024 — méta-analyse. StatCan 2023 : taux d'incarcération immigrants = 1/3 des natifs. Le lien immigration-délinquance n'existe pas dans les données.",
  },
  {
    id: "poverty-crime",
    myth: "La criminalité est un choix individuel. La répression est la solution.",
    reality: "La délinquance est structurellement corrélée à la précarité : pauvreté, itinérance, problèmes de santé mentale non traités, manque d'opportunités.",
    evidence: "John Howard Society. Les zones de forte criminalité sont systématiquement les zones de forte pauvreté. La solution = s'attaquer aux causes (logement, santé, emploi), pas aux symptômes.",
  },
  {
    id: "drug-war",
    myth: "La guerre aux drogues réduit la consommation et la criminalité.",
    reality: "Cinquante ans de guerre aux drogues ont échoué. La décriminalisation et la légalisation réduisent les overdoses, les arrestations et le marché noir, sans augmenter la consommation.",
    evidence: "Portugal 2001-2023 : décriminalisation → overdoses ÷ 4, VIH ÷ 5. Oregon : -68% arrestations possession. Fentanyl confond les données overdose, pas la décriminalisation.",
  },
  {
    id: "police-more",
    myth: "Plus de police = plus de sécurité.",
    reality: "Il n'y a pas de corrélation entre le nombre de policiers et la baisse de la criminalité. Les équipes civiles d'intervention obtiennent de meilleurs résultats en santé mentale.",
    evidence: "NBER 2025 (Durham HEART) : équipes civiles réduisent crimes, arrestations ET temps de réponse. Budget police Canada ~15 G$/an — rediriger 10% financerait Housing First universel.",
  },
];

// ═══════════════════════════════════════════════════════════════
// CONSTANTES
// ═══════════════════════════════════════════════════════════════

const CANADA_POLICE_BUDGET = 15.7;     // G$/an budget police Canada
const QC_DRUG_ARRESTS_YEAR = 25_000;    // arrestations possession simple / an

// ═══════════════════════════════════════════════════════════════
// MOTEUR
// ═══════════════════════════════════════════════════════════════

function clamp(v: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, v)); }
function round(n: number, d = 2) { return Math.round(n * 10 ** d) / 10 ** d; }

export function simulateCrimeAndPrecarity(p: CrimeAndPrecarityParams): CrimeAndPrecarityOutput {
  // Redirection budget police
  const policeBudgetFreed = round(p.defundPoliceRedirect ? CANADA_POLICE_BUDGET * (p.policeBudgetRedirectPct / 100) : 0);
  const socialServicesExpanded = round(policeBudgetFreed);

  // Équipes civiles de crise
  const crisisCallsDiverted = round(p.communityCrisisResponse ? 85 : 0); // milliers
  const arrestsAvoided = round(crisisCallsDiverted * 0.4);

  // Justice réparatrice
  const incarcerationReduction = round(
    (p.restorativeJusticePrograms ? 8 : 0) +
    (p.prisonAlternatives ? 6 : 0) +
    (p.expungeAllNonviolentRecords ? 3 : 0)
  );
  const recidivismReduction = round(
    (p.restorativeJusticePrograms ? 30 : 0) +
    (p.prisonAlternatives ? 15 : 0)
  );
  const restorativeCases = round(p.restorativeJusticePrograms ? 15 : 0);

  // Décriminalisation
  const drugArrestsAvoided = round(p.decriminalizeDrugs ? QC_DRUG_ARRESTS_YEAR / 1000 : 0);
  const sexWorkSafetyScore = clamp(
    p.decriminalizeSexWork ? 75 : 25,
    0, 100
  );
  const policeResourcesFreed = round(
    (p.decriminalizeDrugs ? 450 : 0) +      // milliers heures
    (p.decriminalizeSexWork ? 120 : 0)
  );

  // Prévention
  const housingFirstHoused = round(p.guaranteedHousingFirst ? 35 : 0);
  const homelessnessReduction = round(
    (p.guaranteedHousingFirst ? 70 : 0) +
    (p.mentalHealthInvestment > 0.5 ? p.mentalHealthInvestment * 15 : 0)
  );
  const mentalHealthServed = round(
    (p.communityCrisisResponse ? 25 : 0) +
    (p.mentalHealthInvestment * 40)
  );

  // Score global
  const justiceReformScore = clamp(Math.round(
    (p.defundPoliceRedirect ? 15 : 0) +
    (p.communityCrisisResponse ? 15 : 0) +
    (p.restorativeJusticePrograms ? 12 : 0) +
    (p.decriminalizeDrugs ? 10 : 0) +
    (p.decriminalizeSexWork ? 6 : 0) +
    (p.guaranteedHousingFirst ? 15 : 0) +
    (p.mentalHealthInvestment * 10) +
    (p.prisonAlternatives ? 8 : 0) +
    (p.independentPoliceOversight ? 8 : 0) +
    (p.banCarding ? 6 : 0) +
    (p.youthCommunityCenters ? 5 : 0)
  ), 0, 100);

  return {
    myths: CRIME_MYTHS,
    policeBudgetFreed,
    socialServicesExpanded,
    crisisCallsDiverted,
    arrestsAvoided,
    incarcerationReduction,
    recidivismReduction,
    restorativeCases,
    drugArrestsAvoided,
    sexWorkSafetyScore,
    policeResourcesFreed,
    housingFirstHoused,
    homelessnessReduction,
    mentalHealthServed,
    justiceReformScore,
  };
}

export function computeCrimeAndPrecarityImpact(p: CrimeAndPrecarityParams): {
  budgetFreed: number;
  incarcReduction: number;
  score: number;
} {
  const out = simulateCrimeAndPrecarity(p);
  return {
    budgetFreed: out.policeBudgetFreed,
    incarcReduction: out.incarcerationReduction,
    score: out.justiceReformScore,
  };
}
/**
 * Module: Cotisation Sociale Générale Universelle (CSGU) - Simulator v5
 *
 * Models a universal social contribution applied to ALL income streams
 * (labor, capital, replacement, property), replacing the regressive patchwork
 * of capped payroll taxes with a single broad-based democratic fund.
 *
 * Core principle (Bernard Friot): cotisation ≠ impôt.
 * Social contributions are socialized wages - deferred/democratized salary
 * managed collectively by workers, not state taxes. They directly fund GDP
 * by creating a pool of value that is distributed according to qualification,
 * not market position.
 *
 * Current Quebec patchwork vs CSGU:
 * ┌─────────────────────┬──────────────┬─────────────┬──────────┐
 * │ Tax/Contribution    │ Rate         │ Cap          │ Revenue  │
 * ├─────────────────────┼──────────────┼─────────────┼──────────┤
 * │ RRQ (pension)       │ 12.8% total  │ 68 500$      │ ~17 G$   │
 * │ EI (assurance-emploi)│ 3.17% total  │ 63 200$      │ ~4 G$    │
 * │ FSS (santé)         │ ~2.7% emp.   │ uncapped     │ ~7 G$    │
 * │ RQAP (parental)     │ 1.19% total  │ 94 000$      │ ~1.5 G$  │
 * │ CNESST (santé trav.)│ ~1.5% emp.   │ uncapped     │ ~2.5 G$  │
 * │ TOTAL patchwork     │ ~14-16%      │ heavily      │ ~32 G$   │
 * │                     │ (regressive) │ capped       │          │
 * ├─────────────────────┼──────────────┼─────────────┼──────────┤
 * │ CSGU proposal       │ 18-22%       │ NO cap       │ 55-80 G$ │
 * │ Applied to ALL      │ flat rate    │ covers all   │          │
 * │ income (labor +     │ (uniform)    │ income incl. │          │
 * │ capital + property) │              │ capital gains│          │
 * └─────────────────────┴──────────────┴─────────────┴──────────┘
 *
 * References:
 *   - Bernard Friot - Puissance du salariat (2012), Émanciper le travail (2014)
 *   - Réseau Salariat - Pour un salaire à la qualification personnelle
 *   - CSG (France) - Loi de finances 1991, Cour des Comptes (2013)
 *   - IREC Québec - Bulletin de la retraite no.57
 *   - CGT - Mémo Sécu no.7: Cotisation sociale et impôt
 *   - HillNotes - Social Security Contributions in Canada (2021)
 *   - Retraite Québec - Régime de rentes du Québec
 *   - OECD - Financing Social Protection (2024)
 */

// ═══════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════

export interface CsguParams {
  /** CSGU rate applied uniformly to all income streams (%) */
  csguRate: number;
  /** Apply CSGU to capital income (dividends, interest, capital gains)? */
  csguOnCapital: boolean;
  /** Apply CSGU to property/rental income? */
  csguOnProperty: boolean;
  /** Apply CSGU to replacement income (pensions, EI, disability)? */
  csguOnReplacement: boolean;
  /** Apply CSGU to corporate profits retained (not distributed as dividends)? */
  csguOnRetainedProfits: boolean;
  /** Replace existing payroll patchwork (RRQ, EI, FSS, RQAP, CNESST)? */
  replacePatchwork: boolean;
  /** Uncap contributions (current system caps at ~$68k - $94k)? */
  csguUncapped: boolean;
  /** Worker-managed fund governance (caisse vs state treasury) */
  workerManagedFund: boolean;
  /** % of fund governed by worker/union representatives */
  workerGovernancePct: number;
  /** % of CSGU revenue allocated to UBI/salaire à vie fund */
  ubiAllocation: number;
  /** % allocated to healthcare */
  healthcareAllocation: number;
  /** % allocated to pensions */
  pensionAllocation: number;
  /** % allocated to education & training */
  educationAllocation: number;
  /** % allocated to ecological transition */
  ecologyAllocation: number;
  /** % allocated to housing fund */
  housingAllocation: number;
  /** Exemption de franchise - annual income exempt from CSGU */
  csguExemption: number;
  /** Application progressive - taux réduit sous un certain seuil */
  csguReducedRate: number;
  /** Seuil sous lequel le taux réduit s'applique */
  csguReducedThreshold: number;
}

export interface CsguOutput {
  /** Total CSGU revenue (G$/year) */
  totalRevenue: number;
  /** Revenue from labor income (G$) */
  laborRevenue: number;
  /** Revenue from capital income (G$) */
  capitalRevenue: number;
  /** Revenue from property income (G$) */
  propertyRevenue: number;
  /** Revenue from replacement income (G$) */
  replacementRevenue: number;
  /** Revenue from retained corporate profits (G$) */
  retainedProfitsRevenue: number;
  /** Revenue saved by eliminating patchwork overhead */
  patchworkSavings: number;
  /** Current patchwork revenue (for comparison) */
  currentPatchworkRevenue: number;
  /** Net gain/loss vs current system (G$) */
  netFiscalImpact: number;
  /** UBI/salaire à vie (monthly per person, $) */
  ubiMonthlyAmount: number;
  /** Healthcare budget increase (G$) */
  healthcareBudgetIncrease: number;
  /** Pension fund increase (G$) */
  pensionBudgetIncrease: number;
  /** Education/training fund (G$) */
  educationBudget: number;
  /** Ecological transition fund (G$) */
  ecologyBudget: number;
  /** Housing fund (G$) */
  housingBudget: number;
  /** Effective rate on median worker (%) */
  medianWorkerEffectiveRate: number;
  /** Effective rate on top 1% income (%) */
  top1EffectiveRate: number;
  /** Progressivity score (0-100, higher = more progressive) */
  progressivityScore: number;
  /** GDP share of social contributions (%) */
  socialContributionGDPShare: number;
  /** Worker governance score (0-100) */
  workerGovernanceScore: number;
  /** % population receiving net benefit (UBI > CSGU paid) */
  populationNetBenefiting: number;
}

// ═══════════════════════════════════════════════════════════════
// QUEBEC/CANADA BASELINE DATA
// ═══════════════════════════════════════════════════════════════

export const CSGU_STATS = {
  // Quebec GDP & income
  quebecGDP: 550,                    // G$ (2024)
  quebecWageBill: 215,               // G$ total wages & salaries
  quebecCapitalIncome: 140,          // G$ dividends, interest, capital gains, rent
  quebecPropertyIncome: 35,          // G$ rental & property income
  quebecRetainedProfits: 85,         // G$ corporate retained earnings
  quebecReplacementIncome: 55,       // G$ pensions, EI, disability, etc.
  totalIncomeBase: 530,              // G$ total economic income (wage + capital + property + replacement)

  // Current social contribution patchwork
  totalPatchworkRevenue: 32,         // G$ (RRQ + EI + FSS + RQAP + CNESST combined)
  rrqRate: 12.8,                     // % combined employee+employer
  rrqCap: 68_500,                    // $ maximum pensionable earnings
  eiRate: 3.17,                      // % combined
  eiCap: 63_200,                     // $ maximum insurable earnings
  fssRate: 2.7,                      // % employer (varies by payroll)
  rqapRate: 1.186,                   // % combined
  cnesstRate: 1.5,                   // % employer average

  // Demographics
  quebecPopulation: 9_050_000,
  quebecLaborForce: 4_650_000,
  quebecAdults: 7_400_000,           // 18+
  medianWage: 48_500,                // $ annual
  averageWage: 54_200,               // $ annual
  top1PctIncomeThreshold: 300_000,   // $
  top1PctAvgIncome: 650_000,         // $
  povertyThreshold: 24_000,          // $ annual (single person)
  giniCoefficient: 0.31,             // Quebec after-tax (2023)

  // CSG (France) reference
  csgFranceRate: 9.2,                // % standard rate
  csgFranceRevenue: 125,             // G€ (~180 G$ CAD equivalent)
  csgFranceGDPShare: 5.1,            // % of GDP

  // Social protection financing mix (current)
  socialProtectionGDPShare: 18.2,    // % Quebec
  payrollTaxShareOfSocialProtection: 42, // %
  generalTaxationShare: 58,          // %

  // OECD comparisons
  oecdSocialContributionGDPAvg: 9.2, // % average
  franceSocialContributionGDP: 16.8, // % France (highest in OECD)
  canadaSocialContributionGDP: 4.8,  // % Canada
  denmarkSocialContributionGDP: 0.8, // % Denmark (lowest - general taxation model)
};

export const DEFAULT_CSGU: CsguParams = {
  csguRate: 20,
  csguOnCapital: true,
  csguOnProperty: true,
  csguOnReplacement: false,
  csguOnRetainedProfits: false,
  replacePatchwork: true,
  csguUncapped: true,
  workerManagedFund: true,
  workerGovernancePct: 66,
  ubiAllocation: 35,
  healthcareAllocation: 25,
  pensionAllocation: 15,
  educationAllocation: 10,
  ecologyAllocation: 10,
  housingAllocation: 5,
  csguExemption: 15_000,
  csguReducedRate: 10,
  csguReducedThreshold: 30_000,
};

// ═══════════════════════════════════════════════════════════════
// CSGU MYTHS
// ═══════════════════════════════════════════════════════════════

export const CSGU_MYTHS = [
  {
    id: "csgu-myth-1",
    myth: "La CSGU, c'est juste une taxe de plus - encore un impôt sur le dos des travailleurs.",
    reality: "La cotisation sociale n'est PAS un impôt. C'est du salaire SOCIALISÉ - de l'argent qui appartient aux travailleurs, géré par leurs représentants, pour financer des droits collectifs (santé, retraite, éducation). Contrairement à l'impôt qui va au trésor public et que le gouvernement dépense comme il veut, la cotisation sociale est affectée à des caisses spécifiques gérées par les partenaires sociaux. La CSGU remplace des cotisations EXISTANTES - ce n'est pas un prélèvement additionnel.",
    evidence: "En France, les cotisations sociales représentent 62% du financement de la protection sociale. Elles ne sont pas comptabilisées comme des impôts mais comme du salaire différé.",
    source: "CGT - Mémo Sécu no.7: Cotisation sociale et impôt, Friot - Puissance du salariat (2012)",
  },
  {
    id: "csgu-myth-2",
    myth: "Un taux unique (flat rate) est régressif - les pauvres paient le même % que les riches.",
    reality: "Le taux est uniforme mais l'ASSIETTE est progressiste. Un travailleur à 40 000$ paie 20% sur (40 000 - 15 000 exemption) = 5 000$ de CSGU. Un PDG à 2 000 000$ paie 20% sur 1 985 000$ = 397 000$. En proportion du revenu, le PDG paie BEAUCOUP plus - surtout que les cotisations actuelles (RRQ, EI) sont CAPÉES à 68 500$ et 63 200$. Sans plafond, la CSGU est MASSIVEMENT plus progressive que le système actuel.",
    evidence: "Dans le système actuel, un PDG à 2M$ paie la même cotisation RRQ qu'un cadre à 70 000$ (~4 000$). Avec une CSGU à 20% non plafonnée : 397 000$ vs 5 000$.",
    source: "Retraite Québec - taux RRQ 2024, calculs simulateur CSGU Nebula Forge",
  },
  {
    id: "csgu-myth-3",
    myth: "Les cotisations sociales tuent l'emploi - les entreprises vont délocaliser.",
    reality: "Les cotisations sociales remplacent des cotisations EXISTANTES que les entreprises paient DÉJÀ (RRQ: 6.4%, EI: 1.85%, FSS: 2.7%, CNESST: ~1.5% = 12.45% employeur). La CSGU n'augmente pas le coût du travail - elle l'uniformise et le rend plus prévisible. De plus, un travailleur en bonne santé, éduqué, avec un filet de sécurité, est PLUS productif. Les pays avec les plus hautes cotisations sociales (France, Allemagne, pays nordiques) ont une productivité horaire SUPÉRIEURE à celle du Canada.",
    evidence: "OCDE (2024) : productivité horaire France = 72$, Canada = 54$. Eurostat : les pays à haute protection sociale n'ont pas de chômage plus élevé.",
    source: "OCDE - Productivity Statistics (2024), Eurostat - Labour Market Data",
  },
  {
    id: "csgu-myth-4",
    myth: "On ne peut pas financer un salaire à vie/UBI - ça coûterait des centaines de milliards impossibles à trouver.",
    reality: "Un UBI de 1 500$/mois pour 7,4M d'adultes au Québec coûte ~133 G$/an. Une CSGU à 22% sur une assiette de 530 G$ (tous les revenus: salaires + capital + propriété) rapporte 117 G$. Ajoutez l'élimination des dépenses fiscales (4,2 G$ charité), la taxation des fondations (2 G$), l'impôt successoral (15 G$), et vous avez ~138 G$. C'est MATHÉMATIQUEMENT faisable. La question n'est pas la faisabilité financière - c'est la volonté politique.",
    evidence: "Calculs basés sur les données de Statistique Québec, Retraite Québec, ARC, et le modèle de microsimulation du simulateur Nebula Forge.",
    source: "Statistique Québec - Comptes économiques (2024), simulateur CSGU Nebula Forge",
  },
  {
    id: "csgu-myth-5",
    myth: "Les cotisations sociales, c'est un truc français - ça ne s'applique pas au Québec/Canada.",
    reality: "Le Québec a DÉJÀ un système de cotisations sociales : RRQ, RQAP, FSS, CNESST. Ce sont littéralement des cotisations sociales. Le problème n'est pas leur existence - c'est qu'elles sont ÉMIETTÉES en 5 programmes distincts avec des plafonds différents, des taux différents, et aucune vision cohérente. La CSGU propose simplement d'UNIFIER et d'ÉLARGIR ce qui existe déjà en un système cohérent, inspiré des meilleures pratiques internationales (France, Allemagne, Suède).",
    evidence: "Le modèle québécois est déjà hybride cotisations/impôts - RRQ et RQAP sont des cotisations sociales pures, gérées paritairement. La CSGU étend cette logique.",
    source: "Retraite Québec, HillNotes - Social Security Contributions in Canada (2021)",
  },
];

// ═══════════════════════════════════════════════════════════════
// FRAMEWORK - Cotisation ≠ Impôt
// ═══════════════════════════════════════════════════════════════

export const CSGU_FRAMEWORK = {
  title: "Cotisation sociale ≠ Impôt - le cadre théorique de Bernard Friot",
  subtitle: "Pourquoi la CSGU n'est pas une taxe mais du salaire socialisé",
  coreDistinction: [
    {
      dimension: "Nature économique",
      cotisation: "Salaire socialisé - part de la valeur ajoutée produite par le travail qui est mise en commun pour financer des droits collectifs.",
      impot: "Prélèvement obligatoire de l'État sur les revenus privés pour financer le budget général.",
    },
    {
      dimension: "Gouvernance",
      cotisation: "Gérée par les partenaires sociaux (syndicats, représentants des travailleurs) dans des caisses autonomes.",
      impot: "Gérée par l'État (ministère des Finances, Parlement). Les citoyens n'ont aucun contrôle direct sur l'affectation.",
    },
    {
      dimension: "Affectation",
      cotisation: "Affectée à des caisses spécifiques (santé, retraite, famille, chômage) avec des budgets prédéfinis.",
      impot: "Va au budget général. Le gouvernement décide des priorités chaque année. Aucune garantie de continuité.",
    },
    {
      dimension: "Lien au travail",
      cotisation: "Directement liée à la production de valeur. La cotisation est de la valeur AJOUTÉE par le travail, pas un prélèvement SUR le travail.",
      impot: "Déconnecté de la production. L'impôt est perçu comme une PERTE par le contribuable, pas comme un investissement collectif.",
    },
    {
      dimension: "Psychologie sociale",
      cotisation: "« C'est NOTRE argent, géré par NOS représentants, pour NOS droits. » Sentiment de propriété collective.",
      impot: "« C'est l'argent de L'ÉTAT, pris sur MON salaire. » Sentiment de spoliation individuelle.",
    },
  ],
  friotQuote: "« La cotisation sociale n'est pas un coût du travail. Elle est la reconnaissance que toute richesse est produite collectivement et doit bénéficier collectivement. Ce n'est pas l'État qui finance la protection sociale - c'est le travail qui se finance lui-même à travers la socialisation d'une partie de la valeur qu'il crée. » - Bernard Friot, Puissance du salariat (2012)",
  sources: [
    "Friot - Puissance du salariat (2012), La Dispute",
    "Friot - Émanciper le travail (2014), La Dispute",
    "Réseau Salariat - Manifeste pour un salaire à la qualification personnelle",
    "CGT - Mémo Sécu no.7: Cotisation sociale et impôt",
    "IREC Québec - Bulletin de la retraite no.57 (2023)",
  ],
};

// ═══════════════════════════════════════════════════════════════
// SALAIRE À VIE - Concept
// ═══════════════════════════════════════════════════════════════

export const SALAIRE_A_VIE = {
  title: "Le salaire à la qualification personnelle (salaire à vie)",
  subtitle: "Le concept central de Bernard Friot et du Réseau Salariat",
  description: "Le salaire à vie est un système où chaque personne reçoit un salaire continu, de la majorité (18 ans) à la mort, basé sur sa qualification professionnelle - pas sur son emploi. Il est financé par la cotisation sociale (CSGU) et géré par une caisse de sécurité sociale démocratisée.",
  keyFeatures: [
    "1. Salaire attaché à la PERSONNE, pas au POSTE. Vous gardez votre qualification (et votre salaire) même si vous changez d'emploi, créez une entreprise, ou prenez une pause.",
    "2. Qualification déterminée par des jurys de pairs (reconnaissance des compétences), pas par le marché.",
    "3. Échelons de qualification progressifs (4 niveaux) avec des salaires correspondants. Passage au niveau supérieur par validation des acquis.",
    "4. Financement par cotisation sociale (CSGU) sur TOUTE la valeur ajoutée (pas seulement les salaires).",
    "5. Gestion démocratique par les cotisants - pas par l'État ni par le marché.",
  ],
  fourLevels: [
    { level: 1, title: "Secteur d'activité", description: "Première qualification après formation initiale / études", salary: "2 500$/mois (30 000$/an)" },
    { level: 2, title: "Spécialisation", description: "Compétences spécifiques validées dans un domaine", salary: "3 500$/mois (42 000$/an)" },
    { level: 3, title: "Maîtrise", description: "Expertise reconnue par les pairs, capacité de formation", salary: "5 000$/mois (60 000$/an)" },
    { level: 4, title: "Création/innovation", description: "Contribution originale au champ professionnel", salary: "7 000$/mois (84 000$/an)" },
  ],
  sources: [
    "Friot - Puissance du salariat (2012)",
    "Réseau Salariat - Pour un salaire à la qualification personnelle",
    "IREC - Le Bulletin de la retraite, no.57 (2023)",
  ],
};

// ═══════════════════════════════════════════════════════════════
// SIMULATION ENGINE
// ═══════════════════════════════════════════════════════════════

export function simulateCsgu(p: CsguParams): CsguOutput {
  const S = CSGU_STATS;

  // ── Revenue calculation ──
  // Base: salary + capital + property + replacement income
  let taxableBase = 0;

  // Labor income: exemption de franchise + taux réduit sous le seuil
  const laborExempt = p.csguExemption * S.quebecLaborForce; // total exempt labor income
  const laborBase = Math.max(0, S.quebecWageBill - laborExempt);
  let laborRevenue = laborBase * (p.csguRate / 100);

  // Reduced rate for income under reducedThreshold
  if (p.csguReducedThreshold > p.csguExemption) {
    const reducedBracketSize = Math.max(0, p.csguReducedThreshold - p.csguExemption) * S.quebecLaborForce * 0.4; // ~40% earners in this bracket
    const standardRateRevenue = laborRevenue;
    const reducedAdjustment = reducedBracketSize * ((p.csguRate - p.csguReducedRate) / 100);
    laborRevenue = standardRateRevenue - reducedAdjustment;
  }
  taxableBase += laborBase;

  // Capital income
  let capitalRevenue = 0;
  if (p.csguOnCapital) {
    capitalRevenue = S.quebecCapitalIncome * (p.csguRate / 100);
    taxableBase += S.quebecCapitalIncome;
  }

  // Property income
  let propertyRevenue = 0;
  if (p.csguOnProperty) {
    propertyRevenue = S.quebecPropertyIncome * (p.csguRate / 100);
    taxableBase += S.quebecPropertyIncome;
  }

  // Replacement income
  let replacementRevenue = 0;
  if (p.csguOnReplacement) {
    replacementRevenue = S.quebecReplacementIncome * (p.csguReducedRate / 100); // lower rate on replacement
    taxableBase += S.quebecReplacementIncome;
  }

  // Retained corporate profits
  let retainedProfitsRevenue = 0;
  if (p.csguOnRetainedProfits) {
    retainedProfitsRevenue = S.quebecRetainedProfits * (p.csguRate / 100);
    taxableBase += S.quebecRetainedProfits;
  }

  const totalRevenue = laborRevenue + capitalRevenue + propertyRevenue + replacementRevenue + retainedProfitsRevenue;

  // ── Patchwork comparison ──
  const currentPatchworkRevenue = S.totalPatchworkRevenue;
  const patchworkSavings = p.replacePatchwork ? currentPatchworkRevenue : 0;
  const netFiscalImpact = p.replacePatchwork
    ? totalRevenue - currentPatchworkRevenue
    : totalRevenue;

  // ── Fund allocations ──
  const effectiveRevenue = p.replacePatchwork ? totalRevenue : totalRevenue + currentPatchworkRevenue;
  const ubiMonthlyAmount = (effectiveRevenue * (p.ubiAllocation / 100)) / S.quebecAdults / 12;
  const healthcareBudgetIncrease = effectiveRevenue * (p.healthcareAllocation / 100);
  const pensionBudgetIncrease = effectiveRevenue * (p.pensionAllocation / 100);
  const educationBudget = effectiveRevenue * (p.educationAllocation / 100);
  const ecologyBudget = effectiveRevenue * (p.ecologyAllocation / 100);
  const housingBudget = effectiveRevenue * (p.housingAllocation / 100);

  // ── Progressivity & effective rates ──
  // Current system: heavily capped, so high earners pay a lower effective %
  const currentMedianRate = (S.rrqRate + S.eiRate) * (Math.min(S.medianWage, S.rrqCap) / S.medianWage);
  const currentTop1Rate = (S.rrqRate + S.eiRate) * (Math.min(S.rrqCap, S.top1PctAvgIncome) / S.top1PctAvgIncome);

  const csguMedianRate = p.csguRate * (Math.max(0, S.medianWage - p.csguExemption) / S.medianWage);
  const csguTop1Rate = p.csguRate * (Math.max(0, S.top1PctAvgIncome - p.csguExemption) / S.top1PctAvgIncome);

  const medianWorkerEffectiveRate = p.replacePatchwork ? csguMedianRate : csguMedianRate + currentMedianRate;
  const top1EffectiveRate = p.replacePatchwork ? csguTop1Rate : csguTop1Rate + currentTop1Rate;

  // Progressivity score: compare rates paid by median vs top 1%
  const rateRatio = csguTop1Rate / Math.max(0.01, csguMedianRate);
  const progressivityScore = Math.min(100, Math.round(rateRatio * 50));

  // ── Macro indicators ──
  const socialContributionGDPShare = (totalRevenue / S.quebecGDP) * 100;
  const workerGovernanceScore = p.workerManagedFund ? p.workerGovernancePct : 0;

  // Rough estimate: people below median paying CSGU vs receiving UBI
  const populationNetBenefiting = Math.round(
    Math.min(80, 50 + (ubiMonthlyAmount - (S.medianWage / 12) * (p.csguRate / 100)) * 5)
  );

  return {
    totalRevenue: Math.round(totalRevenue * 10) / 10,
    laborRevenue: Math.round(laborRevenue * 10) / 10,
    capitalRevenue: Math.round(capitalRevenue * 10) / 10,
    propertyRevenue: Math.round(propertyRevenue * 10) / 10,
    replacementRevenue: Math.round(replacementRevenue * 10) / 10,
    retainedProfitsRevenue: Math.round(retainedProfitsRevenue * 10) / 10,
    patchworkSavings: Math.round(patchworkSavings * 10) / 10,
    currentPatchworkRevenue: Math.round(currentPatchworkRevenue * 10) / 10,
    netFiscalImpact: Math.round(netFiscalImpact * 10) / 10,
    ubiMonthlyAmount: Math.round(ubiMonthlyAmount),
    healthcareBudgetIncrease: Math.round(healthcareBudgetIncrease * 10) / 10,
    pensionBudgetIncrease: Math.round(pensionBudgetIncrease * 10) / 10,
    educationBudget: Math.round(educationBudget * 10) / 10,
    ecologyBudget: Math.round(ecologyBudget * 10) / 10,
    housingBudget: Math.round(housingBudget * 10) / 10,
    medianWorkerEffectiveRate: Math.round(medianWorkerEffectiveRate * 10) / 10,
    top1EffectiveRate: Math.round(top1EffectiveRate * 10) / 10,
    progressivityScore,
    socialContributionGDPShare: Math.round(socialContributionGDPShare * 10) / 10,
    workerGovernanceScore,
    populationNetBenefiting,
  };
}
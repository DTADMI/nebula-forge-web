/**
 * Économie québécoise & canadienne - Moteur de simulation de redistribution v3
 *
 * Ajouts v3 :
 *   - Modèle dynamique (croissance, courbe de Laffer, fuite des capitaux)
 *   - Contrôle des capitaux aux frontières (toggle)
 *   - Nationalisation d'industries clés (Hydro-Québec, banques)
 *   - Profils individuels de citoyen·ne·s (8 prédéfinis + custom)
 *   - Barème complet d'impôt sur la fortune (paliers éditables)
 *   - Imposition du patrimoine au-delà des revenus (succession, fiducies,
 *     comptes offshore, art/objets de collection, résidence principale,
 *     registre public des bénéficiaires effectifs, exit tax)
 *   - Bouclage des loopholes (paquet intégré)
 *
 * Sources :
 *   - Statistique Canada - Comptes du bilan national (T1 2026)
 *   - DPB/PBO - Estimation du sommet de la distribution (2025)
 *   - Revenu Québec - Barèmes 2026
 *   - ARC - Taux fédéraux 2026
 *   - Hydro-Québec - Rapport annuel 2025 (dividende 2,2 G$)
 *   - Norwegian Tax Administration, Swiss cantonal rates, Spanish wealth tax
 *   - CRA Tax Gap Report (2026)
 */

// ═══════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════

import { computeNationalizationRevenue as computeExtendedNatRevenue } from "./nationalization";

export interface WealthTaxBracket {
  threshold: number; // $ seuil de richesse nette
  rate: number;      // % taux annuel sur la tranche
}

export interface IncomeTaxBracket {
  threshold: number; // $ seuil de revenu annuel
  federalRate: number;
  quebecRate: number;
}

export interface CitizenProfile {
  id: string;
  label: string;
  category: string;
  income: number;       // $ annuel brut
  netWorth: number;     // $ patrimoine net
  dependents: number;   // personnes à charge
  age: number;
  primaryResidence: number; // $ valeur résidence principale
  rrspTfsa: number;     // $ comptes enregistrés
  offshorePct: number;  // % patrimoine offshore (0-100)
  description: string;
}

export interface SimParams {
  // --- Impôts sur le revenu ---
  incomeTaxBrackets: IncomeTaxBracket[];
  // --- Impôts sur la fortune ---
  wealthTaxBrackets: WealthTaxBracket[];
  // --- Impôts corporatifs ---
  corporateTaxRate: number;
  // --- Gains en capital ---
  capitalGainsInclusionRate: number;
  // --- TVQ/TPS ---
  salesTaxRate: number;
  // --- Dividende citoyen (UBI) ---
  ubiAmount: number;
  ubiAge: number;
  // --- Dépenses sociales (% budget Québec) ---
  socialSpendingPct: number;
  healthcarePct: number;
  educationPct: number;
  housingPct: number;
  greenTransitionPct: number;
  // --- Ressources naturelles ---
  resourceRoyaltyRate: number;
  // --- Salaire minimum ---
  minimumWage: number;
  // --- Modèle dynamique ---
  dynamicModel: boolean;
  growthMultiplier: number;      // sensibilité de la croissance aux dépenses publiques
  lafferElasticity: number;      // élasticité de la base taxable (0-1)
  capitalFlightElasticity: number; // 0 = aucun, 1 = fuite totale au-dessus du différentiel
  // --- Contrôle des capitaux ---
  capitalControls: boolean;
  // --- Nationalisations ---
  nationalizeHydroQuebec: boolean;
  hydroQuebecDividendPct: number;   // % dividende capté par l'État (100% = 4.4G$)
  nationalizeBigFiveBanks: boolean;
  bankNationalizationShare: number; // % capitalisation saisie (0-100)
  // --- Bouclage des loopholes ---
  closeTrustLoophole: boolean;
  closeOffshoreLoophole: boolean;
  closeArtCollectiblesLoophole: boolean;
  primaryResidenceTaxExemption: boolean;
  inheritanceTaxRate: number;
  exitTaxRate: number;
  beneficialOwnershipRegistry: boolean;
  // --- Contrôle des loyers ---
  rentControl: boolean;
  rentControlCapPct: number;      // % hausse annuelle max des loyers (0-10)
  vacancyDecontrol: boolean;      // réinitialisation au changement de locataire
  rentRegistry: boolean;          // registre public des loyers
  expropriateAirbnbConversion: boolean; // saisie des logements Airbnb → logement social
  // --- Profil citoyen individuel ---
  citizenProfileId: string;
  // --- Spectre communisme (meta-contrôleur 0-100) ---
  communismSpectrum: number;
  // --- Nationalisation étendue (13 services publics) ---
  nationalizationServices: Record<string, number>;
}

export interface DecileData {
  decile: number;
  label: string;
  wealthShare: number;
  populationShare: number;
  avgWealth: number;
  avgIncome: number;
  taxBurdenPct: number;
}

export interface CitizenResult {
  profile: CitizenProfile;
  incomeTax: number;
  wealthTax: number;
  ubiReceived: number;
  netDisposable: number;
  effectiveTaxRate: number;
  loopholeSavings: number;
  inheritanceTaxLiability: number;
  exitTaxLiability: number;
}

export interface SimOutput {
  deciles: DecileData[];
  giniBefore: number;
  giniAfter: number;
  totalWealth: number;
  totalTaxRevenue: number;
  federalRevenue: number;
  quebecRevenue: number;
  socialSpending: number;
  ubiCost: number;
  budgetBalance: number;
  top1PctWealth: number;
  povertyRate: number;
  medianPurchasingPower: number;
  gdpGrowthEstimate: number;
  capitalFlightLoss: number;
  nationalizationRevenue: number;
  loopholeRevenue: number;
  rentControlSavings: number;      // $ économisés par ménage locataire
  socialHousingUnits: number;      // logements convertis AirBnb→social
  citizenResult: CitizenResult;
}

// ═══════════════════════════════════════════════════════════════
// DONNÉES RÉELLES
// ═══════════════════════════════════════════════════════════════

export const CANADA_POPULATION = 41_800_000;
export const QUEBEC_POPULATION = 9_050_000;
export const CANADA_HOUSEHOLDS = 15_700_000;
export const QUEBEC_HOUSEHOLDS = 3_800_000;
export const CANADA_HOUSEHOLD_NET_WORTH = 18.6; // B$
export const QUEBEC_BUDGET = 130.6; // G$
export const FEDERAL_REVENUE = 355.6; // G$
export const GOV_DEFICIT_Q1 = 16.4; // G$
export const TOP1_PCT_WEALTH_SHARE = 24.0;
export const CANADA_GDP = 2900; // G$ approx 2025
export const QUEBEC_GDP = 550; // G$ approx 2025

export const ACTUAL_WEALTH_DISTRIBUTION: Omit<DecileData, "taxBurdenPct">[] = [
  { decile: 1,  label: "D1 (0-10%)",     wealthShare: 0.1, populationShare: 10, avgWealth: 12_400,   avgIncome: 15_200 },
  { decile: 2,  label: "D2 (10-20%)",    wealthShare: 0.5, populationShare: 10, avgWealth: 62_000,   avgIncome: 28_400 },
  { decile: 3,  label: "D3 (20-30%)",    wealthShare: 1.2, populationShare: 10, avgWealth: 148_800,  avgIncome: 40_100 },
  { decile: 4,  label: "D4 (30-40%)",    wealthShare: 2.2, populationShare: 10, avgWealth: 272_800,  avgIncome: 52_300 },
  { decile: 5,  label: "D5 (40-50%)",    wealthShare: 3.8, populationShare: 10, avgWealth: 471_200,  avgIncome: 65_800 },
  { decile: 6,  label: "D6 (50-60%)",    wealthShare: 6.0, populationShare: 10, avgWealth: 744_000,  avgIncome: 80_100 },
  { decile: 7,  label: "D7 (60-70%)",    wealthShare: 9.0, populationShare: 10, avgWealth: 1_116_000, avgIncome: 96_400 },
  { decile: 8,  label: "D8 (70-80%)",    wealthShare: 13.5,populationShare: 10, avgWealth: 1_674_000, avgIncome: 116_500 },
  { decile: 9,  label: "D9 (80-90%)",    wealthShare: 20.5,populationShare: 10, avgWealth: 2_542_000, avgIncome: 155_000 },
  { decile: 10, label: "D10 (90-100%)",  wealthShare: 43.2,populationShare: 10, avgWealth: 5_357_000, avgIncome: 280_000 },
];

// ═══════════════════════════════════════════════════════════════
// PROFILS CITOYENS
// ═══════════════════════════════════════════════════════════════

export const CITIZEN_PROFILES: CitizenProfile[] = [
  {
    id: "minimum-wage",
    label: "Travailleur·euse au salaire minimum",
    category: "Revenus modestes",
    income: 33_500,
    netWorth: 15_000,
    dependents: 0,
    age: 30,
    primaryResidence: 0,
    rrspTfsa: 2_000,
    offshorePct: 0,
    description: "35h/semaine au salaire minimum québécois (16,10 $/h), locataire, sans épargne significative.",
  },
  {
    id: "single-parent",
    label: "Parent monoparental (1 enfant)",
    category: "Revenus modestes",
    income: 42_000,
    netWorth: 45_000,
    dependents: 1,
    age: 35,
    primaryResidence: 0,
    rrspTfsa: 8_000,
    offshorePct: 0,
    description: "Revenu médian, locataire, allocations familiales, un enfant de 8 ans.",
  },
  {
    id: "student",
    label: "Étudiant·e",
    category: "Revenus modestes",
    income: 18_000,
    netWorth: 5_000,
    dependents: 0,
    age: 22,
    primaryResidence: 0,
    rrspTfsa: 500,
    offshorePct: 0,
    description: "Temps partiel + prêts et bourses, colocation, études à l'université.",
  },
  {
    id: "couple-kids",
    label: "Couple avec 2 enfants",
    category: "Classe moyenne",
    income: 95_000,
    netWorth: 350_000,
    dependents: 2,
    age: 42,
    primaryResidence: 280_000,
    rrspTfsa: 60_000,
    offshorePct: 0,
    description: "Deux revenus (55k + 40k), propriétaires d'un condo en banlieue, REER modeste.",
  },
  {
    id: "professional",
    label: "Professionnel·le (100 k$+)",
    category: "Classe moyenne supérieure",
    income: 120_000,
    netWorth: 600_000,
    dependents: 1,
    age: 45,
    primaryResidence: 450_000,
    rrspTfsa: 120_000,
    offshorePct: 2,
    description: "Cadre ou profession libérale, propriétaire, REER/CELI bien garnis, quelques placements à l'étranger.",
  },
  {
    id: "retired",
    label: "Couple retraité",
    category: "Retraités",
    income: 55_000,
    netWorth: 750_000,
    dependents: 0,
    age: 70,
    primaryResidence: 400_000,
    rrspTfsa: 300_000,
    offshorePct: 0,
    description: "Pensions publiques + privées, maison payée, épargne-retraite modeste.",
  },
  {
    id: "high-earner",
    label: "Haut revenu (250 k$+)",
    category: "Revenus élevés",
    income: 280_000,
    netWorth: 3_500_000,
    dependents: 2,
    age: 50,
    primaryResidence: 1_200_000,
    rrspTfsa: 500_000,
    offshorePct: 8,
    description: "Médecin/avocat·e/entrepreneur·e, maison unifamiliale, portefeuille de placements diversifié, fiducie familiale.",
  },
  {
    id: "ultra-rich",
    label: "Ultra-riche (top 1%)",
    category: "Patrimoine élevé",
    income: 800_000,
    netWorth: 17_000_000,
    dependents: 1,
    age: 60,
    primaryResidence: 3_500_000,
    rrspTfsa: 800_000,
    offshorePct: 25,
    description: "Grand·e patron·ne/héritier·ère, résidence de luxe, fiducies multiples, art & objets de collection, comptes offshore.",
  },
  {
    id: "custom",
    label: "Personnalisé",
    category: "Custom",
    income: 65_800,
    netWorth: 471_200,
    dependents: 0,
    age: 40,
    primaryResidence: 200_000,
    rrspTfsa: 50_000,
    offshorePct: 0,
    description: "Modifiez les paramètres ci-dessous pour créer votre propre profil.",
  },
];

// ═══════════════════════════════════════════════════════════════
// DÉFAUTS
// ═══════════════════════════════════════════════════════════════

export const DEFAULT_WEALTH_TAX_BRACKETS: WealthTaxBracket[] = [
  { threshold: 1_000_000,  rate: 0 },
  { threshold: 5_000_000,  rate: 0.5 },
  { threshold: 10_000_000, rate: 1.0 },
  { threshold: 50_000_000, rate: 2.0 },
  { threshold: Infinity,   rate: 3.0 },
];

export const DEFAULT_INCOME_TAX_BRACKETS: IncomeTaxBracket[] = [
  { threshold: 54_345,   federalRate: 14,  quebecRate: 14 },
  { threshold: 58_523,   federalRate: 14,  quebecRate: 19 },
  { threshold: 108_680,  federalRate: 20.5, quebecRate: 19 },
  { threshold: 117_045,  federalRate: 20.5, quebecRate: 24 },
  { threshold: 132_245,  federalRate: 26,  quebecRate: 24 },
  { threshold: 181_440,  federalRate: 26,  quebecRate: 25.75 },
  { threshold: 258_482,  federalRate: 29,  quebecRate: 25.75 },
  { threshold: Infinity, federalRate: 33,  quebecRate: 25.75 },
];

export const DEFAULT_PARAMS: SimParams = {
  incomeTaxBrackets: DEFAULT_INCOME_TAX_BRACKETS.map((b) => ({ ...b })),
  wealthTaxBrackets: DEFAULT_WEALTH_TAX_BRACKETS.map((b) => ({ ...b })),
  corporateTaxRate: 26.5,
  capitalGainsInclusionRate: 66.67,
  salesTaxRate: 14.975,
  ubiAmount: 0,
  ubiAge: 18,
  socialSpendingPct: 55,
  healthcarePct: 40,
  educationPct: 20,
  housingPct: 5,
  greenTransitionPct: 2,
  resourceRoyaltyRate: 5,
  minimumWage: 16.10,
  dynamicModel: true,
  growthMultiplier: 0.15,
  lafferElasticity: 0.3,
  capitalFlightElasticity: 0.25,
  capitalControls: false,
  nationalizeHydroQuebec: false,
  hydroQuebecDividendPct: 100,
  nationalizeBigFiveBanks: false,
  bankNationalizationShare: 100,
  closeTrustLoophole: false,
  closeOffshoreLoophole: false,
  closeArtCollectiblesLoophole: false,
  primaryResidenceTaxExemption: true,
  inheritanceTaxRate: 0,
  exitTaxRate: 0,
  beneficialOwnershipRegistry: false,
  rentControl: false,
  rentControlCapPct: 2,
  vacancyDecontrol: true,
  rentRegistry: false,
  expropriateAirbnbConversion: false,
  citizenProfileId: "couple-kids",
  communismSpectrum: 0,
  nationalizationServices: {},
};

// ═══════════════════════════════════════════════════════════════
// MOTEUR
// ═══════════════════════════════════════════════════════════════

function clamp(v: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, v)); }
function round(n: number, d = 2) { return Math.round(n * 10 ** d) / 10 ** d; }

/** Taux d'imposition sur le revenu pour un individu (combiné fédéral+Québec) */
function computeIncomeTax(income: number, brackets: IncomeTaxBracket[]): number {
  let tax = 0;
  let remaining = income;
  let prevThreshold = 0;
  for (const b of brackets) {
    const slice = Math.max(0, Math.min(remaining, b.threshold - prevThreshold));
    tax += slice * ((b.federalRate + b.quebecRate) / 100);
    remaining -= slice;
    prevThreshold = b.threshold;
    if (remaining <= 0) break;
  }
  return tax;
}

/** Taux effectif moyen d'imposition sur le revenu pour un décile */
function computeAvgEffectiveRate(avgIncome: number, brackets: IncomeTaxBracket[]): number {
  return computeIncomeTax(avgIncome, brackets) / avgIncome;
}

/** Impôt sur la fortune (barème progressif par tranches) */
function computeWealthTax(netWorth: number, brackets: WealthTaxBracket[], primaryResExempt: boolean, primaryResValue: number, capitalControls: boolean, capitalFlightElasticity: number): number {
  let taxable = netWorth;
  // Exemption résidence principale
  if (primaryResExempt) taxable = Math.max(0, taxable - primaryResValue);
  // Fuite des capitaux réduite si contrôle des capitaux activé
  const effectiveFlight = capitalControls ? capitalFlightElasticity * 0.15 : capitalFlightElasticity;
  const evadedFraction = (netWorth > 2_000_000) ? effectiveFlight * 0.2 : 0;
  taxable *= (1 - evadedFraction);
  // Barème progressif
  let tax = 0;
  let prevThreshold = 0;
  let remaining = taxable;
  for (const b of brackets) {
    const band = b.threshold === Infinity ? remaining : Math.min(remaining, b.threshold - prevThreshold);
    if (band <= 0) break;
    tax += band * (b.rate / 100);
    remaining -= band;
    prevThreshold = b.threshold;
  }
  return tax;
}

/** Coût total de l'UBI */
function computeUBICost(ubiAmount: number): number {
  if (ubiAmount <= 0) return 0;
  return (ubiAmount * 12 * QUEBEC_POPULATION * 0.78) / 1e9;
}

/** Revenus de nationalisation (legacy Hydro/Banques + module services étendu) */
function computeNationalizationRevenue(p: SimParams): number {
  let rev = 0;
  // Hydro-Québec (contribue ~4.4G$ au gouv, dividende ~2.2G$)
  if (p.nationalizeHydroQuebec) {
    rev += 4.4 * (p.hydroQuebecDividendPct / 100);
  }
  // Banques Big 5 - capitalisation boursière ~1 200 G$, saisie à bankNationalizationShare%
  if (p.nationalizeBigFiveBanks) {
    const annualProfitShare = 1200 * 0.045 * (p.bankNationalizationShare / 100); // ~4.5% rendement annuel
    rev += annualProfitShare;
  }
  // Nationalisations étendues (13 services publics) via le nouveau module
  if (p.nationalizationServices && Object.keys(p.nationalizationServices).length > 0) {
    const map = p.nationalizationServices;
    const natParams = {
      nationalizeRailways: (map.railways ?? 0) > 0, railwaysShare: map.railways ?? 100,
      nationalizeTransit: (map.transit ?? 0) > 0, transitShare: map.transit ?? 100,
      nationalizeHospitals: (map.hospitals ?? 0) > 0, hospitalShare: map.hospitals ?? 100,
      nationalizeHousing: (map["housing-construction"] ?? 0) > 0, housingConstructionShare: map["housing-construction"] ?? 100,
      socialHousingExpansion: (map["social-housing"] ?? 0) > 8, socialHousingTarget: map["social-housing"] ?? 8,
      nationalizeImmigrationServices: (map.immigration ?? 0) > 0, immigrationIntegrationShare: map.immigration ?? 100,
      nationalizeWater: (map.water ?? 0) > 0, waterShare: map.water ?? 100,
      nationalizeEnergy: (map.energy ?? 0) > 0, energyShare: map.energy ?? 100,
      nationalizeFarming: (map.farming ?? 0) > 0, farmingShare: map.farming ?? 50,
      nationalizeFoodDistribution: (map["food-distribution"] ?? 0) > 0, foodDistributionShare: map["food-distribution"] ?? 60,
      nationalizePharma: (map.pharma ?? 0) > 0, pharmaShare: map.pharma ?? 100,
      nationalizeDigital: (map["digital-infra"] ?? 0) > 0, digitalInfraShare: map["digital-infra"] ?? 80,
      nationalizeAi: (map["ai-public"] ?? 0) > 0, aiPublicShare: map["ai-public"] ?? 60,
    };
    rev += computeExtendedNatRevenue(natParams).total;
  }
  return rev;
}

/** Revenus du bouclage des loopholes */
function computeLoopholeRevenue(p: SimParams, totalWealthB: number): number {
  let rev = 0;
  const topDecileWealth = totalWealthB * 0.432 * 1e9;
  if (p.closeTrustLoophole) rev += topDecileWealth * 0.008;    // ~0.8% de la richesse D10 cachée
  if (p.closeOffshoreLoophole) rev += topDecileWealth * 0.006; // ~0.6% en offshore non déclaré
  if (p.closeArtCollectiblesLoophole) rev += topDecileWealth * 0.002; // ~0.2%
  if (!p.primaryResidenceTaxExemption) rev += topDecileWealth * 0.003; // résidences de luxe
  if (p.inheritanceTaxRate > 0) rev += (CANADA_HOUSEHOLD_NET_WORTH * 1e9 * 0.02) * (p.inheritanceTaxRate / 100); // ~2% richesse transmise/an
  if (p.exitTaxRate > 0) rev += (CANADA_HOUSEHOLD_NET_WORTH * 1e9 * 0.001) * (p.exitTaxRate / 100);
  if (p.beneficialOwnershipRegistry) rev += topDecileWealth * 0.003; // conformité forcée
  return rev / 1e9; // G$
}

/** Effet Laffer : réduction de l'assiette fiscale quand les taux deviennent élevés */
function lafferAdjustment(topMarginalRate: number, elasticity: number): number {
  // Réduction de la base taxable quand taux combiné > 55%
  if (topMarginalRate <= 55) return 1;
  const excess = (topMarginalRate - 55) / 100;
  return Math.max(0.5, 1 - excess * elasticity * 2);
}

/** Croissance du PIB (modèle dynamique simple) */
function estimateGDPGrowth(p: SimParams): number {
  // Base : ~1.5% croissance tendancielle Canada
  let growth = 1.5;
  // Dépenses sociales stimulent la demande
  growth += (p.socialSpendingPct - 55) * 0.02;
  // Redevances élevées = frein sur l'extraction
  growth -= (p.resourceRoyaltyRate - 5) * 0.005;
  // UBI stimule la consommation
  growth += (p.ubiAmount / 2000) * 0.5;
  return clamp(growth, -2, 5);
}

/** Résultat pour un profil citoyen individuel */
function computeCitizenResult(profile: CitizenProfile, p: SimParams): CitizenResult {
  // Impôt sur le revenu
  const incomeTax = computeIncomeTax(profile.income, p.incomeTaxBrackets);
  // Impôt sur la fortune
  const wealthTax = computeWealthTax(profile.netWorth, p.wealthTaxBrackets, p.primaryResidenceTaxExemption, profile.primaryResidence, p.capitalControls, p.capitalFlightElasticity);
  // UBI reçu
  const ubiReceived = profile.age >= p.ubiAge ? p.ubiAmount * 12 : 0;
  // Revenu disponible net
  const netDisposable = profile.income - incomeTax - wealthTax + ubiReceived;
  // Taux effectif
  const effectiveTaxRate = (incomeTax + wealthTax) / profile.income;
  // Loophole savings (ce qu'il/elle économise grâce aux loopholes existants)
  let loopholeSavings = 0;
  if (!p.closeTrustLoophole && profile.netWorth > 1_000_000) loopholeSavings += profile.netWorth * 0.003;
  if (!p.closeOffshoreLoophole && profile.offshorePct > 10) loopholeSavings += profile.netWorth * 0.005 * (profile.offshorePct / 100);
  if (!p.closeArtCollectiblesLoophole && profile.netWorth > 5_000_000) loopholeSavings += profile.netWorth * 0.001;
  // Droits de succession
  const inheritanceTaxLiability = profile.netWorth * (p.inheritanceTaxRate / 100);
  // Exit tax
  const exitTaxLiability = profile.netWorth * (p.exitTaxRate / 100);
  return {
    profile,
    incomeTax: round(incomeTax),
    wealthTax: round(wealthTax),
    ubiReceived: round(ubiReceived),
    netDisposable: round(netDisposable),
    effectiveTaxRate: round(effectiveTaxRate * 100, 1),
    loopholeSavings: round(loopholeSavings),
    inheritanceTaxLiability: round(inheritanceTaxLiability),
    exitTaxLiability: round(exitTaxLiability),
  };
}

/** Revenus/bénéfices du contrôle des loyers */
function computeRentControlEffect(p: SimParams): { revenue: number; savingsPerHousehold: number; socialHousingUnits: number } {
  if (!p.rentControl) return { revenue: 0, savingsPerHousehold: 0, socialHousingUnits: 0 };
  // Économies des locataires (~40% ménages QC = 1.52M, loyer moyen 1200$/mois)
  const tenantHouseholds = 1_520_000;
  const avgRent = 14_400; // $/an
  const inflationRate = 0.03;
  const cappedInflation = (p.rentControlCapPct / 100);
  const savingsPerTenant = avgRent * (inflationRate - cappedInflation);
  const totalSavings = tenantHouseholds * savingsPerTenant;
  // Réduction pression sur le logement social
  const socialHousingUnits = p.expropriateAirbnbConversion ? 25000 : 0;
  // Économies nettes pour l'État (moins de dépenses en allocation-logement d'urgence)
  const socialHousingBudgetSaved = socialHousingUnits * 6000 / 1e9;
  return {
    revenue: (-totalSavings / 1e9) + socialHousingBudgetSaved,
    savingsPerHousehold: round(savingsPerTenant),
    socialHousingUnits,
  };
}

function computeGini(shares: number[]): number {
  const n = shares.length;
  let sum = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) sum += Math.abs(shares[i] - shares[j]);
  return sum / (2 * n * 100);
}

/** SIMULATION PRINCIPALE */
export function simulate(p: SimParams): SimOutput {
  const base = ACTUAL_WEALTH_DISTRIBUTION.map((d) => ({ ...d })) as Omit<DecileData, "taxBurdenPct">[];
  const totalWealthB = CANADA_HOUSEHOLD_NET_WORTH;

  // --- Réduction Laffer ---
  const maxBracket = p.incomeTaxBrackets[p.incomeTaxBrackets.length - 1];
  const topMarginal = maxBracket.federalRate + maxBracket.quebecRate;
  const lafferFactor = p.dynamicModel ? lafferAdjustment(topMarginal, p.lafferElasticity) : 1;

  // --- Revenus de nationalisation ---
  const nationalizationRevenue = computeNationalizationRevenue(p);

  // --- Revenus loopholes ---
  const loopholeRevenue = computeLoopholeRevenue(p, totalWealthB);

  // --- Contrôle des loyers ---
  const rentControlEffect = computeRentControlEffect(p);
  const rentControlRevenue = rentControlEffect.revenue;

  // --- Impôt sur la fortune (top déciles) ---
  let totalWealthTax = 0;
  for (let i = 7; i <= 9; i++) {
    const primaryRes = i >= 9 ? base[i].avgWealth * 0.3 : base[i].avgWealth * 0.4;
    const wt = computeWealthTax(base[i].avgWealth, p.wealthTaxBrackets, p.primaryResidenceTaxExemption, primaryRes, p.capitalControls, p.capitalFlightElasticity);
    totalWealthTax += wt * (CANADA_HOUSEHOLDS / 10);
  }
  const wealthTaxRevenue = totalWealthTax / 1e9;
  // Redistribution : réduction richesse D10
  if (p.wealthTaxBrackets.some((b) => b.rate > 0)) {
    const d10 = base[9];
    const reduction = wealthTaxRevenue / totalWealthB * 0.5;
    const newShare = Math.max(0, d10.wealthShare - reduction);
    const redist = d10.wealthShare - newShare;
    d10.wealthShare = newShare;
    for (let i = 0; i < 7; i++) base[i].wealthShare += redist / 7;
  }

  // --- Fuite des capitaux ---
  const capitalFlightLoss = p.dynamicModel ? wealthTaxRevenue * p.capitalFlightElasticity * 0.5 : 0;

  // --- UBI ---
  const ubiCost = computeUBICost(p.ubiAmount);
  if (p.ubiAmount > 0) {
    const ubiAnnual = p.ubiAmount * 12;
    for (let i = 0; i < 4; i++) base[i].avgIncome += ubiAnnual;
    for (let i = 4; i < 7; i++) base[i].avgIncome += ubiAnnual * 0.7;
  }

  // --- Salaire minimum ---
  const minWageEffect = (p.minimumWage - 16.10) * 35 * 52;
  for (let i = 0; i < 3; i++) base[i].avgIncome = Math.max(base[i].avgIncome, base[i].avgIncome + minWageEffect * 0.5);

  // --- Taux effectifs par décile ---
  const effectiveRates = base.map((d) => computeAvgEffectiveRate(d.avgIncome, p.incomeTaxBrackets));
  // Ajout de l'impôt sur la fortune pour D8-D10
  for (let i = 7; i <= 9; i++) {
    const primaryRes = base[i].avgWealth * 0.35;
    const wt = computeWealthTax(base[i].avgWealth, p.wealthTaxBrackets, p.primaryResidenceTaxExemption, primaryRes, p.capitalControls, p.capitalFlightElasticity);
    effectiveRates[i] += wt / base[i].avgIncome;
  }
  const deciles: DecileData[] = base.map((d, i) => ({
    ...d,
    taxBurdenPct: round(effectiveRates[i] * 100, 1),
  }));

  // --- Recettes fiscales ---
  const incomeTaxRevenue = deciles.reduce((s, d, i) => s + d.avgIncome * (CANADA_HOUSEHOLDS / 10) * effectiveRates[i], 0) / 1e9;
  const taxRevenue = incomeTaxRevenue * lafferFactor + wealthTaxRevenue + nationalizationRevenue + loopholeRevenue + rentControlRevenue;
  const federalRatio = 0.58;
  const federalRevenue = taxRevenue * federalRatio;
  const quebecRevenue = taxRevenue * (1 - federalRatio) + nationalizationRevenue;

  // --- Dépenses sociales ---
  const socialSpending = QUEBEC_BUDGET * (p.socialSpendingPct / 100);

  // --- Gini ---
  const giniBefore = round(computeGini(ACTUAL_WEALTH_DISTRIBUTION.map((d) => d.wealthShare)), 3);
  const giniAfter = round(computeGini(deciles.map((d) => d.wealthShare)), 3);

  // --- Budget ---
  const budgetBalance = taxRevenue - socialSpending - ubiCost - GOV_DEFICIT_Q1;

  // --- Top 1% ---
  const wtEff = p.wealthTaxBrackets.some((b) => b.rate > 0) ? 1 - p.wealthTaxBrackets.reduce((a, b) => a + b.rate / 100, 0) * 0.5 : 1;
  const top1PctWealth = TOP1_PCT_WEALTH_SHARE * wtEff;

  // --- Pauvreté ---
  const povertyLine = 26_000;
  const povertyPop = CANADA_POPULATION * 0.07 + CANADA_POPULATION * 0.04 * (deciles[1].avgIncome < povertyLine ? 1 : 0.5);
  const povertyRate = round((povertyPop / CANADA_POPULATION) * 100, 1);

  // --- Pouvoir d'achat médian ---
  const medianPurchasingPower = round((deciles[4].avgIncome + deciles[5].avgIncome) / 2);

  // --- Croissance PIB ---
  const gdpGrowthEstimate = p.dynamicModel ? round(estimateGDPGrowth(p), 1) : 1.5;

  // --- Citoyen ---
  const profile = CITIZEN_PROFILES.find((pr) => pr.id === p.citizenProfileId) ?? CITIZEN_PROFILES[4];
  const citizenResult = computeCitizenResult(profile, p);

  return {
    deciles,
    giniBefore,
    giniAfter,
    totalWealth: totalWealthB,
    totalTaxRevenue: round(taxRevenue),
    federalRevenue: round(federalRevenue),
    quebecRevenue: round(quebecRevenue),
    socialSpending: round(socialSpending),
    ubiCost: round(ubiCost),
    budgetBalance: round(budgetBalance),
    top1PctWealth: round(top1PctWealth),
    povertyRate,
    medianPurchasingPower,
    gdpGrowthEstimate,
    capitalFlightLoss: round(capitalFlightLoss),
    nationalizationRevenue: round(nationalizationRevenue),
    loopholeRevenue: round(loopholeRevenue),
    rentControlSavings: round(rentControlEffect.savingsPerHousehold),
    socialHousingUnits: rentControlEffect.socialHousingUnits,
    citizenResult,
  };
}

// ═══════════════════════════════════════════════════════════════
// SPECTRE COMMUNISME - Meta-contrôleur 0-100
// ═══════════════════════════════════════════════════════════════

/**
 * Six dimensions du spectre économique, chacune pilotée par le slider
 * communismSpectrum (0-100). Chaque dimension peut aussi être ajustée
 * individuellement après avoir choisi une position sur le spectre.
 */
export const SPECTRUM_DIMENSIONS = [
  { id: "fiscalProgressivity",   label: "Progressivité fiscale",         icon: "📊" },
  { id: "collectiveOwnership",   label: "Propriété collective",          icon: "🏭" },
  { id: "socialProtection",      label: "Protection sociale",            icon: "🛡️" },
  { id: "capitalControls",       label: "Contrôle des capitaux",         icon: "🚧" },
  { id: "loopholeClosure",       label: "Fermeture des échappatoires",   icon: "🔒" },
  { id: "ecologicalPlanning",    label: "Planification écologique",      icon: "🌿" },
] as const;

export type SpectrumDimensionId = typeof SPECTRUM_DIMENSIONS[number]["id"];

/**
 * Calcule la valeur d'une dimension individuelle du spectre.
 * Chaque dimension a ses propres courbes (linéaire, accélérée, seuil).
 */
export function getDimensionValue(dimension: SpectrumDimensionId, t: number): number {
  // t est normalisé 0-1, résultat normalisé 0-1
  const ease = (x: number) => x * x * (3 - 2 * x); // smoothstep
  const late = (x: number) => x < 0.5 ? 0 : (x - 0.5) * 2; // démarre après 50%
  const early = (x: number) => x < 0.3 ? x / 0.3 : 1; // atteint 100% à 30%

  switch (dimension) {
    case "fiscalProgressivity":
      return ease(t);
    case "collectiveOwnership":
      return late(t); // les nationalisations démarrent plus tard sur le spectre
    case "socialProtection":
      return early(t); // la protection sociale monte vite
    case "capitalControls":
      return t < 0.3 ? 0 : ease((t - 0.3) / 0.7);
    case "loopholeClosure":
      return ease(t);
    case "ecologicalPlanning":
      return t < 0.2 ? t / 0.2 * 0.5 : 0.5 + (t - 0.2) / 0.8 * 0.5;
    default:
      return t;
  }
}

/** Lissage quadratique pour transitions */
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

/**
 * Applique le spectre communisme pour dériver les paramètres du simulateur.
 *
 * @param spectrum - Position sur le spectre (0 = ultra-capitaliste, 100 = communisme intégral)
 * @returns Partial<SimParams> - les paramètres dérivés du spectre
 */
export function applySpectrum(spectrum: number): Partial<SimParams> {
  const t = clamp(spectrum, 0, 100) / 100;
  const fp = getDimensionValue("fiscalProgressivity", t);
  const co = getDimensionValue("collectiveOwnership", t);
  const sp = getDimensionValue("socialProtection", t);
  const cc = getDimensionValue("capitalControls", t);
  const lc = getDimensionValue("loopholeClosure", t);
  const ep = getDimensionValue("ecologicalPlanning", t);

  // ── Progressivité fiscale ──
  const maxFed = lerp(12, 55, fp);
  const maxQc = lerp(8, 40, fp);
  const incomeTaxBrackets: IncomeTaxBracket[] = [
    { threshold: lerp(60_000, 50_000, fp),  federalRate: lerp(10, 18, fp),  quebecRate: lerp(8, 16, fp) },
    { threshold: lerp(120_000, 100_000, fp), federalRate: lerp(14, 28, fp),  quebecRate: lerp(10, 24, fp) },
    { threshold: lerp(200_000, 170_000, fp), federalRate: lerp(18, 38, fp),  quebecRate: lerp(12, 30, fp) },
    { threshold: lerp(300_000, 250_000, fp), federalRate: lerp(22, 46, fp),  quebecRate: lerp(14, 35, fp) },
    { threshold: Infinity,                   federalRate: lerp(12, maxFed, fp), quebecRate: lerp(8, maxQc, fp) },
  ];

  // ── Impôt sur la fortune ──
  const wtTopRate = lerp(0, 5.0, fp);
  const wealthTaxBrackets: WealthTaxBracket[] = wtTopRate < 0.1
    ? [{ threshold: Infinity, rate: 0 }]
    : [
        { threshold: 1_000_000, rate: 0 },
        { threshold: 5_000_000, rate: lerp(0, 0.5, fp) },
        { threshold: 10_000_000, rate: lerp(0, 1.5, fp) },
        { threshold: 50_000_000, rate: lerp(0, 3.0, fp) },
        { threshold: Infinity, rate: Math.round(wtTopRate * 10) / 10 },
      ];

  // ── Impôt corporatif ──
  const corporateTaxRate = Math.round(lerp(15, 45, fp));

  // ── Gains en capital ──
  const capitalGainsInclusionRate = Math.round(lerp(25, 100, fp));

  // ── TVQ/TPS ──
  const salesTaxRate = Math.round(lerp(10, 18, fp) * 10) / 10;

  // ── UBI ──
  const ubiAmount = Math.round(lerp(0, 2500, sp) / 50) * 50;

  // ── Salaire minimum ──
  const minimumWage = Math.round(lerp(10, 26, sp) * 100) / 100;

  // ── Dépenses sociales ──
  const socialSpendingPct = Math.round(lerp(25, 80, sp));
  const healthcarePct = Math.round(lerp(15, 40, sp));
  const educationPct = Math.round(lerp(5, 25, sp));
  const housingPct = Math.round(lerp(0, 30, sp));
  const greenTransitionPct = Math.round(lerp(0, 25, ep));

  // ── Redevances ressources ──
  const resourceRoyaltyRate = Math.round(lerp(0, 75, ep + co * 0.3));

  // ── Propriété collective - nationalisations ──
  const nationalizeHydroQuebec = co > 0.4;
  const hydroQuebecDividendPct = nationalizeHydroQuebec ? Math.round(lerp(50, 100, (co - 0.4) / 0.6)) : 0;
  const nationalizeBigFiveBanks = co > 0.55;
  const bankNationalizationShare = nationalizeBigFiveBanks ? Math.round(lerp(10, 100, (co - 0.55) / 0.45)) : 0;

  // ── Contrôle des capitaux ──
  const capitalControls = cc > 0.5;

  // ── Fermeture des échappatoires ──
  const closeTrustLoophole = lc > 0.3;
  const closeOffshoreLoophole = lc > 0.25;
  const closeArtCollectiblesLoophole = lc > 0.5;
  const beneficialOwnershipRegistry = lc > 0.35;
  const inheritanceTaxRate = Math.round(lerp(0, 35, lc));
  const exitTaxRate = Math.round(lerp(0, 30, lc));
  const primaryResidenceTaxExemption = lc < 0.8; // exemption retirée aux niveaux très élevés

  // ── Contrôle des loyers ──
  const rentControl = sp > 0.35;
  const rentControlCapPct = Math.round(lerp(5, 1, sp) * 10) / 10;
  const vacancyDecontrol = sp < 0.6;
  const rentRegistry = sp > 0.4;
  const expropriateAirbnbConversion = sp > 0.65;

  return {
    incomeTaxBrackets,
    wealthTaxBrackets,
    corporateTaxRate,
    capitalGainsInclusionRate,
    salesTaxRate,
    ubiAmount,
    minimumWage,
    socialSpendingPct,
    healthcarePct,
    educationPct,
    housingPct,
    greenTransitionPct,
    resourceRoyaltyRate,
    capitalControls,
    nationalizeHydroQuebec,
    hydroQuebecDividendPct,
    nationalizeBigFiveBanks,
    bankNationalizationShare,
    closeTrustLoophole,
    closeOffshoreLoophole,
    closeArtCollectiblesLoophole,
    primaryResidenceTaxExemption,
    inheritanceTaxRate,
    exitTaxRate,
    beneficialOwnershipRegistry,
    rentControl,
    rentControlCapPct,
    vacancyDecontrol,
    rentRegistry,
    expropriateAirbnbConversion,
  };
}

// ═══════════════════════════════════════════════════════════════
// SCÉNARIOS PRÉDÉFINIS - Bookmarks sur le spectre
// ═══════════════════════════════════════════════════════════════

export type ScenarioName = "actuel" | "socialDemocrate" | "communiste" | "ultraCapitaliste" | "norvege" | "nationalisationsFortes";

export interface Scenario {
  name: ScenarioName;
  label: string;
  description: string;
  spectrumValue: number;  // position sur le spectre 0-100
  params: Partial<SimParams>;
}

export const SCENARIOS: Scenario[] = [
  {
    name: "ultraCapitaliste",
    label: "Ultra-capitaliste",
    description: "Flat tax, aucun impôt fortune, corporatif 15%, dépenses sociales minimales, zéro contrôle.",
    spectrumValue: 0,
    params: applySpectrum(0),
  },
  {
    name: "actuel",
    label: "Actuel (Canada/Québec 2026)",
    description: "Paramètres fiscaux réels. Taux marginal combiné max 58,75%. Aucun impôt sur la fortune.",
    spectrumValue: 20,
    params: { ...DEFAULT_PARAMS },
  },
  {
    name: "socialDemocrate",
    label: "Social-démocrate",
    description: "Modèle nordique : impôt fortune modéré, UBI 500$/mois, corporatif 30%, contrôle capitaux partiel.",
    spectrumValue: 60,
    params: applySpectrum(60),
  },
  {
    name: "norvege",
    label: "Norvège (pétrolier)",
    description: "Fonds souverain + impôt fortune 1-1,1% + redevances 78% + dividende citoyen implicite.",
    spectrumValue: 55,
    params: applySpectrum(55),
  },
  {
    name: "nationalisationsFortes",
    label: "Nationalisations fortes",
    description: "Nationalise Hydro-Québec + 50% banques + ferme tous les loopholes. Sans UBI.",
    spectrumValue: 75,
    params: applySpectrum(75),
  },
  {
    name: "communiste",
    label: "Socialiste intégral",
    description: "Fortune tax 5%, UBI 2500$/mois, salaire min 26$/h, nationalisations totales, tous les loopholes fermés.",
    spectrumValue: 100,
    params: applySpectrum(100),
  },
];
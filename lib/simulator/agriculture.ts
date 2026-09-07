/**
 * Module agriculture & souveraineté alimentaire — Simulateur v4
 *
 * Problèmes :
 *   - Concentration corporative extrême (3 chaînes = 63% marché épicerie)
 *   - Spéculation foncière sur les terres agricoles
 *   - Dépendance aux importations (50%+ des aliments importés)
 *   - Modèle agro-industriel : pesticides, érosion des sols, perte biodiversité
 *   - Endettement des agriculteurs familiaux
 *
 * Solutions :
 *   - Coopératives agricoles & fiducies foncières (land trusts)
 *   - Agroécologie & permaculture
 *   - Circuits courts & marchés publics
 *   - Souveraineté semencière
 *   - Planification agricole démocratique (conseils de politique alimentaire)
 *
 * Sources :
 *   - CAMP — Monopoly in Canadian Food System (2024)
 *   - La Via Campesina — Food Sovereignty Declaration
 *   - FAO — Agroecology Case Studies
 *   - MAPAQ — Portrait de l'agriculture québécoise
 *   - The Narwhal — Investor Ownership of Prairie Farmland
 *   - Équiterre — Souveraineté alimentaire
 *   - MST Brésil — Modèle de réforme agraire populaire
 */

// ═══════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════

export interface AgricultureParams {
  // --- Souveraineté alimentaire ---
  foodSelfSufficiencyTarget: number;      // % autosuffisance alimentaire cible (actuel ~50%)
  farmlandPublicAcquisition: boolean;     // fiducies foncières agricoles publiques
  farmlandPublicShare: number;            // % terres en propriété publique/coopérative (cible)

  // --- Agroécologie ---
  agroecologyTransition: boolean;         // subventions transition agroécologique
  agroecologySubsidy: number;             // G$/an subventions agroécologie
  pesticideReductionTarget: number;       // % réduction pesticides (cible)
  organicFarmingTarget: number;           // % agriculture biologique (actuel ~4-5%)

  // --- Circuits courts ---
  localFoodInfrastructure: boolean;       // investir dans circuits courts (marchés, hubs, abattoirs)
  farmToSchoolProgram: boolean;           // programme de la ferme à l'école (cantines locales)
  publicFoodProcurement: boolean;         // approvisionnement public local (hôpitaux, écoles, prisons)
  foodHubInvestment: number;              // M$ investissement hubs alimentaires régionaux

  // --- Coopératives & foncier ---
  cooperativeConversionSupport: boolean;  // soutien technique/financier aux coopératives agricoles
  beginningFarmerProgram: boolean;        // programme d'accès à la terre pour jeunes agriculteurs
  landSpeculationTax: boolean;            // taxe sur la spéculation foncière agricole

  // --- Souveraineté semencière ---
  seedSovereignty: boolean;               // banque de semences publique + interdiction brevets
  gmoRestrictions: boolean;               // restrictions OGM + étiquetage obligatoire

  // --- Aide aux agriculteurs ---
  farmerDebtReliefB: number;              // G$ annulation dette agricole (dette moyenne ~1,5M$/ferme)
  supplyManagementReform: boolean;        // réforme gestion de l'offre (démocratiser les quotas)
}

export interface FoodSystemStat {
  label: string;
  value: string;
  source: string;
  icon: string;
}

export interface AgricultureOutput {
  // --- Souveraineté ---
  foodSelfSufficiencyGain: number;         // % augmentation autosuffisance
  importDisplacement: number;              // G$ importations remplacées par production locale
  foodPriceReduction: number;             // % réduction prix alimentaires (circuits courts)

  // --- Agroécologie ---
  co2Reduction: number;                    // MtCO2/an réduites (agriculture = 10% émissions Canada)
  pesticideReduction: number;              // tonnes pesticides éliminés
  biodiversityScore: number;              // 0-100
  soilHealthGain: number;                 // % amélioration santé des sols

  // --- Économie agricole ---
  farmRevenueIncrease: number;             // G$ revenus supplémentaires pour agriculteurs
  ruralJobsCreated: number;                // milliers emplois ruraux créés
  farmerDebtReduction: number;            // G$ dette agricole éliminée
  newFarmersSupported: number;            // milliers nouveaux agriculteurs installés

  // --- Santé publique ---
  nutritionImprovementScore: number;       // 0-100
  foodDesertsEliminated: number;           // nombre déserts alimentaires éliminés
  healthcareSavingsFood: number;           // G$ économies santé (meilleure nutrition)

  // --- Coopératives ---
  cooperativeFarmShare: number;            // % terres en coopératives/fiducies
}

// ═══════════════════════════════════════════════════════════════
// STATISTIQUES — Système alimentaire canadien
// ═══════════════════════════════════════════════════════════════

export const FOOD_SYSTEM_STATS: FoodSystemStat[] = [
  {
    label: "Concentration épicerie (top 3)",
    value: "63%",
    source: "CAMP 2024 — Loblaws, Sobeys, Metro contrôlent 63% du marché",
    icon: "🛒",
  },
  {
    label: "Autosuffisance alimentaire Canada",
    value: "~50%",
    source: "MAPAQ 2024 — le Canada importe la moitié de sa nourriture",
    icon: "📦",
  },
  {
    label: "Terres agricoles perdues / an",
    value: "~32 000 ha",
    source: "StatCan 2023 — conversion en développement urbain/industriel",
    icon: "🏗️",
  },
  {
    label: "Agriculture biologique QC",
    value: "4,2%",
    source: "MAPAQ 2024 — objectif 15% d'ici 2030, loin d'être atteint",
    icon: "🌱",
  },
  {
    label: "Dette agricole moyenne (Canada)",
    value: "1,5 M$ / ferme",
    source: "StatCan 2024 — +85% depuis 2000, intérêts = 1er poste de dépense",
    icon: "📉",
  },
  {
    label: "Pesticides / an (Canada)",
    value: "~100 000 tonnes",
    source: "Santé Canada 2023 — glyphosate = 1er herbicide, cancérigène probable (OMS)",
    icon: "☠️",
  },
  {
    label: "Émissions GES agriculture (QC)",
    value: "10,2%",
    source: "MELCCFP 2024 — surtout élevage (méthane) et engrais azotés (N2O)",
    icon: "🏭",
  },
  {
    label: "Gaspillage alimentaire Canada",
    value: "35,5 Mt / an",
    source: "RECYC-QUÉBEC 2024 — 58% de toute la nourriture produite au Canada est gaspillée",
    icon: "🗑️",
  },
  {
    label: "Déserts alimentaires (Canada)",
    value: "~2 400 communautés",
    source: "StatCan 2024 — dont 90% des communautés autochtones du Nord",
    icon: "🏜️",
  },
  {
    label: "Revenu agricole net (QC)",
    value: "~30 000$/ferme",
    source: "MAPAQ 2024 — malgré 8,5 G$ de recettes brutes, marges écrasées par intrants",
    icon: "💸",
  },
];

// ═══════════════════════════════════════════════════════════════
// DÉFAUTS
// ═══════════════════════════════════════════════════════════════

export const DEFAULT_AGRICULTURE: AgricultureParams = {
  foodSelfSufficiencyTarget: 50,
  farmlandPublicAcquisition: false,
  farmlandPublicShare: 5,
  agroecologyTransition: false,
  agroecologySubsidy: 0,
  pesticideReductionTarget: 0,
  organicFarmingTarget: 4.2,
  localFoodInfrastructure: false,
  farmToSchoolProgram: false,
  publicFoodProcurement: false,
  foodHubInvestment: 0,
  cooperativeConversionSupport: false,
  beginningFarmerProgram: false,
  landSpeculationTax: false,
  seedSovereignty: false,
  gmoRestrictions: false,
  farmerDebtReliefB: 0,
  supplyManagementReform: false,
};

// ═══════════════════════════════════════════════════════════════
// CONSTANTES
// ═══════════════════════════════════════════════════════════════

const CANADA_FOOD_IMPORTS = 65;              // G$/an importations alimentaires
const CANADA_AGRI_EMISSIONS = 73;            // MtCO2 agriculture Canada
const QC_FOOD_DESERTS = 320;

// ═══════════════════════════════════════════════════════════════
// MOTEUR
// ═══════════════════════════════════════════════════════════════

function clamp(v: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, v)); }
function round(n: number, d = 2) { return Math.round(n * 10 ** d) / 10 ** d; }

export function simulateAgriculture(p: AgricultureParams): AgricultureOutput {
  // --- Autosuffisance alimentaire ---
  const sufficiencyGap = clamp(p.foodSelfSufficiencyTarget - 50, 0, 50);
  const importDisplacement = round(sufficiencyGap / 50 * CANADA_FOOD_IMPORTS * 0.7);

  // --- Circuits courts → réduction prix ---
  const foodPriceReduction = round(
    (p.localFoodInfrastructure ? 10 : 0) +
    (p.foodHubInvestment > 0 ? Math.min(8, p.foodHubInvestment / 100 * 8) : 0)
  );

  // --- Agroécologie ---
  const co2Reduction = round(
    (p.agroecologyTransition ? CANADA_AGRI_EMISSIONS * 0.3 * p.agroecologySubsidy / 2 : 0)
    + (p.pesticideReductionTarget > 0 ? CANADA_AGRI_EMISSIONS * (p.pesticideReductionTarget / 100) * 0.2 : 0)
  );
  const pesticideReduction = round(
    (p.pesticideReductionTarget / 100) * 100_000 // tonnes
  );
  const organicLandShare = round(
    p.organicFarmingTarget +
    (p.agroecologyTransition ? p.agroecologySubsidy * 5 : 0) +
    (p.cooperativeConversionSupport ? 3 : 0)
  );
  const biodiversityScore = clamp(
    Math.round(
      (p.pesticideReductionTarget / 100 * 40) +
      (p.agroecologyTransition ? 25 : 0) +
      (organicLandShare / 20 * 25) +
      (p.seedSovereignty ? 10 : 0)
    ), 0, 100
  );
  const soilHealthGain = round(
    (p.agroecologyTransition ? p.agroecologySubsidy * 15 : 0) +
    (p.pesticideReductionTarget / 100 * 30)
  );

  // --- Économie agricole ---
  const farmRevenueIncrease = round(
    (p.localFoodInfrastructure ? 0.8 : 0) +             // circuits courts = +marge
    (p.agroecologyTransition ? p.agroecologySubsidy * 0.5 : 0) +  // subventions
    (p.foodHubInvestment / 100 * 0.3) +                 // hubs = +débouchés
    (p.cooperativeConversionSupport ? 1.2 : 0)           // coopératives = +efficacité
  );
  const ruralJobsCreated = round(
    (p.localFoodInfrastructure ? 25 : 0) +
    (p.agroecologyTransition ? p.agroecologySubsidy * 10 : 0) +
    (p.foodHubInvestment / 10) +
    (p.organicFarmingTarget > 10 ? 15 : 0)
  );
  const farmerDebtReduction = round(p.farmerDebtReliefB);
  const newFarmersSupported = round(
    (p.beginningFarmerProgram ? 1.5 : 0) +
    (p.farmlandPublicAcquisition ? p.farmlandPublicShare / 5 * 0.5 : 0) +
    (p.cooperativeConversionSupport ? 0.8 : 0)
  );

  // --- Santé publique ---
  const nutritionImprovementScore = clamp(
    Math.round(
      (p.farmToSchoolProgram ? 25 : 0) +
      (p.publicFoodProcurement ? 20 : 0) +
      (foodPriceReduction > 5 ? 15 : 0) +
      (p.localFoodInfrastructure ? 15 : 0) +
      (p.organicFarmingTarget > 10 ? 15 : 0) +
      (p.pesticideReductionTarget > 30 ? 10 : 0)
    ), 0, 100
  );
  const foodDesertsEliminated = Math.round(
    (p.localFoodInfrastructure ? QC_FOOD_DESERTS * 0.3 : 0) +
    (p.foodHubInvestment > 50 ? QC_FOOD_DESERTS * 0.2 : 0) +
    (p.farmToSchoolProgram ? 50 : 0)
  );
  const healthcareSavingsFood = round(
    (nutritionImprovementScore / 100) * 3.5 // G$ — meilleure nutrition = -10% maladies chroniques
  );

  // --- Coopératives ---
  const cooperativeFarmShare = round(
    Math.max(p.farmlandPublicShare,
      (p.farmlandPublicAcquisition ? p.farmlandPublicShare : 0) +
      (p.cooperativeConversionSupport ? 8 : 0) +
      (p.landSpeculationTax ? 3 : 0)
    )
  );

  return {
    foodSelfSufficiencyGain: round(sufficiencyGap * 0.8),
    importDisplacement,
    foodPriceReduction,
    co2Reduction,
    pesticideReduction,
    biodiversityScore,
    soilHealthGain,
    farmRevenueIncrease,
    ruralJobsCreated,
    farmerDebtReduction,
    newFarmersSupported,
    nutritionImprovementScore,
    foodDesertsEliminated,
    healthcareSavingsFood,
    cooperativeFarmShare,
  };
}

/**
 * Intégration dans le moteur principal.
 */
export function computeAgricultureImpact(p: AgricultureParams): {
  gdpBoost: number;
  importSavings: number;
  co2Savings: number;
  jobs: number;
  healthcareSavings: number;
} {
  const out = simulateAgriculture(p);
  return {
    gdpBoost: round(out.farmRevenueIncrease),
    importSavings: round(out.importDisplacement),
    co2Savings: round(out.co2Reduction),
    jobs: round(out.ruralJobsCreated),
    healthcareSavings: round(out.healthcareSavingsFood),
  };
}
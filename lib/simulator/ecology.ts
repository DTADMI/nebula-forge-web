/**
 * Module écologie & transition verte - Simulateur v4
 *
 * Problèmes :
 *   - Canada sur trajectoire -34% GES d'ici 2030 (cible : -40 à -45%)
 *   - Dépendance aux énergies fossiles (pétrole, gaz, sables bitumineux)
 *   - 10% des émissions = agriculture, 25% = transport, 25% = pétrole/gaz
 *   - Eau non protégée constitutionnellement, embouteillage privé (Nestlé)
 *   - Extraction privée des ressources naturelles non renouvelables
 *
 * Solutions :
 *   - Transition énergétique accélérée : solaire, éolien, biomasse, géothermie
 *   - Eau comme bien commun : interdiction embouteillage privé
 *   - Rénovation énergétique massive (bâtiments = 18% émissions)
 *   - Mobilité durable : transports en commun gratuits, trains, vélo
 *   - Planification écologique démocratique
 *
 * Sources :
 *   - Canada Climate Plan 2030 Progress Report (2025)
 *   - UNFCCC - Canada NDC 2035
 *   - MELCCFP - Inventaire québécois GES (2024)
 *   - Green New Deal Without Growth (Mastini, Kallis, Hickel)
 *   - Uruguay - Water constitutional reform (2004)
 *   - Hydro-Québec - Plan stratégique 2026-2035
 */

// ═══════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════

export interface EcologyParams {
  // --- Transition énergétique ---
  renewableEnergyTarget: number;      // % électricité renouvelable cible (actuel ~82%)
  accelerateHydroExpansion: boolean;  // expansion Hydro-Québec + éolien
  hydroExpansionInvestment: number;   // G$ investissement expansion hydro/éolien
  geothermalProgram: boolean;         // programme géothermie résidentielle/industrielle
  solarRooftopProgram: boolean;       // programme solaire sur toits (résidentiel + commercial)

  // --- Rénovation énergétique ---
  buildingRetrofitProgram: boolean;   // rénovation massive des bâtiments
  retrofitSubsidy: number;            // G$/an subventions rénovation
  buildingCodeEnergyStrict: boolean;  // code du bâtiment zéro émission nette

  // --- Mobilité durable ---
  freePublicTransit: boolean;         // transports en commun gratuits (modèle Dunkerque/Tallinn)
  transitExpansion: number;           // G$ expansion annuelle TC
  bikeInfrastructure: boolean;        // réseau cyclable 4 saisons
  railElectrification: boolean;       // électrification fret ferroviaire
  evMandateTarget: boolean;           // vente véhicules thermiques interdite dès 2035

  // --- Eau & ressources ---
  waterConstitutionalProtection: boolean;  // eau = bien commun constitutionnel (modèle Uruguay)
  banWaterBottlingPrivate: boolean;        // interdire extraction privée eau
  resourceExtractionRoyalty: number;       // % redevances extraction (actuel ~5%)
  peatlandRestoration: boolean;            // restaurer tourbières et milieux humides

  // --- Économie circulaire ---
  circularEconomyMandate: boolean;    // mandat d'économie circulaire (réparation, réemploi)
  rightToRepair: boolean;             // droit à la réparation obligatoire
  depositReturnExpansion: boolean;    // consigne élargie (toutes boissons + contenants)
  plasticReductionTarget: boolean;    // interdiction plastiques à usage unique +75%
}

export interface EcologyStat {
  label: string;
  value: string;
  source: string;
  icon: string;
}

export interface EcologyOutput {
  // --- Émissions ---
  ghgReduction: number;               // MtCO2/an réduites
  ghgReductionPct: number;           // % réduction émissions
  trajectory2030: number;             // % réduction projetée 2030 (actuel 34%)
  netZeroFeasibility: number;         // année estimée net-zero (0 = impossible estimer)

  // --- Énergie ---
  renewableShare: number;             // % électricité renouvelable
  fossilFuelDisplacement: number;     // G$ combustibles fossiles déplacés
  energySovereigntyScore: number;     // 0-100 souveraineté énergétique

  // --- Bâtiments ---
  buildingsRetrofitted: number;       // milliers logements rénovés/an
  energyPovertyReduction: number;     // milliers ménages sortis précarité énergétique
  heatingCostSaved: number;           // G$ économisés en chauffage

  // --- Mobilité ---
  transitRidershipBoost: number;      // % augmentation achalandage TC
  carKmReduced: number;               // G véhicules-km réduits
  activeTransportShare: number;       // % part modale transport actif

  // --- Eau ---
  waterProtectedWells: number;        // milliers puits/prises d'eau protégés
  waterBottlingSaved: number;         // M litres eau non extraits

  // --- Global ---
  greenJobsCreated: number;           // milliers emplois verts créés
  ecologicalScore: number;            // 0-100
}

// ═══════════════════════════════════════════════════════════════
// STATISTIQUES
// ═══════════════════════════════════════════════════════════════

export const ECOLOGY_STATS: EcologyStat[] = [
  { label: "Émissions GES Canada (2023)", value: "694 MtCO2e", source: "Canada Climate Plan 2025", icon: "🏭" },
  { label: "Trajectoire 2030 actuelle", value: "-34%", source: "Progress Report 2025 - cible : -40 à -45%", icon: "📉" },
  { label: "Énergie renouvelable (QC)", value: "82%", source: "Hydro-Québec - ~95% hydro, le reste éolien/biomasse", icon: "⚡" },
  { label: "Bâtiments (% émissions QC)", value: "18%", source: "MELCCFP 2024 - chauffage au gaz/mazout", icon: "🏢" },
  { label: "Transport (% émissions QC)", value: "43%", source: "MELCCFP 2024 - voitures personnelles, camions", icon: "🚗" },
  { label: "Véhicules électriques (QC)", value: "22% ventes", source: "AVÉQ 2025 - objectif 100% ZEV en 2035", icon: "🔌" },
  { label: "Précarité énergétique (QC)", value: "~800 000 ménages", source: "IRIS 2024 - >6% revenu consacré à l'énergie", icon: "🥶" },
  { label: "Eau embouteillée QC / an", value: "~1,5 G litres", source: "Nestlé, BlueTriton - un bien commun privatisé", icon: "💧" },
  { label: "Déchets solides QC / an", value: "6,2 Mt", source: "RECYC-QUÉBEC 2024 - 60% enfouis/incinérés", icon: "🗑️" },
  { label: "Subventions combustibles fossiles Canada", value: "~6 G$/an", source: "OCDE 2024 - subventions directes + crédits d'impôt", icon: "🛢️" },
];

// ═══════════════════════════════════════════════════════════════
// DÉFAUTS
// ═══════════════════════════════════════════════════════════════

export const DEFAULT_ECOLOGY: EcologyParams = {
  renewableEnergyTarget: 82,
  accelerateHydroExpansion: false,
  hydroExpansionInvestment: 0,
  geothermalProgram: false,
  solarRooftopProgram: false,
  buildingRetrofitProgram: false,
  retrofitSubsidy: 0,
  buildingCodeEnergyStrict: false,
  freePublicTransit: false,
  transitExpansion: 0,
  bikeInfrastructure: false,
  railElectrification: false,
  evMandateTarget: false,
  waterConstitutionalProtection: false,
  banWaterBottlingPrivate: false,
  resourceExtractionRoyalty: 5,
  peatlandRestoration: false,
  circularEconomyMandate: false,
  rightToRepair: false,
  depositReturnExpansion: false,
  plasticReductionTarget: false,
};

// ═══════════════════════════════════════════════════════════════
// CONSTANTES
// ═══════════════════════════════════════════════════════════════

const QC_GHG_EMISSIONS = 78.5;       // MtCO2e/an (Québec)
const QC_BUILDINGS_EMISSIONS = 14.1; // MtCO2e (18%)
const QC_TRANSPORT_EMISSIONS = 33.7; // MtCO2e (43%)
const QC_RENEWABLE_CURRENT = 82;     // % renouvelable actuel
const QC_WATER_BOTTLING_L = 1_500;   // M litres/an embouteillés

// ═══════════════════════════════════════════════════════════════
// MOTEUR
// ═══════════════════════════════════════════════════════════════

function clamp(v: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, v)); }
function round(n: number, d = 2) { return Math.round(n * 10 ** d) / 10 ** d; }

export function simulateEcology(p: EcologyParams): EcologyOutput {
  // --- Émissions ---
  let ghgReduction = 0;

  // Rénovation bâtiments → -30% émissions bâtiments si programme complet
  if (p.buildingRetrofitProgram) {
    ghgReduction += QC_BUILDINGS_EMISSIONS * 0.3 * Math.min(1, p.retrofitSubsidy / 2);
  }
  if (p.buildingCodeEnergyStrict) {
    ghgReduction += QC_BUILDINGS_EMISSIONS * 0.15;
  }

  // Mobilité durable
  if (p.freePublicTransit) {
    ghgReduction += QC_TRANSPORT_EMISSIONS * 0.15;   // +15% report modal
  }
  if (p.transitExpansion > 0) {
    ghgReduction += QC_TRANSPORT_EMISSIONS * 0.05 * Math.min(1, p.transitExpansion / 3);
  }
  if (p.bikeInfrastructure) {
    ghgReduction += QC_TRANSPORT_EMISSIONS * 0.03;
  }
  if (p.railElectrification) {
    ghgReduction += QC_TRANSPORT_EMISSIONS * 0.08;
  }
  if (p.evMandateTarget) {
    ghgReduction += QC_TRANSPORT_EMISSIONS * 0.35;
  }

  // Énergie renouvelable
  const renewableGap = clamp(p.renewableEnergyTarget - QC_RENEWABLE_CURRENT, 0, 18);
  ghgReduction += renewableGap * 0.15; // chaque % renouvelable additionnel = -0.15 MtCO2

  if (p.geothermalProgram) ghgReduction += QC_BUILDINGS_EMISSIONS * 0.10;
  if (p.solarRooftopProgram) ghgReduction += QC_BUILDINGS_EMISSIONS * 0.05;

  // Tourbières
  if (p.peatlandRestoration) ghgReduction += 3.0; // 3 MtCO2/an séquestrées

  const ghgReductionPct = round(ghgReduction / QC_GHG_EMISSIONS * 100);
  const trajectory2030 = round(34 + ghgReductionPct * 0.8);

  // --- Énergie ---
  const renewableShare = round(clamp(
    QC_RENEWABLE_CURRENT + (p.renewableEnergyTarget - QC_RENEWABLE_CURRENT) * 0.5 +
    (p.solarRooftopProgram ? 3 : 0),
    82, 100
  ));
  const fossilFuelDisplacement = round(
    (p.accelerateHydroExpansion ? p.hydroExpansionInvestment * 0.3 : 0) +
    (p.evMandateTarget ? 4.5 : 0) +
    (p.buildingRetrofitProgram ? 2.8 : 0) +
    (p.geothermalProgram ? 1.2 : 0)
  );
  const energySovereigntyScore = clamp(Math.round(
    50 +
    (p.renewableEnergyTarget - 82) * 1.5 +
    (p.geothermalProgram ? 8 : 0) +
    (p.solarRooftopProgram ? 6 : 0) +
    (p.accelerateHydroExpansion ? 10 : 0)
  ), 0, 100);

  // --- Bâtiments ---
  const buildingsRetrofitted = round(
    (p.buildingRetrofitProgram ? p.retrofitSubsidy * 120 : 0) // 1 G$ → ~120k logements rénovés
  );
  const energyPovertyReduction = round(
    (p.buildingRetrofitProgram ? p.retrofitSubsidy * 80 : 0) +
    (p.geothermalProgram ? 120 : 0)
  );
  const heatingCostSaved = round(
    (p.buildingRetrofitProgram ? p.retrofitSubsidy * 0.6 : 0) +
    (p.geothermalProgram ? 0.8 : 0)
  );

  // --- Mobilité ---
  const transitRidershipBoost = round(
    (p.freePublicTransit ? 85 : 0) +
    (p.transitExpansion > 1 ? p.transitExpansion * 12 : 0)
  );
  const carKmReduced = round(
    (p.freePublicTransit ? 12 : 0) +
    (p.bikeInfrastructure ? 3 : 0) +
    (p.transitExpansion > 1 ? p.transitExpansion * 2 : 0)
  );
  const activeTransportShare = round(
    12 +
    (p.bikeInfrastructure ? 8 : 0) +
    (p.freePublicTransit ? 5 : 0)
  );

  // --- Eau ---
  const waterProtectedWells = round(p.waterConstitutionalProtection ? 850 : 0);
  const waterBottlingSaved = round(p.banWaterBottlingPrivate ? QC_WATER_BOTTLING_L : 0);

  // --- Emplois verts ---
  const greenJobsCreated = round(
    (p.buildingRetrofitProgram ? p.retrofitSubsidy * 15 : 0) +
    (p.bikeInfrastructure ? 2 : 0) +
    (p.railElectrification ? 4 : 0) +
    (p.transitExpansion * 8) +
    (p.peatlandRestoration ? 1.5 : 0) +
    (p.circularEconomyMandate ? 5 : 0)
  );

  // --- Score écologique ---
  const ecologicalScore = clamp(Math.round(
    (p.renewableEnergyTarget - 82) * 1.2 +
    (p.accelerateHydroExpansion ? 8 : 0) +
    (p.geothermalProgram ? 6 : 0) +
    (p.solarRooftopProgram ? 5 : 0) +
    (p.buildingRetrofitProgram ? 12 : 0) +
    (p.buildingCodeEnergyStrict ? 7 : 0) +
    (p.freePublicTransit ? 10 : 0) +
    (p.transitExpansion > 1 ? p.transitExpansion * 3 : 0) +
    (p.bikeInfrastructure ? 4 : 0) +
    (p.railElectrification ? 5 : 0) +
    (p.evMandateTarget ? 5 : 0) +
    (p.waterConstitutionalProtection ? 5 : 0) +
    (p.banWaterBottlingPrivate ? 3 : 0) +
    (p.peatlandRestoration ? 5 : 0) +
    (p.circularEconomyMandate ? 5 : 0) +
    (p.rightToRepair ? 3 : 0) +
    (p.depositReturnExpansion ? 3 : 0) +
    (p.plasticReductionTarget ? 3 : 0)
  ), 0, 100);

  return {
    ghgReduction: round(ghgReduction),
    ghgReductionPct,
    trajectory2030,
    netZeroFeasibility: 0,
    renewableShare,
    fossilFuelDisplacement,
    energySovereigntyScore,
    buildingsRetrofitted,
    energyPovertyReduction,
    heatingCostSaved,
    transitRidershipBoost,
    carKmReduced,
    activeTransportShare,
    waterProtectedWells,
    waterBottlingSaved,
    greenJobsCreated,
    ecologicalScore,
  };
}

export function computeEcologyImpact(p: EcologyParams): {
  ghgReduction: number;
  jobs: number;
  savings: number;
  score: number;
} {
  const out = simulateEcology(p);
  return {
    ghgReduction: out.ghgReduction,
    jobs: out.greenJobsCreated,
    savings: out.fossilFuelDisplacement + out.heatingCostSaved,
    score: out.ecologicalScore,
  };
}
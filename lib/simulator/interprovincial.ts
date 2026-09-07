/**
 * Module partenariats interprovinciaux — Simulateur v4
 *
 * Problèmes :
 *   - Barrières au commerce interprovincial coûtent ~200 G$/an à l'économie canadienne
 *   - 88% des PME veulent l'élimination des barrières (CFIB 2025)
 *   - Réglementations fragmentées : 7 approches différentes en 7 juridictions
 *   - Mobilité de la main-d'œuvre entravée par non-reconnaissance des certifications
 *   - Absence de corridor énergétique est-ouest
 *   - Peu de coordination fiscale interprovinciale (dumping fiscal)
 *
 * Solutions :
 *   - Reconnaissance mutuelle automatique des réglementations
 *   - Corridor énergétique est-ouest (hydroélectricité QC → ON/NB/NE)
 *   - Mobilité de la main-d'œuvre : reconnaissance automatique des certifications
 *   - Péréquation renforcée + coordination fiscale
 *   - Achats groupés interprovinciaux (médicaments, équipement médical)
 *   - Partenariats en R&D et innovation
 *
 * Sources :
 *   - CFIB — State of Internal Trade Report (June 2025)
 *   - Accord de libre-échange canadien (ALEC / CFTA)
 *   - PBO — Impact of Trade Barriers (2025)
 *   - Hydro-Québec — interconnexions Ontario/Nouveau-Brunswick/Nouvelle-Angleterre
 *   - Fédération canadienne de l'entreprise indépendante
 */

// ═══════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════

export interface InterprovincialParams {
  // --- Commerce ---
  mutualRecognition: boolean;           // reconnaissance mutuelle automatique
  eliminateInternalBarriers: boolean;   // éliminer barrières internes complètement
  interprovincialFreeTrade: boolean;    // libre-échange interprovincial intégral

  // --- Énergie ---
  eastWestEnergyCorridor: boolean;      // corridor énergétique est-ouest
  hydroExportExpansion: boolean;        // expansion exportation hydroélectricité
  energySharingAgreement: boolean;      // accord partage énergétique interprovincial

  // --- Travail ---
  laborMobilityFull: boolean;           // mobilité totale main-d'œuvre
  certificationAutoRecognition: boolean;// reconnaissance automatique certifications
  interprovincialHealthcare: boolean;   // couverture santé interprovinciale sans paperasse

  // --- Fiscalité ---
  fiscalCoordination: boolean;          // coordination fiscale (fin du dumping)
  jointProcurement: boolean;            // achats groupés interprovinciaux
  interprovincialInfraBank: boolean;    // banque d'infrastructure interprovinciale
  equalizationReform: boolean;          // réforme de la péréquation

  // --- Innovation ---
  interprovincialRnD: boolean;          // partenariats R&D interprovinciaux
  sharedResearchGrants: number;         // G$/an subventions recherche partagées
  innovationCorridor: boolean;          // corridor d'innovation QC-ON
}

export interface InterprovincialOutput {
  // --- Commerce ---
  gdpBoost: number;                     // G$ boost PIB annuel
  barrierEliminationSavings: number;    // G$ économies élimination barrières
  interprovincialTradeGrowth: number;   // % croissance commerce interprovincial
  smeExpansion: number;                 // milliers PME qui s'étendent à d'autres provinces

  // --- Énergie ---
  hydroExportRevenue: number;           // G$ revenus exportation hydro
  energyPriceReduction: number;         // % réduction prix énergie (provinces importantes)
  carbonReduction: number;              // MtCO2 réduites (hydro remplace charbon/gaz)

  // --- Travail ---
  laborMobilityBoost: number;           // milliers travailleurs mobiles
  vacancyReduction: number;             // % réduction postes vacants
  healthcarePortabilityScore: number;   // 0-100

  // --- Fiscal ---
  jointProcurementSavings: number;      // G$ économies achats groupés
  fiscalHarmonizationScore: number;     // 0-100
  infrastructureInvestment: number;     // G$/an investissements débloqués

  // --- Global ---
  interprovincialScore: number;         // 0-100
}

// ═══════════════════════════════════════════════════════════════
// DÉFAUTS
// ═══════════════════════════════════════════════════════════════

export const DEFAULT_INTERPROVINCIAL: InterprovincialParams = {
  mutualRecognition: false,
  eliminateInternalBarriers: false,
  interprovincialFreeTrade: false,
  eastWestEnergyCorridor: false,
  hydroExportExpansion: false,
  energySharingAgreement: false,
  laborMobilityFull: false,
  certificationAutoRecognition: false,
  interprovincialHealthcare: false,
  fiscalCoordination: false,
  jointProcurement: false,
  interprovincialInfraBank: false,
  equalizationReform: false,
  interprovincialRnD: false,
  sharedResearchGrants: 0,
  innovationCorridor: false,
};

// ═══════════════════════════════════════════════════════════════
// CONSTANTES
// ═══════════════════════════════════════════════════════════════

const INTERPROVINCIAL_BARRIER_COST = 200;  // G$/an coût total des barrières (CFIB)
const JOINT_PROCUREMENT_SAVINGS_RATE = 0.15; // 15% économies achats groupés
const CANADA_TOTAL_PROCUREMENT = 35;        // G$/an achats gouvernementaux (matériel médical, etc.)

// ═══════════════════════════════════════════════════════════════
// MOTEUR
// ═══════════════════════════════════════════════════════════════

function clamp(v: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, v)); }
function round(n: number, d = 2) { return Math.round(n * 10 ** d) / 10 ** d; }

export function simulateInterprovincial(p: InterprovincialParams): InterprovincialOutput {
  // --- Commerce ---
  const barrierEliminationRate =
    (p.mutualRecognition ? 0.5 : 0) +
    (p.eliminateInternalBarriers ? 0.4 : 0) +
    (p.interprovincialFreeTrade ? 0.1 : 0);
  const barrierEliminationSavings = round(INTERPROVINCIAL_BARRIER_COST * barrierEliminationRate);
  const gdpBoost = round(barrierEliminationSavings * 1.2); // multiplicateur économique
  const interprovincialTradeGrowth = round(barrierEliminationRate * 65);
  const smeExpansion = round(barrierEliminationRate * 180); // milliers PME

  // --- Énergie ---
  const hydroExportRevenue = round(
    (p.eastWestEnergyCorridor ? 8.5 : 0) +
    (p.hydroExportExpansion ? 5.2 : 0) +
    (p.energySharingAgreement ? 2.1 : 0)
  );
  const energyPriceReduction = round(
    (p.eastWestEnergyCorridor ? 25 : 0) +    // -25% prix ON/Maritimes
    (p.energySharingAgreement ? 10 : 0)
  );
  const carbonReduction = round(
    (p.eastWestEnergyCorridor ? 18 : 0) +    // remplace charbon/gaz
    (p.hydroExportExpansion ? 8 : 0) +
    (p.energySharingAgreement ? 4 : 0)
  );

  // --- Travail ---
  const laborMobilityBoost = round(
    (p.laborMobilityFull ? 120 : 0) +
    (p.certificationAutoRecognition ? 80 : 0) +
    (p.interprovincialHealthcare ? 30 : 0)
  );
  const vacancyReduction = round(
    (p.laborMobilityFull ? 1.5 : 0) +
    (p.certificationAutoRecognition ? 1.0 : 0)
  );
  const healthcarePortabilityScore = clamp(Math.round(
    (p.interprovincialHealthcare ? 80 : 10) +
    (p.laborMobilityFull ? 10 : 0) +
    (p.certificationAutoRecognition ? 10 : 0)
  ), 0, 100);

  // --- Fiscal ---
  const jointProcurementSavings = round(
    p.jointProcurement ? CANADA_TOTAL_PROCUREMENT * JOINT_PROCUREMENT_SAVINGS_RATE : 0
  );
  const fiscalHarmonizationScore = clamp(Math.round(
    (p.fiscalCoordination ? 50 : 10) +
    (p.equalizationReform ? 30 : 0) +
    (p.jointProcurement ? 15 : 0) +
    (p.interprovincialInfraBank ? 5 : 0)
  ), 0, 100);
  const infrastructureInvestment = round(
    (p.interprovincialInfraBank ? 8 : 0) +
    (p.eastWestEnergyCorridor ? 5 : 0)
  );

  // --- Score global ---
  const interprovincialScore = clamp(Math.round(
    barrierEliminationRate * 35 +
    (p.eastWestEnergyCorridor ? 15 : 0) +
    (p.hydroExportExpansion ? 8 : 0) +
    (p.energySharingAgreement ? 5 : 0) +
    (p.laborMobilityFull ? 10 : 0) +
    (p.certificationAutoRecognition ? 8 : 0) +
    (p.fiscalCoordination ? 10 : 0) +
    (p.interprovincialRnD ? 5 : 0) +
    (p.innovationCorridor ? 4 : 0)
  ), 0, 100);

  return {
    gdpBoost,
    barrierEliminationSavings,
    interprovincialTradeGrowth,
    smeExpansion,
    hydroExportRevenue,
    energyPriceReduction,
    carbonReduction,
    laborMobilityBoost,
    vacancyReduction,
    healthcarePortabilityScore,
    jointProcurementSavings,
    fiscalHarmonizationScore,
    infrastructureInvestment,
    interprovincialScore,
  };
}

export function computeInterprovincialImpact(p: InterprovincialParams): {
  gdpBoost: number;
  hydroRevenue: number;
  jobs: number;
} {
  const out = simulateInterprovincial(p);
  return {
    gdpBoost: out.gdpBoost,
    hydroRevenue: out.hydroExportRevenue,
    jobs: out.laborMobilityBoost,
  };
}
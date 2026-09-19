/**
 * Module souveraineté numérique & indépendance technologique - Simulateur v4
 *
 * Problèmes :
 *   - Canada dépend à ~85% du cloud US (AWS, Azure, GCP) pour ses données
 *   - Absence d'infrastructure cloud souveraine compétitive
 *   - Données gouvernement/santé/éducation hébergées à l'étranger (Patriot Act)
 *   - Fuite des talents tech vers les GAFAM (salaires plus élevés)
 *   - Monopole logiciel : Microsoft Office dans tout le gouvernement
 *
 * Solutions :
 *   - Data centers souverains (Crown corp) avec cloud ouvert (Gaia-X/SCS)
 *   - Logiciels libres dans l'administration publique
 *   - Infrastructure d'IA publique & data commons
 *   - Partenariats interprovinciaux pour le numérique
 *   - Réseau internet rural/municipal public
 *
 * Sources :
 *   - Treasury Board Canada - Digital Sovereignty Framework (2025)
 *   - Globe and Mail - Canada Wants to Detangle Data from US Tech (2025)
 *   - Policy Options - The Right Way for Canada to Secure Cloud Sovereignty
 *   - Canadian Shield Institute - Sovereign Compute Options for Canada (2026)
 *   - Gaia-X / Sovereign Cloud Stack (SCS) - European sovereign cloud
 *   - TELUS Sovereign AI Factory Rimouski
 *   - ThinkOn Sovereign VPC
 */

// ═══════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════

export interface DigitalSovereigntyParams {
  // --- Infrastructure souveraine ---
  sovereignCloudInvestment: number;     // G$ investissement data centers souverains
  crownCorpDataCenters: boolean;        // data centers publics (Crown corp)
  gaiaxCompliance: boolean;             // conformité Gaia-X / SCS (interopérabilité)
  localGovHosting: boolean;             // hébergement local obligatoire pour données publiques

  // --- Logiciels libres ---
  fossPublicAdministration: boolean;    // migration logiciels libres dans l'administration
  fossEducation: boolean;               // logiciels libres dans l'éducation
  openDocumentStandards: boolean;       // formats ouverts obligatoires (.odt, .ods)

  // --- IA publique ---
  publicAIFoundation: boolean;          // fondation IA publique & data commons
  publicAIFunding: number;              // G$/an financement IA publique
  publicAIComputeCluster: boolean;      // cluster de calcul public pour la recherche

  // --- Internet public ---
  municipalBroadband: boolean;          // réseau internet municipal/rural public
  ruralConnectivityInvestment: number;  // G$ investissement connectivité rurale
  netNeutralityEnforcement: boolean;    // application stricte neutralité du net

  // --- Gouvernance ---
  dataResidencyLaw: boolean;            // loi de résidence des données (santé, éducation)
  techTalentRetention: boolean;         // programme rétention talents tech (salaires publics compétitifs)
  interprovincialTechPartnership: boolean; // partenariat interprovincial numérique
}

export interface DigitalSovereigntyOutput {
  // --- Infrastructure ---
  sovereignCapacity: number;            // % données gouvernementales hébergées au Canada
  usCloudDependency: number;            // % dépendance cloud US (actuel ~85%)
  dataCentersBuilt: number;             // nombre data centers construits

  // --- Économique ---
  localTechJobsCreated: number;         // milliers emplois tech créés
  foreignCloudSpendingSaved: number;    // G$ dépenses cloud étranger évitées
  digitalGDPScore: number;             // 0-100 score PIB numérique souverain

  // --- Logiciels libres ---
  fossAdoptionRate: number;             // % administration en logiciels libres
  licensingSavings: number;             // G$ économies licences logicielles
  openDataScore: number;               // 0-100

  // --- IA ---
  publicAIModelsBuilt: number;          // nombre modèles IA publics créés
  aiTalentRetained: number;             // milliers talents IA retenus
  aiComputeCapacity: number;            // PFLOPS capacité calcul public

  // --- Connectivité ---
  ruralConnectivityGain: number;        // % foyers ruraux connectés
  digitalDivideReduction: number;       // % réduction fracture numérique

  // --- Global ---
  digitalSovereigntyScore: number;      // 0-100
}

// ═══════════════════════════════════════════════════════════════
// DÉFAUTS
// ═══════════════════════════════════════════════════════════════

export const DEFAULT_DIGITAL: DigitalSovereigntyParams = {
  sovereignCloudInvestment: 0,
  crownCorpDataCenters: false,
  gaiaxCompliance: false,
  localGovHosting: false,
  fossPublicAdministration: false,
  fossEducation: false,
  openDocumentStandards: false,
  publicAIFoundation: false,
  publicAIFunding: 0,
  publicAIComputeCluster: false,
  municipalBroadband: false,
  ruralConnectivityInvestment: 0,
  netNeutralityEnforcement: false,
  dataResidencyLaw: false,
  techTalentRetention: false,
  interprovincialTechPartnership: false,
};

// ═══════════════════════════════════════════════════════════════
// CONSTANTES
// ═══════════════════════════════════════════════════════════════

const CANADA_US_CLOUD_DEPENDENCY = 85;   // % données hébergées aux US
const CANADA_CLOUD_SPENDING = 18;        // G$/an dépenses cloud (gouv + privé)
const QC_RURAL_WITHOUT_BROADBAND = 22;   // % foyers ruraux sans internet haute vitesse
const CANADA_GOV_LICENSING = 2.2;        // G$/an licences Microsoft/Oracle/etc

// ═══════════════════════════════════════════════════════════════
// MOTEUR
// ═══════════════════════════════════════════════════════════════

function clamp(v: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, v)); }
function round(n: number, d = 2) { return Math.round(n * 10 ** d) / 10 ** d; }

export function simulateDigitalSovereignty(p: DigitalSovereigntyParams): DigitalSovereigntyOutput {
  // --- Capacité souveraine ---
  let sovereignCapacity = 15; // 15% déjà au Canada
  if (p.sovereignCloudInvestment > 0) sovereignCapacity += p.sovereignCloudInvestment * 4;
  if (p.crownCorpDataCenters) sovereignCapacity += 25;
  if (p.gaiaxCompliance) sovereignCapacity += 10;
  if (p.localGovHosting) sovereignCapacity += 15;
  sovereignCapacity = clamp(sovereignCapacity, 15, 95);

  const usCloudDependency = round(clamp(CANADA_US_CLOUD_DEPENDENCY - (sovereignCapacity - 15) * 0.8, 5, CANADA_US_CLOUD_DEPENDENCY));
  const dataCentersBuilt = round(
    (p.crownCorpDataCenters ? 3 : 0) +
    (p.sovereignCloudInvestment > 1 ? p.sovereignCloudInvestment * 1.5 : 0)
  );

  // --- Économique ---
  const localTechJobsCreated = round(
    (p.crownCorpDataCenters ? 8 : 0) +
    (p.sovereignCloudInvestment * 6) +
    (p.publicAIFoundation ? 4 : 0) +
    (p.techTalentRetention ? 12 : 0)
  );
  const foreignCloudSpendingSaved = round(
    (usCloudDependency - CANADA_US_CLOUD_DEPENDENCY) / 100 * CANADA_CLOUD_SPENDING * -1 * 0.7
  );
  const digitalGDPScore = clamp(Math.round(
    (sovereignCapacity - 15) * 0.6 +
    localTechJobsCreated * 1.5 +
    foreignCloudSpendingSaved * 2
  ), 0, 100);

  // --- Logiciels libres ---
  const fossAdoptionRate = round(
    (p.fossPublicAdministration ? 60 : 5) +
    (p.fossEducation ? 15 : 0) +
    (p.openDocumentStandards ? 10 : 0)
  );
  const licensingSavings = round(
    (p.fossPublicAdministration ? CANADA_GOV_LICENSING * 0.7 : 0) +
    (p.fossEducation ? 0.5 : 0) +
    (p.openDocumentStandards ? 0.3 : 0)
  );
  const openDataScore = clamp(Math.round(
    (p.openDocumentStandards ? 40 : 5) +
    (p.fossPublicAdministration ? 30 : 0) +
    (p.publicAIFoundation ? 20 : 0) +
    (p.dataResidencyLaw ? 10 : 0)
  ), 0, 100);

  // --- IA publique ---
  const publicAIModelsBuilt = round(
    p.publicAIFoundation ? Math.max(1, p.publicAIFunding * 3) : 0
  );
  const aiTalentRetained = round(
    (p.techTalentRetention ? 15 : 0) +
    (p.publicAIFoundation ? p.publicAIFunding * 4 : 0)
  );
  const aiComputeCapacity = round(
    p.publicAIComputeCluster ? 50 + p.publicAIFunding * 10 : 0
  );

  // --- Connectivité ---
  const ruralConnectivityGain = round(
    (p.municipalBroadband ? 15 : 0) +
    (p.ruralConnectivityInvestment * 5)
  );
  const digitalDivideReduction = round(
    Math.min(QC_RURAL_WITHOUT_BROADBAND,
      ruralConnectivityGain + (p.netNeutralityEnforcement ? 3 : 0)
    )
  );

  // --- Score global ---
  const digitalSovereigntyScore = clamp(Math.round(
    (sovereignCapacity - 15) * 0.5 +
    fossAdoptionRate * 0.3 +
    (p.publicAIFoundation ? 10 : 0) +
    (p.municipalBroadband ? 8 : 0) +
    (p.dataResidencyLaw ? 10 : 0) +
    (p.techTalentRetention ? 8 : 0) +
    (p.interprovincialTechPartnership ? 6 : 0) +
    (p.netNeutralityEnforcement ? 5 : 0)
  ), 0, 100);

  return {
    sovereignCapacity: round(sovereignCapacity),
    usCloudDependency,
    dataCentersBuilt,
    localTechJobsCreated,
    foreignCloudSpendingSaved,
    digitalGDPScore,
    fossAdoptionRate,
    licensingSavings,
    openDataScore,
    publicAIModelsBuilt,
    aiTalentRetained,
    aiComputeCapacity: round(aiComputeCapacity),
    ruralConnectivityGain,
    digitalDivideReduction,
    digitalSovereigntyScore,
  };
}

export function computeDigitalSovereigntyImpact(p: DigitalSovereigntyParams): {
  jobs: number;
  savings: number;
  sovereigntyPercent: number;
} {
  const out = simulateDigitalSovereignty(p);
  return {
    jobs: out.localTechJobsCreated,
    savings: out.licensingSavings + out.foreignCloudSpendingSaved,
    sovereigntyPercent: out.sovereignCapacity,
  };
}
/**
 * Module gangs, cartels, organisations criminelles & extrême droite — Simulateur v4
 *
 * Modélise l'impact des stratégies multi-phases de transformation sociétale
 * pour réduire le crime organisé et l'extrémisme violent.
 *
 * Stratégie intégrée en 4 phases :
 *   1. URGENCE (0-2 ans) : trêves, désescalade, protection, intervention civile
 *   2. STABILISATION (2-5 ans) : exit programs, social urbanism, justice réparatrice
 *   3. TRANSFORMATION (5-10 ans) : coopératives, réforme éducative, décriminalisation
 *   4. CONSOLIDATION (10-20 ans) : démocratie économique, UBI, police communautaire
 *
 * + Volet anti-extrême droite : EXIT programs, éducation, contre-discours
 * + Volet international : coopération transfrontalière, harmonisation fiscale
 *
 * Sources :
 *   - Global Initiative Against Transnational Organized Crime (2024)
 *   - VoxDevLit — Organised Crime and Development (2025)
 *   - NBER — Civilian Alternatives to Policing: Medellín RCT (2022)
 *   - EXIT-Deutschland — deradicalization evidence base
 *   - Jerry Lee Program — 12 RCT restorative justice (2015)
 *   - Libera Terra — anti-mafia cooperatives (Italy)
 *   - EZLN/Zapatistas — autonomous governance & crime reduction
 *   - FARC collective reincorporation — UNIDIR (2026)
 *   - Public Safety Canada — gang control meta-analysis (2012)
 *   - Sécurité publique Canada — Active Clubs threat assessment (2024)
 */

// ═══════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════

export type StrategyPhase = 1 | 2 | 3 | 4;

export interface OrganizedCrimeParams {
  // ── Sélection de phase ──
  activePhase: StrategyPhase;

  // ── PHASE 1 : URGENCE (0-2 ans) ──
  negotiateTruces: boolean;              // trêves négociées entre gangs (Cure Violence model)
  civilianCrisisTeams: boolean;          // équipes civiles d'intervention (CAHOOTS model)
  civilianCrisisInvestment: number;      // M$/an investissement équipes civiles
  deescalationTraining: boolean;         // formation désescalade obligatoire police
  banDiscriminatoryStops: boolean;       // interdiction contrôles discriminatoires
  emergencyExitProgram: boolean;         // programme urgence sortie de gang (relocalisation)
  emergencyExitSlots: number;            // places/an programme urgence
  communityViolenceInterrupters: boolean;// interrupteurs de violence (travailleurs de rue formés)
  interruptersCount: number;             // nombre d'interrupteurs déployés

  // ── PHASE 2 : STABILISATION (2-5 ans) ──
  massExitProgram: boolean;             // programme massif sortie (1000+ places/an)
  exitDurationYears: number;            // années accompagnement post-sortie
  exitSupportHousing: boolean;          // logement garanti aux sortants
  exitSupportEmployment: boolean;       // emploi garanti aux sortants
  exitSupportTherapy: boolean;          // thérapie/psycho aux sortants
  socialUrbanismInvestment: number;     // G$/an investissement infrastructures quartiers
  socialUrbanismLibraries: boolean;     // bibliothèques publiques quartiers prioritaires
  socialUrbanismTransit: boolean;       // transport public désenclavement
  socialUrbanismSports: boolean;        // centres sportifs communautaires
  communityPolicing: boolean;           // police communautaire (proximité, pas répression)
  communityPolicingLocalRecruit: boolean;// recrutement local des policiers
  unarmedPatrols: boolean;              // patrouilles de routine désarmées
  restorativeJusticeCircles: boolean;   // cercles justice réparatrice victimes-délinquants
  restorativeJusticeTraining: boolean;  // formation de facilitateurs
  gunControlTightening: boolean;        // contrôle renforcé des armes à feu

  // ── PHASE 3 : TRANSFORMATION (5-10 ans) ──
  confiscateAssetsSocial: boolean;      // confiscation biens criminels → coopératives (Libera Terra)
  confiscatedAssetBudget: number;       // G$ valeur biens confisqués/an
  cooperativeFormationSupport: boolean; // soutien technique/financier création coopératives
  cooperativeFormationBudget: number;   // M$/an budget soutien coopératives
  fullTimeSchools: boolean;             // écoles à temps plein (8h-17h) + repas + sport + arts
  fullTimeSchoolInvestment: number;     // G$/an investissement écoles temps plein
  youthEmploymentGuarantee: boolean;    // garantie emploi jeunes 18-25 ans
  youthEmploymentBudget: number;        // G$/an budget garantie emploi jeunes
  decriminalizeDrugsPossession: boolean;// décriminalisation possession simple
  drugRegulationFramework: boolean;     // régulation publique cannabis + autres
  progressiveTaxReform: boolean;        // réforme fiscale progressive
  wealthTaxRate: number;                // % impôt sur la fortune (>2M$)
  ubiMonthlyAmount: number;             // $ montant UBI mensuel
  ubiTargetPct: number;                 // % population couverte (0 = pilote, 100 = universel)

  // ── PHASE 4 : CONSOLIDATION (10-20 ans) ──
  economicDemocracy: boolean;           // 50%+ économie en coopératives/autogestion
  cooperativeGDPTarget: number;         // % PIB cible en coopératives
  policeUniversityEducation: boolean;   // formation universitaire 3 ans pour policiers
  policeElectedLocally: boolean;        // police élue localement
  transformJusticeSystem: boolean;      // système judiciaire centré sur réparation
  prisonAsLastResort: boolean;          // prison comme exception absolue
  mediaOwnershipCap: boolean;           // plafond propriété médiatique 15%
  mediaLiteracyUniversal: boolean;      // éducation médias universelle (Finlande)
  internationalCooperation: boolean;    // coopération transfrontalière réseaux criminels
  internationalTaxHarmonization: boolean;// harmonisation fiscale internationale

  // ── ANTI-EXTRÊME DROITE ──
  exitFarRightProgram: boolean;         // programme EXIT pour extrémistes droite
  exitFarRightBudget: number;           // M$/an budget programme EXIT
  farRightPreventionEducation: boolean; // éducation antiraciste/prévention dans écoles
  farRightPreventionBudget: number;     // M$/an budget prévention
  infiltrateRecruitmentNetworks: boolean;// infiltration plateformes recrutement
  banParamilitaryOrgs: boolean;         // interdiction organisations paramilitaires
  communityResilienceProgram: boolean;  // programme résilience communautaire
  counterSpeechCampaign: boolean;       // campagne contre-discours basée données
  deplatformHateContent: boolean;       // déplateformage discours haineux
  supportTargetedCommunities: boolean;  // soutien aux communautés ciblées

  // ── GESTION DES RISQUES ──
  riskMitigationBudget: number;         // G$/an réserve contingence
  adaptiveEvaluation: boolean;          // évaluation continue + correction trajectoire
  whistleblowerProtection: boolean;     // protection lanceurs d'alerte
  antiCorruptionEnforcement: boolean;   // application stricte lois anti-corruption
}

export interface OrganizedCrimeMyth {
  id: string;
  myth: string;
  reality: string;
  evidence: string;
  phase: StrategyPhase;
}

export interface OrganizedCrimeOutput {
  // ── Métriques principales ──
  homicideRate: number;                // homicides/100k (Canada actuel ~2.0, Medellín 1991=380, Salvador 2015=105)
  gangMembershipReduction: number;     // % réduction membres de gangs
  prisonPopulation: number;            // milliers détenus (Canada actuel ~40k)
  recidivismRate: number;              // % récidive post-incarcération (actuel ~40%)
  economicInclusionScore: number;      // 0-100 inclusion économique
  policeTrustScore: number;            // 0-100 confiance police (populations ciblées)
  farRightMembershipReduction: number; // % réduction membres extrême droite
  atRiskYouthReached: number;          // milliers jeunes à risque servis

  // ── Métriques financières ──
  totalStrategyCost: number;           // G$/an coût total de la stratégie
  repressionCostSaved: number;         // G$/an économies police/prison
  drugMarketShrinkage: number;         // % marché drogues illicites réduit
  netSocietalBenefit: number;          // G$/an bénéfice net (économies - coûts)

  // ── Métriques par phase ──
  phase1Progress: number;              // 0-100 complétion phase 1
  phase2Progress: number;              // 0-100 complétion phase 2
  phase3Progress: number;              // 0-100 complétion phase 3
  phase4Progress: number;              // 0-100 complétion phase 4

  // ── Risques ──
  armedResistanceRisk: number;         // 0-100 probabilité résistance armée
  politicalCaptureRisk: number;        // 0-100 probabilité capture politique
  authoritarianBacklashRisk: number;   // 0-100 probabilité backlash autoritaire
  corruptionRisk: number;              // 0-100 probabilité corruption des programmes
  failureProbability: number;          // 0-100 probabilité échec global

  // ── Mythes débunkés ──
  myths: OrganizedCrimeMyth[];
}

// ═══════════════════════════════════════════════════════════════
// MYTHES DÉBUNKÉS
// ═══════════════════════════════════════════════════════════════

export const ORGANIZED_CRIME_MYTHS: OrganizedCrimeMyth[] = [
  {
    id: "only-force-works",
    myth: "Seule la force fonctionne contre les gangs. Il faut plus de police et des peines plus longues.",
    reality: "La répression pure échoue systématiquement à long terme. Le cycle répression → adaptation → fragmentation → reconstitution est documenté au Mexique (fragmentation des cartels en centaines de groupes plus violents), au Brésil (PCC né en prison), et en Italie ('Ndrangheta remplace Cosa Nostra).",
    evidence: "Méta-analyse Sécurité publique Canada (2012) : les approches purement répressives ont des effets mixtes, souvent nuls ou négatifs à long terme. La stratégie la plus efficace combine prévention + intervention + répression chirurgicale + réinsertion (Spergel Model).",
    phase: 1,
  },
  {
    id: "gangs-are-monsters",
    myth: "Les membres de gangs sont des monstres irrécupérables. Il faut les enfermer à vie.",
    reality: "Les chefs de gangs (leaders) et les soldats de base (jeunes hommes pauvres sans alternatives) sont deux catégories radicalement différentes. 99% des membres sont recrutés comme solution de survie économique et sociale, pas par sadisme. Exit-Deutschland : 800+ néonazis sortis avec succès, taux de récidive <3%.",
    evidence: "EXIT-Deutschland : >800 sorties réussies, récidive <3% vs ~50% prison. FARC Colombie : 80% des 13 000 ex-combattants restent dans le processus civil (UNIDIR 2025), vs 40% récidive post-prison au Canada.",
    phase: 2,
  },
  {
    id: "immigration-causes-crime",
    myth: "L'immigration cause la criminalité. Les gangs sont composés d'immigrants.",
    reality: "Aucune corrélation positive entre immigration et criminalité. Les immigrants commettent MOINS de crimes que les natifs. Les gangs se forment dans les zones de pauvreté concentrée et d'exclusion économique — des conditions qui affectent immigrants ET natifs. Le lien causal est pauvreté → crime, pas immigration → crime.",
    evidence: "Reuters (2024) : revue exhaustive des recherches — pas de lien immigration-crime. NBER (2025) : les immigrants aux US ont des taux d'incarcération inférieurs de 60% aux natifs. Cambridge (2024) : Statistical Dilution — les études qui trouvent un lien souffrent de biais méthodologiques.",
    phase: 2,
  },
  {
    id: "drug-war-works",
    myth: "La guerre aux drogues réduit la disponibilité et la consommation.",
    reality: "C'est l'inverse : la prohibition crée des rentes de monopole pour les cartels (prime de risque). En 50 ans de 'war on drugs' (coût >1000 G$), le prix de la cocaïne est stable ou en baisse, la pureté a augmenté, et la disponibilité n'a jamais diminué. La prohibition est le business model des cartels.",
    evidence: "Portugal : décriminalisation 2001 → overdoses ÷ 4, VIH ÷ 10, consommation problématique en baisse. GI-TOC (2024) : 'Over half a century on from the declaration of a war on drugs, Latin America is struggling to manage the eruption of violence tied to drug trafficking.'",
    phase: 3,
  },
  {
    id: "extremism-is-evil-not-poverty",
    myth: "L'extrême droite, c'est une question d'idéologie et de haine. La pauvreté n'a rien à voir.",
    reality: "L'extrême droite recrute dans toutes les classes mais ses 'soldats' violents sont majoritairement des hommes jeunes socialement isolés, en situation précaire ou de déclassement. L'idéologie est le carburant — l'aliénation sociale est le moteur. La prévention de la radicalisation passe par la reconstruction du lien social et de l'espoir économique.",
    evidence: "EXIT-Allemagne : sorties réussies combinant soutien matériel (emploi, logement) + déconstruction idéologique. The Walrus (2024) : les 'Active Clubs' canadiens recrutent via 'fitness et fraternité', exploitant l'isolement masculin. Project UPSTREAM Canada (2025) : prévention par inclusion sociale.",
    phase: 3,
  },
];

// ═══════════════════════════════════════════════════════════════
// CONSTANTES DE RÉFÉRENCE
// ═══════════════════════════════════════════════════════════════

export const CANADA_HOMICIDE_RATE = 2.0;       // homicides/100k (2024)
export const CANADA_PRISON_POP = 40;            // milliers détenus
export const CANADA_RECIDIVISM = 40;            // % récidive 2 ans
export const CANADA_RECRUITMENT_POOL = 150;     // milliers jeunes à risque
export const CANADA_FAR_RIGHT_EST = 10;         // milliers membres actifs estimés
export const CANADA_GANG_MEMBERS_EST = 7;       // milliers membres gangs de rue

export const CANADA_POLICE_BUDGET = 18;         // G$/an police (tous niveaux)
export const CANADA_PRISON_BUDGET = 5;          // G$/an prisons
export const CANADA_DRUG_MARKET = 45;           // G$/an marché drogues illicites

export const BASELINE_HOMICIDE = 2.0;
export const BASELINE_PRISON = 40;
export const BASELINE_RECIDIVISM = 40;
export const BASELINE_GANG = 7;
export const BASELINE_FAR_RIGHT = 10;
export const BASELINE_DRUG_MARKET = 45;

// ═══════════════════════════════════════════════════════════════
// PARAMÈTRES PAR DÉFAUT
// ═══════════════════════════════════════════════════════════════

export const DEFAULT_ORGANIZED_CRIME: OrganizedCrimeParams = {
  activePhase: 1,
  // Phase 1
  negotiateTruces: false,
  civilianCrisisTeams: false,
  civilianCrisisInvestment: 10,
  deescalationTraining: false,
  banDiscriminatoryStops: false,
  emergencyExitProgram: false,
  emergencyExitSlots: 50,
  communityViolenceInterrupters: false,
  interruptersCount: 20,
  // Phase 2
  massExitProgram: false,
  exitDurationYears: 3,
  exitSupportHousing: false,
  exitSupportEmployment: false,
  exitSupportTherapy: false,
  socialUrbanismInvestment: 0,
  socialUrbanismLibraries: false,
  socialUrbanismTransit: false,
  socialUrbanismSports: false,
  communityPolicing: false,
  communityPolicingLocalRecruit: false,
  unarmedPatrols: false,
  restorativeJusticeCircles: false,
  restorativeJusticeTraining: false,
  gunControlTightening: false,
  // Phase 3
  confiscateAssetsSocial: false,
  confiscatedAssetBudget: 0,
  cooperativeFormationSupport: false,
  cooperativeFormationBudget: 0,
  fullTimeSchools: false,
  fullTimeSchoolInvestment: 0,
  youthEmploymentGuarantee: false,
  youthEmploymentBudget: 0,
  decriminalizeDrugsPossession: false,
  drugRegulationFramework: false,
  progressiveTaxReform: false,
  wealthTaxRate: 0,
  ubiMonthlyAmount: 0,
  ubiTargetPct: 0,
  // Phase 4
  economicDemocracy: false,
  cooperativeGDPTarget: 0,
  policeUniversityEducation: false,
  policeElectedLocally: false,
  transformJusticeSystem: false,
  prisonAsLastResort: false,
  mediaOwnershipCap: false,
  mediaLiteracyUniversal: false,
  internationalCooperation: false,
  internationalTaxHarmonization: false,
  // Anti-extrême droite
  exitFarRightProgram: false,
  exitFarRightBudget: 0,
  farRightPreventionEducation: false,
  farRightPreventionBudget: 0,
  infiltrateRecruitmentNetworks: false,
  banParamilitaryOrgs: false,
  communityResilienceProgram: false,
  counterSpeechCampaign: false,
  deplatformHateContent: false,
  supportTargetedCommunities: false,
  // Gestion des risques
  riskMitigationBudget: 0,
  adaptiveEvaluation: false,
  whistleblowerProtection: false,
  antiCorruptionEnforcement: false,
};

// ═══════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}
function round(n: number, d = 2): number {
  return Math.round(n * 10 ** d) / 10 ** d;
}

// ═══════════════════════════════════════════════════════════════
// MOTEUR DE SIMULATION
// ═══════════════════════════════════════════════════════════════

export function simulateOrganizedCrime(p: OrganizedCrimeParams): OrganizedCrimeOutput {
  const phase = p.activePhase;

  // ═══ PHASE 1 : URGENCE ═══
  let homicideRate = BASELINE_HOMICIDE;
  let gangReduction = 0;
  let policeTrustMod = 0;
  let phase1Progress = 0;
  const phase1Active =
    p.negotiateTruces || p.civilianCrisisTeams || p.emergencyExitProgram ||
    p.communityViolenceInterrupters || p.banDiscriminatoryStops || p.deescalationTraining;

  if (phase >= 1 && phase1Active) {
    // Trêves : impact documenté (Cure Violence : -40% homicides dans zones ciblées)
    if (p.negotiateTruces) {
      homicideRate -= BASELINE_HOMICIDE * 0.30;
      gangReduction += 10;
      policeTrustMod += 10;
      phase1Progress += 25;
    }
    // Équipes civiles (CAHOOTS : détourne 20% des appels)
    if (p.civilianCrisisTeams) {
      homicideRate -= BASELINE_HOMICIDE * 0.08 * (p.civilianCrisisInvestment / 50);
      policeTrustMod += 12;
      phase1Progress += 20;
    }
    // Interrupteurs de violence (travailleurs de rue)
    if (p.communityViolenceInterrupters) {
      const effectiveness = clamp(p.interruptersCount / 100, 0.1, 0.5);
      homicideRate -= BASELINE_HOMICIDE * 0.25 * effectiveness;
      gangReduction += 8 * effectiveness;
      policeTrustMod += 8 * effectiveness;
      phase1Progress += 20;
    }
    // Désescalade policière
    if (p.deescalationTraining) {
      policeTrustMod += 8;
      phase1Progress += 10;
    }
    if (p.banDiscriminatoryStops) {
      policeTrustMod += 15;
      phase1Progress += 10;
    }
    // Sortie d'urgence
    if (p.emergencyExitProgram) {
      gangReduction += p.emergencyExitSlots / BASELINE_GANG * 100 * 0.3;
      phase1Progress += 15;
    }
    phase1Progress = clamp(phase1Progress, 0, 100);
    homicideRate = round(Math.max(0.5, homicideRate));
  }

  // ═══ PHASE 2 : STABILISATION ═══
  let prisonPop = BASELINE_PRISON;
  let recidivism = BASELINE_RECIDIVISM;
  let phase2Progress = 0;
  const phase2Active =
    p.massExitProgram || p.socialUrbanismInvestment > 0 || p.communityPolicing ||
    p.restorativeJusticeCircles || p.gunControlTightening;

  if (phase >= 2 && phase2Active) {
    // Exit massif
    if (p.massExitProgram) {
      const exitSuccessRate = 0.95; // 95% succès (EXIT-Deutschland >97%)
      gangReduction += 25 * (p.exitSupportEmployment ? 1.5 : 1) * exitSuccessRate;
      recidivism -= 15;
      prisonPop -= BASELINE_PRISON * 0.12;
      // Logement + thérapie augmentent la rétention
      if (p.exitSupportHousing) gangReduction += 5;
      if (p.exitSupportTherapy) recidivism -= 5;
      phase2Progress += 30;
    }
    // Social urbanism (Medellín : -95% homicides sur 20 ans)
    if (p.socialUrbanismInvestment > 0) {
      const impact = clamp(p.socialUrbanismInvestment / 2, 0.02, 0.40);
      homicideRate = round(Math.max(0.8, homicideRate * (1 - impact * 0.7)));
      gangReduction += impact * 100 * 0.25;
      policeTrustMod += impact * 60;
      if (p.socialUrbanismLibraries) phase2Progress += 10;
      if (p.socialUrbanismTransit) phase2Progress += 8;
      if (p.socialUrbanismSports) phase2Progress += 8;
      phase2Progress += Math.round(p.socialUrbanismInvestment * 5);
    }
    // Police communautaire
    if (p.communityPolicing) {
      policeTrustMod += 20;
      if (p.communityPolicingLocalRecruit) policeTrustMod += 10;
      if (p.unarmedPatrols) policeTrustMod += 5;
      phase2Progress += 15;
    }
    // Justice réparatrice (Jerry Lee : -20% récidive)
    if (p.restorativeJusticeCircles) {
      recidivism -= 20;
      prisonPop -= BASELINE_PRISON * 0.15;
      policeTrustMod += 10;
      if (p.restorativeJusticeTraining) phase2Progress += 5;
      phase2Progress += 20;
    }
    if (p.gunControlTightening) {
      homicideRate -= BASELINE_HOMICIDE * 0.15;
      phase2Progress += 10;
    }
    phase2Progress = clamp(phase2Progress, 0, 100);
  }

  // ═══ PHASE 3 : TRANSFORMATION ═══
  let drugMarket = BASELINE_DRUG_MARKET;
  let phase3Progress = 0;
  const phase3Active =
    p.confiscateAssetsSocial || p.cooperativeFormationSupport || p.fullTimeSchools ||
    p.youthEmploymentGuarantee || p.decriminalizeDrugsPossession || p.progressiveTaxReform ||
    p.ubiMonthlyAmount > 0;

  if (phase >= 3 && phase3Active) {
    // Confiscation → coopératives (Libera Terra : centaines de propriétés, milliers d'hectares)
    if (p.confiscateAssetsSocial && p.confiscatedAssetBudget > 0) {
      const hectares = p.confiscatedAssetBudget * 500;
      gangReduction += Math.min(10, hectares / 5000 * 5);
      if (p.cooperativeFormationSupport) gangReduction += 5;
      phase3Progress += 15;
    }
    // Coopératives
    if (p.cooperativeFormationSupport) {
      const jobsCreated = p.cooperativeFormationBudget * 20;
      gangReduction += Math.min(10, jobsCreated / 200 * 5);
      policeTrustMod += 5;
      phase3Progress += 15;
    }
    // Écoles temps plein
    if (p.fullTimeSchools && p.fullTimeSchoolInvestment > 0) {
      gangReduction += clamp(p.fullTimeSchoolInvestment * 3, 1, 15);
      phase3Progress += 20;
    }
    // Garantie emploi jeunes
    if (p.youthEmploymentGuarantee) {
      gangReduction += clamp(p.youthEmploymentBudget * 8, 2, 20);
      phase3Progress += 15;
    }
    // Décriminalisation drogues (Portugal : overdoses ÷ 4)
    if (p.decriminalizeDrugsPossession) {
      drugMarket -= BASELINE_DRUG_MARKET * 0.30;
      prisonPop -= BASELINE_PRISON * 0.20;
      homicideRate -= BASELINE_HOMICIDE * 0.10;
      phase3Progress += 15;
    }
    if (p.drugRegulationFramework) {
      drugMarket -= BASELINE_DRUG_MARKET * 0.45;
      gangReduction += 15;
      phase3Progress += 15;
    }
    // Réforme fiscale
    if (p.progressiveTaxReform) {
      gangReduction += 3;
      phase3Progress += 5;
    }
    // UBI
    if (p.ubiMonthlyAmount > 0) {
      const ubiImpact = clamp((p.ubiMonthlyAmount / 2500) * (p.ubiTargetPct / 100), 0.01, 0.35);
      gangReduction += round(ubiImpact * 25);
      recidivism -= round(ubiImpact * 12);
      drugMarket -= BASELINE_DRUG_MARKET * ubiImpact * 0.3;
      phase3Progress += Math.round(ubiImpact * 30);
    }
    phase3Progress = clamp(phase3Progress, 0, 100);
  }

  // ═══ PHASE 4 : CONSOLIDATION ═══
  let phase4Progress = 0;
  const phase4Active =
    p.economicDemocracy || p.policeUniversityEducation || p.transformJusticeSystem ||
    p.mediaOwnershipCap || p.internationalCooperation;

  if (phase >= 4 && phase4Active) {
    if (p.economicDemocracy) {
      gangReduction += clamp(p.cooperativeGDPTarget / 2, 3, 20);
      phase4Progress += 25;
    }
    if (p.policeUniversityEducation) {
      policeTrustMod += 15;
      phase4Progress += 15;
    }
    if (p.policeElectedLocally) {
      policeTrustMod += 10;
      phase4Progress += 10;
    }
    if (p.transformJusticeSystem) {
      recidivism -= 20;
      prisonPop -= BASELINE_PRISON * 0.5;
      policeTrustMod += 10;
      phase4Progress += 20;
    }
    if (p.prisonAsLastResort) {
      prisonPop -= BASELINE_PRISON * 0.3;
      phase4Progress += 10;
    }
    if (p.mediaOwnershipCap) phase4Progress += 5;
    if (p.mediaLiteracyUniversal) phase4Progress += 5;
    if (p.internationalCooperation) {
      drugMarket -= BASELINE_DRUG_MARKET * 0.2;
      gangReduction += 5;
      phase4Progress += 5;
    }
    if (p.internationalTaxHarmonization) phase4Progress += 5;
    phase4Progress = clamp(phase4Progress, 0, 100);
  }

  // ═══ ANTI-EXTRÊME DROITE ═══
  let farRightReduction = 0;

  if (p.exitFarRightProgram && p.exitFarRightBudget > 0) {
    const exits = p.exitFarRightBudget * 3;
    farRightReduction += clamp(exits / BASELINE_FAR_RIGHT * 100, 2, 30);
  }
  if (p.farRightPreventionEducation) {
    farRightReduction += 12;
  }
  if (p.infiltrateRecruitmentNetworks) {
    farRightReduction += 10;
  }
  if (p.banParamilitaryOrgs) {
    farRightReduction += 15;
  }
  if (p.communityResilienceProgram) {
    farRightReduction += 8;
  }
  if (p.counterSpeechCampaign) {
    farRightReduction += 5;
  }
  if (p.deplatformHateContent) {
    farRightReduction += 7;
  }
  if (p.supportTargetedCommunities) {
    farRightReduction += 5;
  }
  farRightReduction = clamp(farRightReduction, 0, 90);

  // ═══ FINANCES ═══
  const totalStrategyCost = round(
    // Phase 1
    (p.civilianCrisisTeams ? 0.02 : 0) +
    (p.emergencyExitProgram ? 0.015 : 0) +
    (p.communityViolenceInterrupters ? p.interruptersCount * 0.001 : 0) +
    // Phase 2
    (p.massExitProgram ? 0.15 : 0) +
    (p.socialUrbanismInvestment || 0) +
    (p.communityPolicing ? 0.05 : 0) +
    (p.restorativeJusticeCircles ? 0.03 : 0) +
    // Phase 3
    (p.confiscateAssetsSocial ? 0.02 : 0) +
    (p.cooperativeFormationBudget ? p.cooperativeFormationBudget / 1000 : 0) +
    (p.fullTimeSchoolInvestment || 0) +
    (p.youthEmploymentBudget || 0) +
    (p.progressiveTaxReform ? 0.01 : 0) +
    // UBI
    (p.ubiMonthlyAmount > 0
      ? p.ubiMonthlyAmount * 12 * 30 * (p.ubiTargetPct / 100) / 1e6
      : 0) +
    // Anti-extrême droite
    (p.exitFarRightBudget ? p.exitFarRightBudget / 1000 : 0) +
    (p.farRightPreventionBudget ? p.farRightPreventionBudget / 1000 : 0) +
    // Risques
    (p.riskMitigationBudget || 0) +
    (p.antiCorruptionEnforcement ? 0.05 : 0),
    2
  );

  // Économies sur répression
  const policeSavings = round(
    (p.civilianCrisisTeams ? CANADA_POLICE_BUDGET * 0.05 : 0) +
    (p.deescalationTraining ? CANADA_POLICE_BUDGET * 0.02 : 0) +
    (p.communityPolicing ? CANADA_POLICE_BUDGET * 0.03 : 0) +
    (phase >= 3 ? CANADA_POLICE_BUDGET * 0.08 : 0),
    2
  );
  const prisonSavings = round(
    (p.restorativeJusticeCircles ? CANADA_PRISON_BUDGET * 0.15 : 0) +
    (p.decriminalizeDrugsPossession ? CANADA_PRISON_BUDGET * 0.2 : 0) +
    (p.transformJusticeSystem ? CANADA_PRISON_BUDGET * 0.5 : 0) +
    (p.prisonAsLastResort ? CANADA_PRISON_BUDGET * 0.3 : 0),
    2
  );
  const repressionCostSaved = round(policeSavings + prisonSavings, 2);
  const netSocietalBenefit = round(repressionCostSaved - totalStrategyCost, 2);

  // ═══ SCORES ═══
  const economicInclusionScore = clamp(Math.round(
    30 +
    (p.socialUrbanismInvestment > 0 ? 15 : 0) +
    (p.cooperativeFormationSupport ? 20 : 0) +
    (p.youthEmploymentGuarantee ? 20 : 0) +
    (p.ubiMonthlyAmount > 1500 ? 10 : p.ubiMonthlyAmount > 500 ? 5 : 0) +
    (p.fullTimeSchools ? 10 : 0)
  ), 0, 100);

  const policeTrustScore = clamp(Math.round(
    35 + policeTrustMod
  ), 0, 100);

  const drugMarketShrinkage = clamp(Math.round(
    (1 - drugMarket / BASELINE_DRUG_MARKET) * 100
  ), 0, 95);

  // ═══ RISQUES ═══
  const gangReductionClamped = clamp(gangReduction, 0, 98);

  // Résistance armée : inversement proportionnelle aux offres de sortie
  const armedResistanceRisk = clamp(Math.round(
    70 -
    (p.negotiateTruces ? 20 : 0) -
    (p.emergencyExitProgram ? 15 : 0) -
    (p.massExitProgram ? 20 : 0) -
    (p.youthEmploymentGuarantee ? 10 : 0) -
    (p.riskMitigationBudget > 0.5 ? 10 : 0)
  ), 5, 90);

  // Capture politique : inversement proportionnelle à transparence
  const politicalCaptureRisk = clamp(Math.round(
    50 -
    (p.antiCorruptionEnforcement ? 20 : 0) -
    (p.whistleblowerProtection ? 15 : 0) -
    (p.adaptiveEvaluation ? 10 : 0) -
    (p.mediaOwnershipCap ? 15 : 0)
  ), 5, 85);

  // Backlash autoritaire
  const authoritarianBacklashRisk = clamp(Math.round(
    40 -
    (p.communityResilienceProgram ? 15 : 0) -
    (p.counterSpeechCampaign ? 8 : 0) -
    (p.farRightPreventionEducation ? 15 : 0) -
    (p.mediaLiteracyUniversal ? 12 : 0)
  ), 5, 80);

  // Corruption
  const corruptionRisk = clamp(Math.round(
    55 -
    (p.antiCorruptionEnforcement ? 25 : 0) -
    (p.whistleblowerProtection ? 15 : 0) -
    (p.adaptiveEvaluation ? 10 : 0) -
    (p.confiscateAssetsSocial ? 5 : 0)
  ), 5, 85);

  // Probabilité d'échec global
  const failureProbability = clamp(Math.round(
    (armedResistanceRisk * 0.3 +
      politicalCaptureRisk * 0.2 +
      authoritarianBacklashRisk * 0.25 +
      corruptionRisk * 0.25) -
    (p.adaptiveEvaluation ? 15 : 0) -
    (p.riskMitigationBudget > 1 ? 10 : 0)
  ), 5, 90);

  // ═══ OUTPUT ═══
  return {
    homicideRate: round(homicideRate, 1),
    gangMembershipReduction: gangReductionClamped,
    prisonPopulation: round(prisonPop),
    recidivismRate: clamp(round(recidivism), 5, BASELINE_RECIDIVISM),
    economicInclusionScore,
    policeTrustScore,
    farRightMembershipReduction: farRightReduction,
    atRiskYouthReached: round(
      (p.fullTimeSchools ? 200 : 0) +
      (p.youthEmploymentGuarantee ? 300 : 0) +
      (p.emergencyExitProgram ? p.emergencyExitSlots * 2 : 0) +
      (p.farRightPreventionEducation ? 100 : 0)
    ),
    totalStrategyCost,
    repressionCostSaved,
    drugMarketShrinkage,
    netSocietalBenefit,
    phase1Progress,
    phase2Progress,
    phase3Progress,
    phase4Progress,
    armedResistanceRisk,
    politicalCaptureRisk,
    authoritarianBacklashRisk,
    corruptionRisk,
    failureProbability,
    myths: ORGANIZED_CRIME_MYTHS,
  };
}
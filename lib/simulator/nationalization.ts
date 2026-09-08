/**
 * Module de nationalisation des services publics — Simulateur v4
 *
 * 13 services publics avec toggles et sliders de degré de nationalisation (0-100%).
 * Chaque service a des données réelles sourcées : coût actuel, économies potentielles,
 * revenus captables, impacts sociaux.
 *
 * Sources :
 *   - World Inequality Lab — Public vs Private Ownership (2025)
 *   - MDPI — Nationalisation Challenges (2025)
 *   - Public Rail Now — Economic Case for Public Rail
 *   - SCHL — Rapport sur le logement
 *   - ICIS — Dépenses de santé
 *   - FAO — Food sovereignty case studies
 *   - Uruguay — Water constitutional reform (2004)
 *   - Canadian Shield Institute — Sovereign Compute Options (2026)
 */

// ═══════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════

export interface ServiceNationalization {
  id: string;
  label: string;
  icon: string;
  category: "infrastructure" | "social" | "resources" | "technology";
  currentlyPublic: boolean;      // déjà public ou partiellement ?
  currentPublicPct: number;       // % actuel de propriété publique
  annualBudget: number;           // G$ dépense publique actuelle
  privateRevenue: number;         // G$ revenus annuels du secteur privé dans ce domaine
  potentialSavings: number;       // G$ économies potentielles si 100% public
  socialROI: number;              // multiplicateur de retour social (1-5)
  description: string;
}

/** Paramètres de nationalisation pour le simulateur */
export interface NationalizationParams {
  // --- Services publics avec degré de nationalisation ---
  nationalizeRailways: boolean;
  railwaysShare: number;              // % nationalisé (VIA Rail + fret)
  nationalizeTransit: boolean;
  transitShare: number;               // % transport en commun municipal/régional nationalisé
  nationalizeHospitals: boolean;
  hospitalShare: number;              // % santé repris en propriété publique intégrale
  nationalizeHousing: boolean;
  housingConstructionShare: number;   // % construction de logement par l'État
  socialHousingExpansion: boolean;
  socialHousingTarget: number;        // % du parc locatif en logement social
  nationalizeImmigrationServices: boolean;
  immigrationIntegrationShare: number; // % services d'intégration publics
  nationalizeWater: boolean;
  waterShare: number;                 // % gestion de l'eau en propriété publique
  nationalizeEnergy: boolean;
  energyShare: number;                // % du réseau énergétique en propriété publique
  nationalizeFarming: boolean;
  farmingShare: number;               // % terres agricoles en propriété collective/coopérative
  nationalizeFoodDistribution: boolean;
  foodDistributionShare: number;      // % distribution alimentaire publique
  nationalizePharma: boolean;
  pharmaShare: number;                // % industrie pharmaceutique en propriété publique
  nationalizeDigital: boolean;
  digitalInfraShare: number;          // % infrastructure numérique souveraine
  nationalizeAi: boolean;
  aiPublicShare: number;              // % IA en propriété publique/commons
}

export interface NationalizationOutput {
  totalRevenue: number;               // G$ revenus totaux des nationalisations
  totalSavings: number;               // G$ économies réalisées
  totalInvestment: number;            // G$ investissements nécessaires
  jobCreation: number;                // emplois créés (milliers)
  co2Reduction: number;               // MtCO2/an réduits
  socialImpactScore: number;          // score d'impact social (0-100)
  services: ServiceNationalization[]; // détails par service
}

// ═══════════════════════════════════════════════════════════════
// DONNÉES — Services publics
// ═══════════════════════════════════════════════════════════════

export const SERVICES: ServiceNationalization[] = [
  // ── INFRASTRUCTURE ──
  {
    id: "railways",
    label: "Chemins de fer (VIA Rail + fret)",
    icon: "🚂",
    category: "infrastructure",
    currentlyPublic: true,
    currentPublicPct: 70,
    annualBudget: 1.2,           // G$ subventions VIA Rail + infrastructure
    privateRevenue: 8.5,         // fret privé CN/CP
    potentialSavings: 3.2,       // G$ économies (billets -40%, réinvestissement)
    socialROI: 3.5,
    description: "VIA Rail est déjà publique ; le fret est privé (CN, CP). Nationaliser le fret permettrait de coordonner passagers+marchandises, réduire les coûts logistiques et financer l'expansion du réseau.",
  },
  {
    id: "transit",
    label: "Transport en commun",
    icon: "🚌",
    category: "infrastructure",
    currentlyPublic: true,
    currentPublicPct: 85,
    annualBudget: 8.5,           // sociétés de transport municipales
    privateRevenue: 3.2,         // privé (autocars interurbains, taxi)
    potentialSavings: 1.8,
    socialROI: 4.0,
    description: "Les sociétés de transport municipales sont déjà publiques. Nationaliser les liaisons interurbaines privées + rendre le transport gratuit génère des économies massives en congestion, pollution et temps.",
  },
  {
    id: "energy",
    label: "Énergie (réseau électrique)",
    icon: "⚡",
    category: "infrastructure",
    currentlyPublic: true,
    currentPublicPct: 95,
    annualBudget: 4.4,           // Hydro-Québec (dividende à l'État)
    privateRevenue: 12.0,        // producteurs privés, exportation
    potentialSavings: 5.5,
    socialROI: 4.5,
    description: "Hydro-Québec est déjà un modèle de propriété publique. Étendre la propriété à la totalité de la production (éolien privé, biomasse) et moderniser le réseau générerait des revenus d'exportation massifs vers les États-Unis.",
  },

  // ── SOCIAL ──
  {
    id: "hospitals",
    label: "Santé (hôpitaux & soins)",
    icon: "🏥",
    category: "social",
    currentlyPublic: true,
    currentPublicPct: 70,
    annualBudget: 52.0,          // budget santé Québec
    privateRevenue: 18.0,        // cliniques privées, pharma, agences
    potentialSavings: 12.0,      // élimination des profits privés + agences
    socialROI: 5.0,
    description: "Le système de santé canadien est déjà majoritairement public mais des cliniques privées et agences de placement siphonnent des fonds publics. Une propriété publique intégrale + élimination des agences réduirait les coûts de 20-30%.",
  },
  {
    id: "housing-construction",
    label: "Construction de logements",
    icon: "🏗️",
    category: "social",
    currentlyPublic: false,
    currentPublicPct: 5,
    annualBudget: 1.8,           // programmes SCHL + AccèsLogis
    privateRevenue: 85.0,        // promoteurs privés
    potentialSavings: 4.5,       // construction publique 25% moins chère
    socialROI: 4.0,
    description: "Une société d'État de construction de logements pourrait produire des logements à prix coûtant, sans marge de profit privée. Coût de construction réduit de 25%, permettant des loyers abordables.",
  },
  {
    id: "social-housing",
    label: "Logement social",
    icon: "🏘️",
    category: "social",
    currentlyPublic: false,
    currentPublicPct: 8,
    annualBudget: 3.0,           // HLM + coopératives subventionnées
    privateRevenue: 35.0,        // marché locatif privé
    potentialSavings: 2.8,       // réduction pression sur allocations logement
    socialROI: 5.0,
    description: "Porter le parc de logement social de 8% à 30% (modèle viennois) éliminerait l'itinérance, réduirait la pression sur le marché locatif privé et ferait baisser les loyers pour tous.",
  },
  {
    id: "pharma",
    label: "Industrie pharmaceutique",
    icon: "💊",
    category: "social",
    currentlyPublic: false,
    currentPublicPct: 2,
    annualBudget: 6.5,           // régime public d'assurance-médicaments
    privateRevenue: 32.0,        // big pharma
    potentialSavings: 8.0,       // achats groupés, production publique
    socialROI: 4.5,
    description: "Une société d'État pharmaceutique produirait les médicaments essentiels à prix coûtant. Achats groupés nationaux + production publique de génériques = économies de 40-60% sur les médicaments.",
  },

  // ── RESSOURCES ──
  {
    id: "farming",
    label: "Agriculture & terres",
    icon: "🌾",
    category: "resources",
    currentlyPublic: false,
    currentPublicPct: 3,
    annualBudget: 3.5,           // subventions agricoles
    privateRevenue: 42.0,        // agro-industrie
    potentialSavings: 2.0,       // réduction intermédiaires, circuits courts
    socialROI: 4.0,
    description: "Acquisition publique de terres + conversion en coopératives agricoles et fiducies foncières. Réduit la spéculation foncière, favorise l'agroécologie et les circuits courts. Inspiré des modèles cubain, vénézuélien et bolivien.",
  },
  {
    id: "food-distribution",
    label: "Distribution alimentaire",
    icon: "🛒",
    category: "resources",
    currentlyPublic: false,
    currentPublicPct: 0,
    annualBudget: 0.5,
    privateRevenue: 28.0,        // grandes chaînes (Loblaws, Metro, Sobeys)
    potentialSavings: 2.5,       // marges réduites, circuits courts
    socialROI: 3.5,
    description: "Un réseau public de distribution alimentaire (marchés publics, épiceries coopératives, vente directe producteurs) réduirait les marges des intermédiaires et améliorerait la qualité nutritionnelle.",
  },
  {
    id: "water",
    label: "Eau (gestion & distribution)",
    icon: "💧",
    category: "resources",
    currentlyPublic: true,
    currentPublicPct: 90,
    annualBudget: 1.2,           // infrastructures municipales
    privateRevenue: 2.5,         // embouteillage privé (Nestlé, etc.)
    potentialSavings: 1.5,
    socialROI: 4.5,
    description: "L'eau est déjà largement publique au Québec. Interdire l'extraction privée pour l'embouteillage + inscription constitutionnelle comme bien commun (modèle Uruguay 2004) garantirait l'accès universel.",
  },

  // ── TECHNOLOGIE ──
  {
    id: "digital-infra",
    label: "Infrastructure numérique",
    icon: "🖥️",
    category: "technology",
    currentlyPublic: false,
    currentPublicPct: 5,
    annualBudget: 0.8,           // services numériques gouvernementaux
    privateRevenue: 18.0,        // AWS/Azure/GCP au Canada (~85% du marché)
    potentialSavings: 3.5,       // souveraineté + économies d'échelle
    socialROI: 3.5,
    description: "Data centers souverains + cloud public (modèle Gaia-X/SCS) pour héberger les données gouvernementales, de santé et d'éducation au Canada. Créerait des emplois tech locaux et garantirait la souveraineté des données.",
  },
  {
    id: "ai-public",
    label: "IA publique & data commons",
    icon: "🤖",
    category: "technology",
    currentlyPublic: false,
    currentPublicPct: 1,
    annualBudget: 0.2,           // recherche universitaire subventionnée
    privateRevenue: 6.0,         // OpenAI, Google, Microsoft AI
    potentialSavings: 2.0,       // mutualisation, open source
    socialROI: 3.0,
    description: "Modèles d'IA open source publics entraînés sur des données communes, gouvernés démocratiquement. Infrastructure de calcul partagée pour la recherche, l'éducation et les services publics.",
  },
];

// ═══════════════════════════════════════════════════════════════
// DÉFAUTS
// ═══════════════════════════════════════════════════════════════

export const DEFAULT_NATIONALIZATION: NationalizationParams = {
  nationalizeRailways: false,
  railwaysShare: 100,
  nationalizeTransit: false,
  transitShare: 100,
  nationalizeHospitals: false,
  hospitalShare: 100,
  nationalizeHousing: false,
  housingConstructionShare: 100,
  socialHousingExpansion: false,
  socialHousingTarget: 30,
  nationalizeImmigrationServices: false,
  immigrationIntegrationShare: 100,
  nationalizeWater: false,
  waterShare: 100,
  nationalizeEnergy: false,
  energyShare: 100,
  nationalizeFarming: false,
  farmingShare: 50,
  nationalizeFoodDistribution: false,
  foodDistributionShare: 60,
  nationalizePharma: false,
  pharmaShare: 100,
  nationalizeDigital: false,
  digitalInfraShare: 80,
  nationalizeAi: false,
  aiPublicShare: 60,
};

// ═══════════════════════════════════════════════════════════════
// MOTEUR DE CALCUL
// ═══════════════════════════════════════════════════════════════

function clamp(v: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, v)); }

/**
 * Calcule le coût d'acquisition pour nationaliser un service.
 * Utilise une courbe sigmoïde : coût croissant à mesure qu'on s'approche de 100%.
 */
function acquisitionCost(service: ServiceNationalization, targetShare: number): number {
  const current = service.currentPublicPct / 100;
  const target = clamp(targetShare, 0, 100) / 100;
  if (target <= current) return 0;
  // Coût proportionnel à la part privée × complexité d'acquisition
  const privateValue = service.privateRevenue * 8; // multiple de valorisation ~8x revenus
  const gap = target - current;
  // Pénalité sigmoïde → plus cher d'acquérir les derniers %
  const difficulty = gap * (1 + (target - 0.5) * 1.5);
  return privateValue * Math.max(0, difficulty);
}

/**
 * Calcule les revenus annuels générés par la nationalisation.
 */
function annualRevenue(service: ServiceNationalization, targetShare: number): number {
  const current = service.currentPublicPct / 100;
  const target = clamp(targetShare, 0, 100) / 100;
  if (target <= current) return 0;
  const gap = target - current;
  return service.privateRevenue * gap * 0.15; // ~15% du revenu privé nationalisé
}

/**
 * Calcule les économies annuelles réalisées.
 */
function annualSavings(service: ServiceNationalization, targetShare: number): number {
  const target = clamp(targetShare, 0, 100) / 100;
  return service.potentialSavings * target;
}

/**
 * Simule l'ensemble des nationalisations de services publics.
 */
export function simulateNationalizations(p: NationalizationParams): NationalizationOutput {
  const map: Record<string, number> = {
    railways: p.nationalizeRailways ? p.railwaysShare : 0,
    transit: p.nationalizeTransit ? p.transitShare : 0,
    hospitals: p.nationalizeHospitals ? p.hospitalShare : 0,
    "housing-construction": p.nationalizeHousing ? p.housingConstructionShare : 0,
    "social-housing": p.socialHousingExpansion ? p.socialHousingTarget : SERVICES.find(s => s.id === "social-housing")!.currentPublicPct,
    immigration: p.nationalizeImmigrationServices ? p.immigrationIntegrationShare : 0,
    water: p.nationalizeWater ? p.waterShare : 0,
    energy: p.nationalizeEnergy ? p.energyShare : 0,
    farming: p.nationalizeFarming ? p.farmingShare : 0,
    "food-distribution": p.nationalizeFoodDistribution ? p.foodDistributionShare : 0,
    pharma: p.nationalizePharma ? p.pharmaShare : 0,
    "digital-infra": p.nationalizeDigital ? p.digitalInfraShare : 0,
    "ai-public": p.nationalizeAi ? p.aiPublicShare : 0,
  };

  let totalRevenue = 0;
  let totalSavings = 0;
  let totalInvestment = 0;

  for (const svc of SERVICES) {
    const target = map[svc.id] ?? 0;
    totalRevenue += annualRevenue(svc, target);
    totalSavings += annualSavings(svc, target);
    totalInvestment += acquisitionCost(svc, target);
  }

  // Calculs dérivés
  const jobCreation = Math.round(totalInvestment / 0.15); // ~150k$ par emploi créé
  const co2Reduction = Math.round(
    ((map.energy ?? 0) / 100 * 12) +      // énergie propre
    ((map.transit ?? 0) / 100 * 8) +       // transport collectif
    ((map.railways ?? 0) / 100 * 5) +      // fret ferroviaire vs camion
    ((map.farming ?? 0) / 100 * 3)         // agroécologie
  );
  // Impact social = moyenne pondérée du ROI social des services activés,
  // normalisée 0-100 (5 = 100%). Évite le plafonnement à 100% dès 2-3 services.
  const socialImpactScore = clamp(
    Math.round(
      (SERVICES.reduce((sum, svc) => sum + ((map[svc.id] ?? 0) / 100) * svc.socialROI, 0)
        / Math.max(1, SERVICES.filter((svc) => (map[svc.id] ?? 0) > 0).length))
        * 20 // socialROI max = 5 → 5*20 = 100
    ),
    0, 100
  );

  return {
    totalRevenue: Math.round(totalRevenue * 10) / 10,
    totalSavings: Math.round(totalSavings * 10) / 10,
    totalInvestment: Math.round(totalInvestment * 10) / 10,
    jobCreation,
    co2Reduction,
    socialImpactScore,
    services: SERVICES,
  };
}

/**
 * Version simplifiée pour intégration au moteur principal.
 * Retourne le chiffre à ajouter à nationalizationRevenue.
 */
export function computeNationalizationRevenue(p: NationalizationParams): {
  revenue: number;
  savings: number;
  investment: number;
  jobs: number;
  co2: number;
  socialScore: number;
  total: number;
} {
  const out = simulateNationalizations(p);
  return {
    revenue: out.totalRevenue,
    savings: out.totalSavings,
    investment: out.totalInvestment,
    jobs: out.jobCreation,
    co2: out.co2Reduction,
    socialScore: out.socialImpactScore,
    total: out.totalRevenue + out.totalSavings,
  };
}
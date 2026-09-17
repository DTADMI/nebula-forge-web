// Module logement : fin de la rente locative, accès à la propriété, foncier public.
// Chiffres d'ordre de grandeur (Québec/Canada), à visée pédagogique.

export interface HousingParams {
  vacancyTaxEnabled: boolean;
  vacancyTaxRate: number;            // % de la valeur imposable des logements vacants
  progressiveMultiHomeTax: boolean;  // taxe progressive sur les 2e/3e logements
  multiHomeTaxRate: number;          // % par logement au-delà du 1er (résidence principale exonérée)
  tenantBuyoutEnabled: boolean;      // droit d'achat des locataires (rent-to-own)
  tenantBuyoutPct: number;           // % du loyer converti en épargne-logement
  landBankEnabled: boolean;          // fiducie foncière / banque foncière (CLT)
  requisitionEnabled: boolean;       // réquisition des logements vacants de longue durée
  preemptionEnabled: boolean;        // préemption publique des biens locatifs mis en vente
  referencePricesEnabled: boolean;   // prix de référence plafonnés
  publicRenovation: boolean;         // service public de rénovation
  publicConstruction: boolean;       // BTP public/coopératif autogéré
  socialHousingBuild: number;        // logements sociaux construits / an (milliers)
}

export interface HousingOutput {
  revenueRecovered: number;   // G$ récupérés / an (taxes + rente captée)
  vacantUnitsReturned: number; // logements vacants réaffectés (milliers)
  newSocialHousing: number;    // logements sociaux créés (milliers)
  affordabilityGainPct: number; // baisse moyenne des loyers
  tenantOwners: number;        // locataires devenus propriétaires (milliers)
  jobsCreated: number;         // emplois (rénovation + construction, milliers)
  co2Saved: number;            // Mt CO2 évités / an (rénovation)
}

export const DEFAULT_HOUSING: HousingParams = {
  vacancyTaxEnabled: false,
  vacancyTaxRate: 3,
  progressiveMultiHomeTax: false,
  multiHomeTaxRate: 1,
  tenantBuyoutEnabled: false,
  tenantBuyoutPct: 25,
  landBankEnabled: false,
  requisitionEnabled: false,
  preemptionEnabled: false,
  referencePricesEnabled: false,
  publicRenovation: false,
  publicConstruction: false,
  socialHousingBuild: 10,
};

// Constantes d'ordre de grandeur (Québec)
const VACANT_UNITS = 25;      // milliers de logements vacants (Montréal ~25k, Québec plus)
const RENT_REVENUE = 30;      // G$ de revenus locatifs bruts / an (approx.)
const RENO_JOBS_PER_G = 9;    // ~9k emplois par G$ investi en rénovation
const RENO_CO2_PER_G = 0.12;  // ~0.12 Mt CO2 évités par G$ investi en rénovation

export function simulateHousing(p: HousingParams): HousingOutput {
  let revenue = 0;
  let vacantReturned = 0;
  let newSocial = 0;
  let tenantOwners = 0;
  let jobs = 0;
  let co2 = 0;

  // 1. Taxe sur les logements vacants
  if (p.vacancyTaxEnabled) {
    // ~25k vacants × valeur moyenne ~300k$ × taux
    const taxable = VACANT_UNITS * 0.3; // G$ de valeur (25k × 300k$)
    revenue += taxable * (p.vacancyTaxRate / 100);
    vacantReturned += VACANT_UNITS * 0.5; // la moitié remise sur le marché
  }

  // 2. Taxe progressive sur les logements multiples
  if (p.progressiveMultiHomeTax) {
    // ~500k logements secondaires/locatifs au Québec, taxés progressivement
    const multiHomeCount = 500; // milliers
    const avgValue = 0.3; // G$ par logement
    revenue += (multiHomeCount * avgValue) * (p.multiHomeTaxRate / 100) * 1.5; // 1.5x pour progressivité
  }

  // 3. Droit d'achat des locataires (rent-to-own)
  if (p.tenantBuyoutEnabled) {
    const eligible = 200; // milliers de locataires de longue durée
    tenantOwners += eligible * 0.1; // 10% accèdent à la propriété sur 10 ans
    revenue += RENT_REVENUE * 0.05; // une partie de la rente est transformée en épargne, moins de rente extractive
  }

  // 4. Fiducie foncière / banque foncière
  if (p.landBankEnabled) {
    newSocial += p.socialHousingBuild * 0.5; // le foncier public accélère la construction sociale
    vacantReturned += 5;
  }

  // 5. Réquisition des vacants
  if (p.requisitionEnabled) {
    vacantReturned += VACANT_UNITS * 0.5;
    newSocial += VACANT_UNITS * 0.4;
  }

  // 6. Préemption publique
  if (p.preemptionEnabled) {
    newSocial += 3; // milliers/an réintégrés au parc public
  }

  // 7. Prix de référence plafonnés
  let affordability = 0;
  if (p.referencePricesEnabled) {
    affordability += 12; // baisse moyenne des loyers (%) si prix plafonnés
  }

  // 8. Service public de rénovation
  if (p.publicRenovation) {
    const inv = 5; // G$ / an
    jobs += inv * RENO_JOBS_PER_G;
    co2 += inv * RENO_CO2_PER_G;
    affordability += 2; // moins de précarité énergétique
  }

  // 9. BTP public/coopératif
  if (p.publicConstruction) {
    jobs += 20; // milliers d'emplois directs
    newSocial += p.socialHousingBuild * 0.6;
  }

  // Construction sociale de base
  newSocial += p.socialHousingBuild;
  jobs += p.socialHousingBuild * 0.1; // ~100 emplois par millier de logements
  affordability += Math.min(8, newSocial * 0.1); // plus de social = moins de pression sur les loyers

  return {
    revenueRecovered: Math.round(revenue * 10) / 10,
    vacantUnitsReturned: Math.round(vacantReturned),
    newSocialHousing: Math.round(newSocial),
    affordabilityGainPct: Math.round(affordability * 10) / 10,
    tenantOwners: Math.round(tenantOwners),
    jobsCreated: Math.round(jobs),
    co2Saved: Math.round(co2 * 10) / 10,
  };
}

export const HOUSING_STATS = [
  { icon: "🏚️", label: "25 000 logements vacants à Montréal", value: "70 % de hausse des loyers en 10 ans", source: "Statistique Canada" },
  { icon: "💰", label: "La rente locative", value: "un revenu sans travail prélevé sur les locataires", source: "Marx, Le Capital" },
  { icon: "🏢", label: "Coopératives suédoises (HSB)", value: "344 988 logements coopératifs", source: "HSB" },
  { icon: "🧾", label: "Empty Homes Tax (Vancouver)", value: "3 % de la valeur des logements vides", source: "Ville de Vancouver" },
  { icon: "🏗️", label: "Mondragon", value: "coopératives de construction autogérées", source: "Mondragon" },
];

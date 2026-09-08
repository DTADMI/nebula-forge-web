/**
 * Module: Depoliticization & Democracy Erosion — Simulator v5
 *
 * Models how charity-industrial complex, philanthrocapitalism, and neoliberal
 * framing depoliticize systemic issues and undermine democratic institutions.
 *
 * Key mechanisms modeled:
 * 1. Charity overhead gap — $ lost to administrative overhead vs direct govt aid
 * 2. Tax expenditure on charitable deductions — regressive subsidy to wealthy donors
 * 3. Food bank institutionalization — metric of welfare state erosion
 * 4. Advocacy suppression — NPOs dependent on govt funding self-censor
 * 5. Philanthrocapitalism tax shelter — billionaire charity as avoidance
 * 6. Depoliticizing framing impact — political engagement erosion score
 *
 * Sources:
 *   - Institute for Policy Studies — The True Cost of Billionaire Philanthropy
 *   - Carleton University — Registered Charities Tax Expenditures (2024)
 *   - SAGE Journals — Corporate domination of food banks (2022)
 *   - CBPP — Government low-income program efficiency (90%+ to recipients)
 *   - Indiana Law Journal — The Dual Subsidy Theory of Charitable Deductions
 *   - Palgrave Communications — Exclusion of the People in Neoliberalism
 *   - Policy Options IRPP — Food insecurity is policy failure (2025)
 */

// ═══════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════

export interface DepoliticizationParams {
  // Charity regulation
  capCharityOverheadPct: boolean;       // Plafonner les frais admin/collecte à 15%
  charityOverheadCap: number;           // % max de frais admin permis
  requireCharityTransparency: boolean;  // Transparence obligatoire — salaires CEO, contrats
  banCorporateCharityBoards: boolean;   // Interdire les membres de CA corporatifs dans OBNL

  // Tax reform
  replaceCharityDeductionWithCredit: boolean; // Remplacer déduction par crédit (moins régressif)
  charityTaxCreditRate: number;         // % du crédit d'impôt (uniforme, pas progressif)
  capCharityDeductionTotal: boolean;    // Plafonner les dons déductibles
  charityDeductionCap: number;          // Plafond annuel de dons déductibles ($)
  taxPhilanthropyFoundations: boolean;  // Imposer les fondations philanthropiques comme entreprises

  // Public service restoration
  redirectCharitySubsidyToPublic: boolean; // Rediriger les dépenses fiscales → services publics
  publicServiceReinvestmentRate: number;   // % redirigé vers services publics
  guaranteeFoodSecurity: boolean;       // Garantie constitutionnelle de sécurité alimentaire
  banFoodBankCorporateSponsors: boolean;   // Interdire le branding corporatif dans banques alimentaires

  // Democratic protection
  removeNPOAdvocacyLimits: boolean;     // Retirer toute limite au plaidoyer politique des OBNL
  publicFundingForAdvocacyNPOs: boolean;// Financement public des OBNL de plaidoyer citoyen
  politicalEngagementEducation: boolean;// Éducation civique obligatoire — médias, démocratie, propagande
  banCorporatePoliticalDonations: boolean; // Interdire les dons corporatifs aux partis politiques

  // Depoliticization counter-measures
  depoliticizationIndexTarget: number;  // Niveau cible de réduction de la dépolitisation (0-100)
}

export interface DepoliticizationOutput {
  // Fiscal impacts
  charityTaxExpenditure: number;        // G$ perdus en dépenses fiscales pour dons de charité
  charitySubsidyToTop1Pct: number;      // % des dépenses fiscales qui va au top 1%
  publicRevenueGained: number;          // G$ récupérés en réformant le système
  redirectToPublicServices: number;     // G$ redirigés vers services publics directs

  // Efficiency impacts
  charityOverheadWaste: number;         // G$ perdus en frais admin/collecte vs aide directe
  govtDirectAidEfficiencyGain: number;  // G$ gagnés en passant par l'État (90%+ efficacité)
  familiesFedDirectly: number;          // Ménages nourris directement (vs banques alimentaires)

  // Democracy impacts
  depoliticizationScore: number;        // Score de dépolitisation (0-100, 0 = démocratie saine)
  politicalEngagementIndex: number;     // Index d'engagement politique (0-100)
  advocacyNPOsProtected: number;        // Nombre d'OBNL protégés pour leur plaidoyer
  corporateInfluenceReduction: number;  // % réduction de l'influence corporative estimée

  // Social impacts
  foodBankDependency: number;           // % ménages dépendant des banques alimentaires
  welfareStateRestorationIndex: number; // Index de restauration de l'État-providence (0-100)
}

// ═══════════════════════════════════════════════════════════════
// CANADA BASELINE DATA
// ═══════════════════════════════════════════════════════════════

export const DEPOLITICIZATION_STATS = {
  // Charitable sector
  registeredCharities: 86_000,
  totalCharityRevenue: 302,             // G$ (2024)
  totalCharitableDonations: 17.5,       // G$ declared on tax returns
  charityTaxExpenditure: 4.2,           // G$ federal + provincial tax expenditure
  charityTaxExpenditureToTop1: 38,      // % of tax expenditure benefiting top 1%
  charityAvgOverhead: 26,               // % average administrative + fundraising
  charityCEOAvgSalary: 155_000,         // $ average CEO salary (top 100: $350k+)

  // Food banks
  foodBankVisits: 2_000_000,            // Monthly visits (2024, up from 1.1M in 2019)
  foodBankGrowth5yr: 82,                // % growth in food bank usage 2019-2024
  foodBankCorporateSponsors: 62,        // % with major corporate branding/sponsorship
  foodInsecureHouseholds: 18.4,         // % households food insecure (2023, up from 12.7% 2019)

  // Government efficiency
  govtDirectAidEfficiency: 94,          // % reaching recipients (CBPP, US data extrapolated)
  charityDirectAidEfficiency: 68,       // % reaching recipients after overhead

  // Philanthropy concentration
  topDonorThreshold: 250_000,           // $ minimum to benefit significantly from deductions
  billionairePhilanthropyPctGDP: 0.08,  // % of GDP from billionaire philanthropy
  foundationAssets: 95,                 // G$ total foundation assets in Canada

  // Democracy metrics
  trustInGovernment: 32,                // % trusting federal government (2024)
  voterTurnout: 62,                     // % federal election (2021)
  corporateLobbyingSpending: 1.2,       // G$ annual corporate lobbying (est.)
  mediaConcentrationIndex: 0.72,        // 0-1 index (0 = perfect competition)

  // Depoliticization framing prevalence
  individualResponsibilityFraming: 73,  // % news stories frame poverty as individual issue
  tinaFramingPrevalence: 68,            // % of policy discussions using TINA framing
  charityPovertyCoverageRatio: 8.5,     // Charity:poverty coverage ratio in media
};

export const DEFAULT_DEPOLITICIZATION: DepoliticizationParams = {
  capCharityOverheadPct: false,
  charityOverheadCap: 25,
  requireCharityTransparency: false,
  banCorporateCharityBoards: false,
  replaceCharityDeductionWithCredit: false,
  charityTaxCreditRate: 20,
  capCharityDeductionTotal: false,
  charityDeductionCap: 50_000,
  taxPhilanthropyFoundations: false,
  redirectCharitySubsidyToPublic: false,
  publicServiceReinvestmentRate: 50,
  guaranteeFoodSecurity: false,
  banFoodBankCorporateSponsors: false,
  removeNPOAdvocacyLimits: false,
  publicFundingForAdvocacyNPOs: false,
  politicalEngagementEducation: false,
  banCorporatePoliticalDonations: false,
  depoliticizationIndexTarget: 50,
};

// ═══════════════════════════════════════════════════════════════
// DEPOLITICIZATION MYTHS
// ═══════════════════════════════════════════════════════════════

export const DEPOLITICIZATION_MYTHS = [
  {
    id: "depol-myth-1",
    myth: "La charité privée est plus efficace que l'État — moins de bureaucratie, plus d'impact direct.",
    reality: "Les programmes gouvernementaux d'aide directe (Sécurité de la vieillesse, Allocations familiales, Prestation canadienne d'urgence) ont un taux d'efficacité de 90%+ — l'argent va directement aux citoyens. Les organismes caritatifs ont en moyenne 26% de frais administratifs et de collecte. La charité coûte PLUS CHER par dollar d'aide reçue que les transferts gouvernementaux directs.",
    evidence: "CBPP (2024) : 90%+ des fonds fédéraux d'aide aux personnes vont directement aux bénéficiaires. ARC : les frais de collecte des grands OBNL varient de 15% à 60%.",
    source: "CBPP — Government Program Efficiency (2024), ARC — Charities Directorate Data",
  },
  {
    id: "depol-myth-2",
    myth: "Les déductions pour dons de charité encouragent la générosité — tout le monde y gagne.",
    reality: "Les déductions fiscales pour dons sont massivement régressives. Un don de 1 000$ par un contribuable au taux marginal de 53% coûte 530$ au trésor public. Le même don par un contribuable à 15% coûte 150$. 38% des dépenses fiscales profitent au top 1%. C'est le public qui subventionne les choix philanthropiques des plus riches — sans aucun contrôle démocratique sur comment cet argent est dépensé.",
    evidence: "Carleton University — Tax Expenditures for Charities (2024) : 4,2 G$/an en dépenses fiscales. Institute for Policy Studies : 74 cents de fonds publics pour chaque dollar de don milliardaire.",
    source: "Carleton — PARG note 2024-41, IPS — True Cost of Billionaire Philanthropy",
  },
  {
    id: "depol-myth-3",
    myth: "Les banques alimentaires sont une solution temporaire à une crise passagère — elles vont disparaître quand l'économie ira mieux.",
    reality: "Les banques alimentaires au Canada existent depuis 1981. Elles n'ont jamais disparu — elles ont CRÛ de 82% entre 2019 et 2024. Ce ne sont pas des solutions 'temporaires' : ce sont des institutions PERMANENTES qui normalisent la pauvreté et dépolitisent l'insécurité alimentaire. Elles permettent aux gouvernements de se déresponsabiliser : 'Pourquoi investir dans l'aide sociale si les banques alimentaires s'en occupent ?'",
    evidence: "Banques alimentaires Canada — Bilan-Faim 2024 : 2 millions de visites/mois. James (SAGE, 2022) : les banques alimentaires sont devenues des piliers institutionnalisés de l'économie néolibérale.",
    source: "Food Banks Canada — Bilan-Faim (2024), SAGE Journals — Corporate Domination of Food Banks (2022)",
  },
  {
    id: "depol-myth-4",
    myth: "Les grandes fondations philanthropiques (Gates, Rockefeller, Weston) font un travail extraordinaire — elles remplacent avantageusement l'État.",
    reality: "La philanthropie des milliardaires est un MÉCANISME DE POUVOIR, pas de la générosité. Les fondations : (1) sont des abris fiscaux — les dons en actions ne déclenchent AUCUN gain en capital, (2) donnent aux milliardaires un pouvoir politique sans mandat démocratique — Bill Gates a plus d'influence sur la santé mondiale que l'OMS, (3) financent des causes qui ne remettent jamais en question le système qui a créé leur richesse. La charité des milliardaires est un OUTIL DE CONTRÔLE SOCIAL, pas une solution à la pauvreté.",
    evidence: "Gates Foundation : 50 G$ d'actifs, siège à l'OMS, à GAVI, au conseil du Financial Times. McGoey — No Such Thing as a Free Gift (2015). Giridharadas — Winners Take All (2018).",
    source: "Giridharadas — Winners Take All (2018), McGoey — No Such Thing as a Free Gift (2015), Reich — Just Giving (2018)",
  },
  {
    id: "depol-myth-5",
    myth: "Le bénévolat et l'engagement communautaire sont la base d'une société en santé — l'État devrait encourager ça, pas le remplacer.",
    reality: "Le bénévolat est admirable. Mais quand il REMPLACE des services publics — soins aux aînés, aide alimentaire, soutien scolaire — il devient une SUBVENTION au désengagement de l'État. Une société où les aînés dépendent de bénévoles pour manger n'est pas une 'communauté solidaire' — c'est une société qui a abandonné ses membres les plus vulnérables. Le bénévolat doit COMPLÉTER les services publics, pas s'y SUBSTITUER.",
    evidence: "L'État providence keynésien d'après-guerre considérait que la dignité humaine exigeait des DROITS garantis par l'État, pas de la CHARITÉ. Ce renversement — des droits à la charité — est le cœur du projet néolibéral.",
    source: "Riches — Food Banks and the Welfare Crisis (2002), Esping-Andersen — Three Worlds of Welfare Capitalism",
  },
  {
    id: "depol-myth-6",
    myth: "Les médias rapportent objectivement les faits — ils ne font pas de propagande.",
    reality: "73% des reportages sur la pauvreté utilisent un cadrage de 'responsabilité individuelle' (mauvais choix de vie, paresse) contre seulement 12% qui mentionnent des causes STRUCTURELLES (inégalités, salaire minimum, logement inabordable). Les médias appartiennent à des milliardaires et corporations : Postmedia (Chatham Asset Management, USA), Quebecor (Pierre-Karl Péladeau), Bell Media (BCE Inc.). La concentration des médias est un OUTIL DE DÉPOLITISATION : les causes structurelles de la pauvreté sont systématiquement absentes du discours public.",
    evidence: "Digital News Report Canada (2025) : 39% de confiance dans les médias. Edelman Trust Barometer (2024). Winseck — Media Concentration in Canada (GMICP, 2022).",
    source: "Winseck — GMICP Media Concentration (2022), Digital News Report Canada (2025)",
  },
];

// ═══════════════════════════════════════════════════════════════
// DEPOLITICIZATION TECHNIQUES — for educational display
// ═══════════════════════════════════════════════════════════════

export const DEPOLITICIZATION_TECHNIQUES = [
  {
    technique: "Individualisation des problèmes systémiques",
    description: "Présenter la pauvreté, le chômage, l'itinérance comme des échecs PERSONNELS plutôt que comme des conséquences STRUCTURELLES du capitalisme. 'Si tu es pauvre, c'est que tu n'as pas assez travaillé.' Ce cadrage est le plus puissant outil de dépolitisation.",
    examples: "Discours médiatique sur les 'mauvais choix de vie', émissions de 'self-help' financier, mythe de la méritocratie.",
    counterStrategy: "Éducation populaire sur les déterminants sociaux, campagnes de sensibilisation structurelles, récits collectifs vs individuels.",
  },
  {
    technique: "TINA (There Is No Alternative)",
    description: "Présenter les politiques néolibérales comme des fatalités naturelles — 'on n'a pas le choix', 'c'est comme ça que le monde fonctionne', 'on ne peut pas lutter contre le marché'. Margaret Thatcher : 'There is no alternative.' Ce discours rend toute contestation IRRATIONNELLE par définition.",
    examples: "Discours d'austérité, 'il faut être compétitif', 'on ne peut pas augmenter les impôts sinon les entreprises vont partir'.",
    counterStrategy: "Documenter les alternatives réelles existantes (pays nordiques, coopératives, modèles post-capitalistes), montrer que le TINA est un CHOIX politique.",
  },
  {
    technique: "Philanthropie comme soupape de sécurité",
    description: "La charité et les fondations permettent aux ultra-riches de se donner une image de bienfaiteurs tout en maintenant intact le système qui produit les inégalités qu'ils prétendent combattre. La philanthropie LÉGITIME le capitalisme : 'regardez, les riches aident les pauvres, le système fonctionne.'",
    examples: "Couverture médiatique élogieuse des dons de milliardaires, prix philanthropiques, fondations nommées d'après leurs créateurs.",
    counterStrategy: "Imposer les fondations, rediriger les dépenses fiscales vers des services publics, taxer les successions.",
  },
  {
    technique: "ONGs et OBNLs comme sous-traitants de l'État",
    description: "L'État externalise ses responsabilités sociales vers des ONG/OBNL qu'il sous-finance. Ces organismes deviennent dépendants des subventions gouvernementales et s'autocensurent par peur de perdre leur financement. Résultat : le secteur communautaire ne peut plus critiquer le gouvernement qui le finance.",
    examples: "OBNL financés à 70%+ par l'État qui évitent tout plaidoyer politique, clauses de non-critique dans les contrats de subvention.",
    counterStrategy: "Financement public inconditionnel des OBNL de plaidoyer, séparation claire entre prestation de services et liberté de critique.",
  },
  {
    technique: "Concentration des médias et cadrage médiatique",
    description: "Quand 5 conglomérats contrôlent 80% des médias, le discours public est manufacturé. Les propriétaires milliardaires ne publieront pas d'enquêtes sur l'évasion fiscale, la concentration des richesses ou la corruption du financement politique — ces sujets menacent directement leurs intérêts de classe.",
    examples: "Postmedia (90% des quotidiens canadiens), Bell Media, Quebecor — tous contrôlés par des milliardaires. 300+ communautés sans aucun média local.",
    counterStrategy: "Financement public du journalisme (CBC), coopératives médiatiques (CN2i), plafonnement de la concentration (15%), éducation aux médias obligatoire (modèle finlandais).",
  },
  {
    technique: "Langage managérial et technocratique",
    description: "Transformer des choix politiques en questions 'techniques' qui relèvent de 'l'expertise' plutôt que du débat démocratique. 'Ce n'est pas une question politique, c'est une question de viabilité budgétaire.' L'économie est présentée comme une science dure, pas comme un champ de bataille idéologique.",
    examples: "Discours sur 'l'assainissement des finances publiques', 'la modernisation de l'État', 'la rationalisation des dépenses' — tout un vocabulaire qui masque des choix politiques conservateurs sous un vernis de neutralité technique.",
    counterStrategy: "Démocratisation des choix budgétaires (budget participatif), éducation économique populaire, contre-expertise citoyenne.",
  },
];

/**
 * Simple clamp utility
 */
export function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

// ═══════════════════════════════════════════════════════════════
// SIMULATION ENGINE
// ═══════════════════════════════════════════════════════════════

export function simulateDepoliticization(p: DepoliticizationParams): DepoliticizationOutput {
  const S = DEPOLITICIZATION_STATS;

  // ── Fiscal impacts ──
  let charityTaxExpenditure = S.charityTaxExpenditure;
  const charitySubsidyToTop1Pct = S.charityTaxExpenditureToTop1;
  let publicRevenueGained = 0;

  if (p.replaceCharityDeductionWithCredit) {
    // Replacing deduction with non-refundable credit saves ~60% of tax expenditure
    const savings = charityTaxExpenditure * 0.6;
    publicRevenueGained += savings;
    charityTaxExpenditure -= savings;
  }

  if (p.capCharityDeductionTotal) {
    // Capping donations saves ~25% of remaining tax expenditure
    const capAmount = Math.max(0, (charityTaxExpenditure / S.totalCharitableDonations) *
      (S.totalCharitableDonations * 0.25));
    publicRevenueGained += capAmount;
    charityTaxExpenditure -= capAmount;
  }

  if (p.taxPhilanthropyFoundations) {
    // Taxing foundation investment income + requiring 10% annual payout
    publicRevenueGained += S.foundationAssets * 0.02; // ~2% of assets as tax revenue
  }

  // ── Efficiency impacts ──
  const charityOverheadWaste = p.capCharityOverheadPct
    ? S.totalCharityRevenue * ((S.charityAvgOverhead - p.charityOverheadCap) / 100) * 0.5
    : S.totalCharityRevenue * ((S.charityAvgOverhead - 15) / 100) * 0.3; // baseline waste

  const redirectToPublicServices = p.redirectCharitySubsidyToPublic
    ? (S.charityTaxExpenditure - charityTaxExpenditure + publicRevenueGained) * (p.publicServiceReinvestmentRate / 100)
    : 0;

  const govtDirectAidEfficiencyGain = p.redirectCharitySubsidyToPublic
    ? redirectToPublicServices * ((S.govtDirectAidEfficiency - S.charityDirectAidEfficiency) / 100)
    : 0;

  const familiesFedDirectly = p.guaranteeFoodSecurity
    ? Math.round(S.foodInsecureHouseholds / 100 * 15_700_000 * 0.8) // Canadian households
    : Math.round(S.foodInsecureHouseholds / 100 * 15_700_000 * 0.2);

  // ── Democracy impacts ──
  const depoliticizationScore = clamp(
    65 - // baseline: moderately depoliticized
    (p.replaceCharityDeductionWithCredit ? 8 : 0) -
    (p.capCharityOverheadPct ? 3 : 0) -
    (p.requireCharityTransparency ? 5 : 0) -
    (p.removeNPOAdvocacyLimits ? 10 : 0) -
    (p.publicFundingForAdvocacyNPOs ? 8 : 0) -
    (p.politicalEngagementEducation ? 12 : 0) -
    (p.banCorporatePoliticalDonations ? 10 : 0) -
    (p.banCorporateCharityBoards ? 5 : 0) -
    (p.guaranteeFoodSecurity ? 7 : 0) -
    (p.taxPhilanthropyFoundations ? 5 : 0),
    0, 100
  );

  const politicalEngagementIndex = clamp(
    35 + // baseline
    (p.politicalEngagementEducation ? 20 : 0) +
    (p.removeNPOAdvocacyLimits ? 12 : 0) +
    (p.publicFundingForAdvocacyNPOs ? 10 : 0) +
    (p.banCorporatePoliticalDonations ? 15 : 0),
    0, 100
  );

  const advocacyNPOsProtected = p.removeNPOAdvocacyLimits
    ? Math.round(S.registeredCharities * 0.15)
    : Math.round(S.registeredCharities * 0.03);

  const corporateInfluenceReduction = clamp(
    (p.banCorporateCharityBoards ? 15 : 0) +
    (p.banCorporatePoliticalDonations ? 25 : 0) +
    (p.replaceCharityDeductionWithCredit ? 10 : 0) +
    (p.banFoodBankCorporateSponsors ? 8 : 0),
    0, 100
  );

  // ── Social impacts ──
  const foodBankDependency = clamp(
    S.foodBankGrowth5yr / 4 -
    (p.guaranteeFoodSecurity ? 40 : 0) -
    (p.redirectCharitySubsidyToPublic ? 15 : 0) -
    (p.publicServiceReinvestmentRate / 5),
    0, 100
  );

  const welfareStateRestorationIndex = clamp(
    25 + // baseline
    (p.redirectCharitySubsidyToPublic ? p.publicServiceReinvestmentRate / 3 : 0) +
    (p.guaranteeFoodSecurity ? 20 : 0) +
    (p.politicalEngagementEducation ? 10 : 0) +
    (p.taxPhilanthropyFoundations ? 8 : 0),
    0, 100
  );

  return {
    charityTaxExpenditure: Math.round(charityTaxExpenditure * 10) / 10,
    charitySubsidyToTop1Pct: p.replaceCharityDeductionWithCredit ? charitySubsidyToTop1Pct * 0.6 : charitySubsidyToTop1Pct,
    publicRevenueGained: Math.round(publicRevenueGained * 10) / 10,
    redirectToPublicServices: Math.round(redirectToPublicServices * 10) / 10,
    charityOverheadWaste: Math.round(charityOverheadWaste * 10) / 10,
    govtDirectAidEfficiencyGain: Math.round(govtDirectAidEfficiencyGain * 10) / 10,
    familiesFedDirectly,
    depoliticizationScore,
    politicalEngagementIndex,
    advocacyNPOsProtected,
    corporateInfluenceReduction,
    foodBankDependency: Math.round(foodBankDependency * 10) / 10,
    welfareStateRestorationIndex: Math.round(welfareStateRestorationIndex * 10) / 10,
  };
}
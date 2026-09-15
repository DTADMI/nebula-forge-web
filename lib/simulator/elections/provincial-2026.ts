/**
 * Simulateur électoral - Élections provinciales du Québec, 5 octobre 2026.
 *
 * Cinq partis représentés : CAQ, PLQ, PQ, QS, PCQ.
 *
 * Les chiffres sont des estimations simplifiées construites à partir des
 * promesses publiques (cadres financiers, communiqués, couverture du Devoir /
 * de La Presse, août-septembre 2026). Ce sont des ordres de grandeur destinés
 * à comparer les effets, pas des prédictions exactes.
 */

import type { ElectionScenario, UserProfile } from "./types";
import { impact, qualitative } from "./types";

// ────────────────────────────────────────────────────────────────────────────
// AIDES DE CALCUL
// ────────────────────────────────────────────────────────────────────────────

/** Revenu brut par adulte. */
const perAdultIncome = (p: UserProfile) => p.householdIncome / Math.max(1, p.adults);

/** Barème d'exemption de base : économie d'impôt si l'exemption double. */
function basicExemptionSavings(p: UserProfile, oldExemption: number, newExemption: number, firstBracketRate: number): number {
  const a = perAdultIncome(p);
  const extra = newExemption - oldExemption;
  let perAdult = 0;
  if (a <= oldExemption) perAdult = 0;
  else if (a <= newExemption) perAdult = (a - oldExemption) * firstBracketRate;
  else perAdult = extra * firstBracketRate;
  return perAdult * p.adults;
}

/** Économie d'un plafonnement des hausses de loyer. */
function rentCapSavings(p: UserProfile, avoidedIncreasePct: number): number {
  if (p.housingStatus !== "renter") return 0;
  return p.monthlyHousingCost * 12 * avoidedIncreasePct;
}

// ────────────────────────────────────────────────────────────────────────────
// SCÉNARIO
// ────────────────────────────────────────────────────────────────────────────

export const PROVINCIAL_2026: ElectionScenario = {
  id: "provincial-2026",
  title: {
    fr: "Simulateur électoral provincial 2026",
    en: "2026 Provincial Election Simulator",
  },
  subtitle: {
    fr: "Comparez les programmes de la CAQ, du PLQ, du PQ, de QS et du PCQ pour l'élection du 5 octobre 2026, et voyez l'impact estimé sur votre portefeuille et votre quotidien.",
    en: "Compare the CAQ, PLQ, PQ, QS and PCQ platforms for the October 5, 2026 election, and see the estimated impact on your wallet and daily life.",
  },
  electionDate: { fr: "Scrutin : 5 octobre 2026", en: "Election: October 5, 2026" },
  jurisdiction: { fr: "Assemblée nationale du Québec", en: "National Assembly of Quebec" },
  disclaimer: {
    fr: "Estimations simplifiées basées sur les promesses publiques (août-septembre 2026). Les plateformes évoluent en campagne ; ces chiffres sont des ordres de grandeur pour comparer, pas des prédictions. Ce n'est pas un conseil financier.",
    en: "Simplified estimates based on public promises (August-September 2026). Platforms evolve during campaigns; these figures are orders of magnitude for comparison, not predictions. This is not financial advice.",
  },
  categories: [
    { id: "impots", label: { fr: "Impôts & pouvoir d'achat", en: "Taxes & purchasing power" }, icon: "💰" },
    { id: "logement", label: { fr: "Logement", en: "Housing" }, icon: "🏠" },
    { id: "sante", label: { fr: "Santé", en: "Health" }, icon: "🏥" },
    { id: "famille", label: { fr: "Famille & garde", en: "Family & childcare" }, icon: "👶" },
    { id: "transport", label: { fr: "Transport", en: "Transport" }, icon: "🚗" },
    { id: "energie", label: { fr: "Énergie & Hydro", en: "Energy & Hydro" }, icon: "⚡" },
    { id: "environnement", label: { fr: "Environnement", en: "Environment" }, icon: "🌿" },
    { id: "economie", label: { fr: "Économie & services publics", en: "Economy & public services" }, icon: "🏛️" },
    { id: "langue", label: { fr: "Langue & identité", en: "Language & identity" }, icon: "🗣️" },
  ],
  parties: [
    // ────────────────────────────────────────────── CAQ ──────────────────────
    {
      id: "caq",
      name: { fr: "Coalition avenir Québec (CAQ)", en: "Coalition Avenir Québec (CAQ)" },
      leader: { fr: "Christine Fréchette", en: "Christine Fréchette" },
      color: "#1e88e5",
      positioning: {
        fr: "Nationaliste, centre-droit : continuité du gouvernement sortant, priorité à l'économie et au « gros bon sens ».",
        en: "Nationalist, centre-right: continuity of the outgoing government, focused on the economy and common sense.",
      },
      tagline: { fr: "Avançons", en: "Let's move forward" },
      highlights: [
        { fr: "9,7 G$ de promesses sur 4-5 ans", en: "$9.7B in promises over 4-5 years" },
        { fr: "Détaxations (baisses d'impôt ciblées)", en: "Targeted tax cuts (détaxations)" },
        { fr: "Retour à l'équilibre budgétaire 2029-2030", en: "Balanced budget by 2029-2030" },
      ],
      measures: [
        {
          id: "detaxation",
          category: "impots",
          label: { fr: "Détaxation (baisses d'impôt ciblées)", en: "Détaxation (targeted tax cuts)" },
          description: {
            fr: "Poursuite des baisses d'impôt et des remboursements ciblés pour la classe moyenne, financés dans un cadre de 9,7 G$.",
            en: "Continuation of tax cuts and targeted rebates for the middle class, within a $9.7B framework.",
          },
          impact: (p) => {
            const middle = p.householdIncome >= 35_000 && p.householdIncome <= 120_000;
            const amount = middle ? 550 : p.householdIncome > 120_000 ? 250 : 200;
            return impact(amount, {
              fr: "Estimation : un allègement ciblé de quelques centaines de dollars par ménage de la classe moyenne. Montant exact selon le revenu.",
              en: "Estimate: a few hundred dollars in targeted relief per middle-class household. Exact amount depends on income.",
            }, "medium", 0, middle ? 900 : 500);
          },
        },
        {
          id: "hydro-freeze",
          category: "energie",
          label: { fr: "Plafonnement des tarifs d'Hydro-Québec", en: "Hydro-Québec rate cap" },
          description: {
            fr: "Maintien d'une hausse plafonnée des tarifs résidentiels d'électricité (autour de 3 %), plutôt qu'une indexation au marché.",
            en: "Keep residential electricity rate increases capped (around 3%), rather than market-indexed.",
          },
          impact: () => impact(180, {
            fr: "Un ménage type économise environ 100-250 $/an par rapport à une hausse non plafonnée.",
            en: "A typical household saves roughly $100-250/year versus an uncapped increase.",
          }, "low", 80, 300),
        },
        {
          id: "childcare",
          category: "famille",
          label: { fr: "Garderies à 10 $/jour (maintien et expansion)", en: "$10/day childcare (maintained and expanded)" },
          description: {
            fr: "Maintien du tarif unique de 10 $/jour et poursuite de la création de places subventionnées.",
            en: "Maintain the flat $10/day fee and keep creating subsidized spaces.",
          },
          impact: (p) => {
            const kids = p.childrenUnder5;
            if (kids === 0) return qualitative({
              fr: "Sans enfant de moins de 5 ans, pas d'impact direct.",
              en: "No direct impact if you have no child under 5.",
            });
            return impact(kids * 900, {
              fr: "Chaque enfant de moins de 5 ans en garderie subventionnée évite un tarif privé de ~30-50 $/jour. Économie estimée ~900 $/an/enfant.",
              en: "Each child under 5 in subsidized care avoids a ~$30-50/day private fee. Estimated saving ~$900/year/child.",
            }, "medium", kids * 500, kids * 1500);
          },
        },
        {
          id: "housing-supply",
          category: "logement",
          label: { fr: "Construction accélérée de logements", en: "Accelerated housing construction" },
          description: {
            fr: "Poursuite de l'objectif de centaines de milliers de logements, levée de barrières réglementaires et densification.",
            en: "Continue the goal of hundreds of thousands of homes, lifting regulatory barriers and densifying.",
          },
          impact: () => qualitative({
            fr: "Effet indirect et à long terme sur les loyers et les prix. Difficile à chiffrer à l'échelle d'un ménage.",
            en: "Indirect, long-term effect on rents and prices. Hard to quantify at the household level.",
          }),
        },
        {
          id: "health-plan",
          category: "sante",
          label: { fr: "Plan santé (accès et guichets de première ligne)", en: "Health plan (access and frontline clinics)" },
          description: {
            fr: "Maintien des guichets d'accès en première ligne (GAP) et recours au privé pour désengorger les listes d'attente.",
            en: "Keep frontline access counters (GAP) and use private clinics to cut wait lists.",
          },
          impact: () => qualitative({
            fr: "L'accès privé peut réduire l'attente pour celles et ceux qui peuvent payer, mais peut aussi introduire des frais d'utilisateur.",
            en: "Private access may cut wait times for those who can pay, but may also introduce user fees.",
          }),
        },
        {
          id: "transit",
          category: "transport",
          label: { fr: "Transport collectif (REM, métro, trains de banlieue)", en: "Public transit (REM, metro, commuter trains)" },
          description: {
            fr: "Poursuite du financement du REM, du métro de Montréal et des trains de banlieue.",
            en: "Continue funding the REM, the Montreal metro and commuter trains.",
          },
          impact: () => qualitative({
            fr: "Maintien des projets de transport en cours. Bénéfice diffus pour les usagers des bus, métros et trains, pas de gain direct en dollars.",
            en: "Maintains ongoing transit projects. Diffuse benefit for bus, metro and train riders, no direct dollar gain.",
          }),
        },
      ],
    },

    // ────────────────────────────────────────────── PLQ ─────────────────────
    {
      id: "plq",
      name: { fr: "Parti libéral du Québec (PLQ)", en: "Quebec Liberal Party (PLQ)" },
      leader: { fr: "Charles Milliard", en: "Charles Milliard" },
      color: "#d32f2f",
      positioning: {
        fr: "Fédéraliste, centre : croissance économique, efficacité de l'État et rattrapage en logement.",
        en: "Federalist, centre: economic growth, government efficiency and a housing catch-up.",
      },
      tagline: { fr: "L'ambition d'en faire plus", en: "The ambition to do more" },
      highlights: [
        { fr: "11,9 G$ de promesses sur 5 ans", en: "$11.9B in promises over 5 years" },
        { fr: "100 000 logements/an à terme", en: "100,000 homes/year eventually" },
        { fr: "Infrastructures municipales 4,4 % → 8 %", en: "Municipal infrastructure 4.4% → 8%" },
      ],
      measures: [
        {
          id: "income-tax-cut",
          category: "impots",
          label: { fr: "Baisse d'impôt pour la classe moyenne", en: "Middle-class income tax cut" },
          description: {
            fr: "Allègement fiscal ciblé pour les ménages à revenus moyens, dans un cadre financier dit « prudent ».",
            en: "Targeted tax relief for middle-income households, within a self-described prudent framework.",
          },
          impact: (p) => {
            const middle = p.householdIncome >= 40_000 && p.householdIncome <= 130_000;
            return impact(middle ? 650 : 300, {
              fr: "Un allègement d'environ 300-900 $/an pour les ménages à revenus moyens. Les hauts revenus y gagnent moins proportionnellement.",
              en: "Roughly $300-900/year for middle-income households. High earners gain proportionally less.",
            }, "low", 0, 1000);
          },
        },
        {
          id: "housing-100k",
          category: "logement",
          label: { fr: "100 000 logements par année", en: "100,000 homes per year" },
          description: {
            fr: "Objectif de 100 000 logements/an à terme, virage massif vers le préfabriqué et réduction des délais bureaucratiques.",
            en: "A target of 100,000 homes/year, a massive shift to prefabricated housing and shorter bureaucratic delays.",
          },
          impact: () => qualitative({
            fr: "Une offre beaucoup plus forte vise à détendre le marché locatif et les prix. Effet réel à moyen terme, difficile à chiffrer individuellement.",
            en: "Much stronger supply aims to cool rents and prices. Real medium-term effect, hard to quantify individually.",
          }),
        },
        {
          id: "cancel-detaxation",
          category: "impots",
          label: { fr: "Annulation de certaines détaxations de la CAQ", en: "Cancel some CAQ détaxations" },
          description: {
            fr: "Le PLQ mettrait fin à des remboursements de la CAQ (ex. fournitures scolaires) pour financer ses priorités.",
            en: "The PLQ would end some CAQ rebates (e.g. school supplies) to fund its priorities.",
          },
          impact: (p) => {
            const hasKids = p.childrenUnder5 > 0;
            return impact(hasKids ? -200 : -100, {
              fr: "Perte de certains remboursements ponctuels. Estimation : -100 à -250 $/an selon la composition du ménage.",
              en: "Loss of some one-off rebates. Estimate: -$100 to -$250/year depending on household composition.",
            }, "low", -250, 0);
          },
        },
        {
          id: "municipal-infra",
          category: "economie",
          label: { fr: "Plus de fonds pour les infrastructures municipales", en: "More funds for municipal infrastructure" },
          description: {
            fr: "Faire passer la part des municipalités dans le Plan québécois des infrastructures de 4,4 % à 8 %.",
            en: "Raise municipalities' share of the Quebec infrastructure plan from 4.4% to 8%.",
          },
          impact: () => qualitative({
            fr: "Routes, aqueducs et transports en commun mieux financés. Bénéfice diffus, pas de gain direct en dollars pour un ménage.",
            en: "Better-funded roads, water systems and transit. Diffuse benefit, no direct dollar gain for a household.",
          }),
        },
        {
          id: "growth-deregulation",
          category: "economie",
          label: { fr: "Réduire l'interventionnisme économique", en: "Reduce economic interventionism" },
          description: {
            fr: "Moins de réglementation et plus d'efficacité de l'État pour stimuler la croissance et la productivité.",
            en: "Less regulation and more state efficiency to boost growth and productivity.",
          },
          impact: () => qualitative({
            fr: "Vise à améliorer la croissance et les revenus à terme. Effet indirect, pas de gain immédiat chiffrable.",
            en: "Aims to improve growth and incomes over time. Indirect effect, no immediate quantifiable gain.",
          }),
        },
      ],
    },

    // ────────────────────────────────────────────── PQ ──────────────────────
    {
      id: "pq",
      name: { fr: "Parti Québécois (PQ)", en: "Parti Québécois (PQ)" },
      leader: { fr: "Paul St-Pierre Plamondon", en: "Paul St-Pierre Plamondon" },
      color: "#00a4a6",
      positioning: {
        fr: "Souverainiste, centre-gauche : recentrer l'État sur l'essentiel, défendre le français et l'accès à la propriété.",
        en: "Sovereignist, centre-left: refocus the state on essentials, defend French and home ownership.",
      },
      tagline: { fr: "Un Québec libre de ses choix", en: "A Quebec free to choose" },
      highlights: [
        { fr: "Grand ménage bureaucratique : 1,6 G$/an", en: "Bureaucracy cleanup: $1.6B/year" },
        { fr: "Plan d'accès à la propriété pour les jeunes familles", en: "Home ownership plan for young families" },
        { fr: "Réduction des seuils d'immigration", en: "Lower immigration thresholds" },
      ],
      measures: [
        {
          id: "first-home",
          category: "logement",
          label: { fr: "Aide aux premiers acheteurs", en: "First-time homebuyer help" },
          description: {
            fr: "Plan d'accès à la propriété : aide au premier achat pour les jeunes familles, en plus d'une offre accrue.",
            en: "Home ownership plan: help for first-time buyers and young families, plus more supply.",
          },
          impact: (p) => {
            const eligible = p.housingStatus === "renter" && p.age < 40 && p.householdIncome >= 45_000;
            if (!eligible) return qualitative({
              fr: "Pas d'impact direct si vous êtes déjà propriétaire, hors de la cible d'âge ou sous le seuil de revenu.",
              en: "No direct impact if you already own, are outside the target age, or below the income threshold.",
            });
            return impact(2200, {
              fr: "Aide au premier achat (souvent un coup de pouce à la mise de fonds). Équivalent annualisé ~1 500-3 000 $/an sur 10 ans. Montant exact selon le programme annoncé.",
              en: "First-buyer help (often a down-payment boost). Annualized equivalent ~$1,500-3,000/year over 10 years. Exact amount depends on the announced program.",
            }, "low", 1500, 3000);
          },
        },
        {
          id: "bureaucracy-cut",
          category: "economie",
          label: { fr: "Grand ménage bureaucratique", en: "Bureaucracy cleanup" },
          description: {
            fr: "Réduction de la masse salariale du secteur public de 2,5 % sur trois ans (1,6 G$/an), pour recentrer l'État.",
            en: "Cut the public-sector payroll by 2.5% over three years ($1.6B/year) to refocus the state.",
          },
          impact: () => qualitative({
            fr: "Peut ralentir certains services administratifs à court terme. Aucun gain direct en dollars pour les ménages.",
            en: "May slow some administrative services in the short term. No direct dollar gain for households.",
          }),
        },
        {
          id: "immigration-cut",
          glossary: "migration-surplus",
          category: "logement",
          label: { fr: "Réduction des seuils d'immigration", en: "Lower immigration thresholds" },
          description: {
            fr: "Réduire l'immigration permanente pour, selon le PQ, détendre la pression sur le logement et protéger le français.",
            en: "Reduce permanent immigration to, per the PQ, ease housing pressure and protect French.",
          },
          impact: () => qualitative({
            fr: "Effet sur les loyers et les prix débattu. Peut aussi aggraver la pénurie de main-d'œuvre dans la santé et la construction.",
            en: "Effect on rents and prices is debated. May also worsen labour shortages in health and construction.",
          }),
        },
        {
          id: "french-cegep",
          category: "langue",
          label: { fr: "Étendre la loi 101 au cégep", en: "Extend Bill 101 to CEGEP" },
          description: {
            fr: "Étendre la loi 101 aux cégeps et aux enfants des immigrants temporaires, pour renverser le déclin du français.",
            en: "Extend Bill 101 to CEGEPs and the children of temporary immigrants to reverse French decline.",
          },
          impact: () => qualitative({
            fr: "Changement symbolique et culturel. Pas d'impact financier direct sur votre ménage.",
            en: "Symbolic and cultural change. No direct financial impact on your household.",
          }),
        },
        {
          id: "environment-non-punitive",
          category: "environnement",
          label: { fr: "Écologie non punitive", en: "Non-punitive ecology" },
          description: {
            fr: "Plan environnement « lucide et pragmatique » : réduire le coût de la vie tout en améliorant la qualité de vie.",
            en: "A sober, pragmatic environmental plan: lower the cost of living while improving quality of life.",
          },
          impact: () => qualitative({
            fr: "Peu de nouvelles taxes carbone pour les ménages. Bénéfices diffus, pas de gain direct chiffrable.",
            en: "Few new carbon taxes for households. Diffuse benefits, no direct quantifiable gain.",
          }),
        },
        {
          id: "transit",
          category: "transport",
          label: { fr: "Transport collectif régional (bus, trains)", en: "Regional public transit (buses, trains)" },
          description: {
            fr: "Améliorer le transport collectif régional dans le cadre du plan environnement « non punitif ».",
            en: "Improve regional public transit as part of the non-punitive environmental plan.",
          },
          impact: () => qualitative({
            fr: "Soutien au transport collectif régional (bus, trains). Bénéfice diffus, pas de gain direct chiffrable.",
            en: "Support for regional transit (buses, trains). Diffuse benefit, no direct quantifiable gain.",
          }),
        },
      ],
    },

    // ────────────────────────────────────────────── QS ──────────────────────
    {
      id: "qs",
      name: { fr: "Québec solidaire (QS)", en: "Québec solidaire (QS)" },
      leader: { fr: "Ruba Ghazal", en: "Ruba Ghazal" },
      color: "#f47c20",
      positioning: {
        fr: "Gauche, écosocialiste et souverainiste : priorité au logement, à la santé publique et à la transition verte.",
        en: "Left, eco-socialist and sovereignist: housing, public health and the green transition first.",
      },
      tagline: { fr: "Les moyens de nos ambitions", en: "The means to match our ambitions" },
      highlights: [
        { fr: "Plafonnement des loyers", en: "Rent caps" },
        { fr: "25 000 à 50 000 logements sociaux", en: "25,000 to 50,000 social housing units" },
        { fr: "Retour à l'équilibre sans austérité", en: "Balanced budget without austerity" },
      ],
      measures: [
        {
          id: "rent-control",
          glossary: "rent-control",
          category: "logement",
          label: { fr: "Contrôle des loyers", en: "Rent control" },
          description: {
            fr: "Plafonner les hausses de loyer et pénaliser les propriétaires abusifs, dès les 100 premiers jours.",
            en: "Cap rent increases and penalize abusive landlords, within the first 100 days.",
          },
          impact: (p) => {
            if (p.housingStatus !== "renter") return qualitative({
              fr: "Sans effet direct si vous êtes propriétaire (cela peut même ralentir la hausse de la valeur locative de votre immeuble).",
              en: "No direct effect if you own (it may even slow the rise in your building's rental value).",
            });
            const savings = rentCapSavings(p, 0.04);
            return impact(savings, {
              fr: "En évitant ~4 % de hausse annuelle (tendance récente), un locataire économise environ 3-6 % de son loyer annuel.",
              en: "By avoiding ~4% annual increases (recent trend), a renter saves roughly 3-6% of annual rent.",
            }, "medium", rentCapSavings(p, 0.02), rentCapSavings(p, 0.06));
          },
        },
        {
          id: "social-housing",
          category: "logement",
          label: { fr: "25 000 à 50 000 logements sociaux", en: "25,000 to 50,000 social housing units" },
          description: {
            fr: "Construction massive de logements sociaux et abordables, et taxation des spéculateurs.",
            en: "Massive construction of social and affordable housing, plus a tax on speculators.",
          },
          impact: () => qualitative({
            fr: "Vise les ménages en attente d'un logement social. Effet direct seulement si vous y êtes admissible.",
            en: "Targets households waiting for social housing. Direct effect only if you qualify.",
          }),
        },
        {
          id: "pharmacare-dental",
          category: "sante",
          label: { fr: "Assurance-médicaments et soins dentaires publics", en: "Public pharmacare and dental care" },
          description: {
            fr: "Régime public universel d'assurance-médicaments et élargissement des soins dentaires couverts.",
            en: "Universal public drug insurance and expanded public dental coverage.",
          },
          impact: (p) => {
            const base = 450;
            const kids = p.childrenUnder5 * 120;
            return impact(base + kids, {
              fr: "Économies sur les primes d'assurance privée et les frais dentaires. Estimation ~400-700 $/an, davantage avec des enfants.",
              en: "Savings on private insurance premiums and dental costs. Estimate ~$400-700/year, more with children.",
            }, "low", 250, 900);
          },
        },
        {
          id: "green-new-deal",
          category: "environnement",
          label: { fr: "Pacte vert (rénovation et transport collectif)", en: "Green New Deal (retrofits and transit)" },
          description: {
            fr: "Rénovation écoénergétique des logements, investissement massif dans les bus, le métro, le REM et les trains de banlieue.",
            en: "Energy-efficiency retrofits and massive investment in buses, the metro, the REM and commuter trains.",
          },
          impact: (p) => {
            const retrofit = p.housingStatus === "owner" ? 350 : 150;
            const transit = p.region === "montreal" ? 250 : 80;
            return impact(retrofit + transit, {
              fr: "Subventions de rénovation (propriétaires) et transport collectif moins cher. Gain diffus de ~200-500 $/an selon la situation.",
              en: "Retrofit grants (owners) and cheaper transit. Diffuse gain of ~$200-500/year depending on situation.",
            }, "low", 100, 600);
          },
        },
        {
          id: "wealth-tax",
          glossary: "wealth-tax",
          category: "impots",
          label: { fr: "Impôt sur la fortune (> 1 M$)", en: "Wealth tax (over $1M)" },
          description: {
            fr: "Taxer le patrimoine net au-dessus de 1 M$ pour financer les services publics.",
            en: "Tax net wealth above $1M to fund public services.",
          },
          impact: (p) => {
            if (p.householdIncome > 250_000) {
              return impact(-1800, {
                fr: "Si votre patrimoine dépasse ~1 M$, vous paieriez davantage. Estimation indicative, car le profil ne saisit que le revenu, pas le patrimoine.",
                en: "If your net worth exceeds ~$1M, you would pay more. Indicative only, since the profile captures income, not wealth.",
              }, "low", -5000, 0);
            }
            return qualitative({
              fr: "Vise le ~10 % le plus fortuné (patrimoine > 1 M$). Sans effet direct pour la majorité des ménages.",
              en: "Targets the wealthiest ~10% (net worth over $1M). No direct effect for most households.",
            });
          },
        },
      ],
    },

    // ────────────────────────────────────────────── PCQ ─────────────────────
    {
      id: "pcq",
      name: { fr: "Parti conservateur du Québec (PCQ)", en: "Conservative Party of Quebec (PCQ)" },
      leader: { fr: "Éric Duhaime", en: "Éric Duhaime" },
      color: "#1565c0",
      positioning: {
        fr: "Conservateur, libéral en économie : baisses d'impôt massives, déréglementation et plus de place au privé.",
        en: "Conservative, economically liberal: big tax cuts, deregulation and more room for the private sector.",
      },
      tagline: { fr: "La liberté de choisir", en: "The freedom to choose" },
      highlights: [
        { fr: "Exemption de base doublée (18 952 $ → 35 242 $)", en: "Basic exemption doubled ($18,952 → $35,242)" },
        { fr: "8 700 $/ménage d'économies sur 5 ans", en: "$8,700/household in savings over 5 years" },
        { fr: "52,6 G$ de promesses financées par 60,3 G$ de compressions", en: "$52.6B in promises funded by $60.3B in cuts" },
      ],
      measures: [
        {
          id: "basic-exemption",
          category: "impots",
          label: { fr: "Exemption de base doublée", en: "Doubled basic personal exemption" },
          description: {
            fr: "Faire passer le montant personnel de base de 18 952 $ à 35 242 $, une baisse d'impôt « historique ».",
            en: "Raise the basic personal amount from $18,952 to $35,242, a self-described historic tax cut.",
          },
          impact: (p) => {
            const savings = basicExemptionSavings(p, 18_952, 35_242, 0.14);
            return impact(savings, {
              fr: "Chaque adulte gagnant plus de ~35 000 $ économise ~2 280 $/an d'impôt provincial. Les revenus sous 19 000 $ n'y gagnent rien (ils ne paient déjà presque pas d'impôt).",
              en: "Each adult earning over ~$35,000 saves ~$2,280/year in provincial tax. Incomes under $19,000 gain nothing (they already pay almost no tax).",
            }, "high", basicExemptionSavings(p, 18_952, 35_242, 0.14) * 0.8, basicExemptionSavings(p, 18_952, 35_242, 0.14));
          },
        },
        {
          id: "gas-tax",
          category: "transport",
          label: { fr: "Baisse des taxes sur l'essence", en: "Cut gas taxes" },
          description: {
            fr: "Réduire les taxes sur le carburant et alléger le coût de la voiture.",
            en: "Reduce fuel taxes and lower the cost of driving.",
          },
          impact: (p) => {
            if (p.carsOwned === 0) return qualitative({
              fr: "Sans voiture, pas d'impact direct.",
              en: "No direct impact without a car.",
            });
            const savings = p.carsOwned * 180;
            return impact(savings, {
              fr: "Environ 100-300 $/an par voiture selon le kilométrage et le niveau de baisse des taxes.",
              en: "Roughly $100-300/year per car depending on mileage and the size of the tax cut.",
            }, "low", p.carsOwned * 80, p.carsOwned * 300);
          },
        },
        {
          id: "private-health",
          category: "sante",
          label: { fr: "Ouverture au privé en santé", en: "Opening health care to the private sector" },
          description: {
            fr: "Permettre plus de cliniques privées et de choix de soins, financés en partie par l'utilisateur.",
            en: "Allow more private clinics and choice of care, partly funded by the user.",
          },
          impact: () => qualitative({
            fr: "Peut réduire l'attente pour qui peut payer, au risque d'introduire des frais d'utilisateur et un système à deux vitesses.",
            en: "May cut wait times for those who can pay, at the risk of user fees and a two-tier system.",
          }),
        },
        {
          id: "hydro-dividend",
          category: "energie",
          label: { fr: "Dividende Hydro aux Québécois·es", en: "Hydro dividend to Quebecers" },
          description: {
            fr: "Retourner une partie des profits d'Hydro-Québec directement aux citoyens sous forme de dividende ou de baisse de tarifs.",
            en: "Return part of Hydro-Québec's profits to citizens as a dividend or lower rates.",
          },
          impact: () => impact(300, {
            fr: "Estimation : quelques centaines de dollars par ménage. Dépend du montant redistribué et du prix de l'électricité.",
            en: "Estimate: a few hundred dollars per household. Depends on the amount redistributed and electricity prices.",
          }, "low", 150, 500),
        },
        {
          id: "spending-cuts",
          category: "economie",
          label: { fr: "Compressions de 60 G$ dans les dépenses", en: "$60B in spending cuts" },
          description: {
            fr: "Financer les baisses d'impôt par une grande opération de réduction des dépenses de l'État.",
            en: "Fund the tax cuts through a major reduction in government spending.",
          },
          impact: () => qualitative({
            fr: "Le PCQ promet que les services publics ne seront pas touchés ; les détracteurs prévoient des coupes dans la santé, l'éducation et les municipalités.",
            en: "The PCQ promises public services won't be affected; critics expect cuts to health, education and municipalities.",
          }),
        },
      ],
    },
  ],
  sources: [
    { label: "Le Devoir - Comparez les promesses et programmes des partis (2026)", url: "https://www.ledevoir.com/politique/quebec/1004528/comparez-promesses-programmes-partis-elections-quebecoises-2026" },
    { label: "La Presse - Cadre financier de la CAQ (9,7 G$)", url: "https://www.lapresse.ca/elections-quebecoises/2026-08-30/caq/des-promesses-de-9-7-milliards-un-trou-de-6-milliards.php" },
    { label: "La Presse - Cadre financier du PLQ (11,9 G$)", url: "https://www.lapresse.ca/elections-quebecoises/2026-09-13/cadre-financier-du-plq/des-promesses-de-11-9-milliards-et-un-retour-a-l-equilibre-budgetaire.php" },
    { label: "Parti Québécois - Plan d'accès à la propriété", url: "https://pq.org/nouvelles/le-parti-quebecois-presente-son-plan-dacces-a-la-propriete/" },
    { label: "Le Devoir - Québec solidaire veut plafonner les loyers", url: "https://www.ledevoir.com/politique/quebec/1005110/quebec-solidaire-veut-plafonner-loyers-construire-25-000-logements-sociaux" },
    { label: "Le Devoir - Le PCQ promet une baisse d'impôt « historique »", url: "https://www.ledevoir.com/politique/quebec/1004786/pcq-promet-baisse-impot-historique-capable-rallier-meme-gauche" },
    { label: "Le Devoir - Cadre financier du PCQ (compressions de 60 G$)", url: "https://www.ledevoir.com/politique/quebec/1007573/duhaime-presente-cadre-financier-prevoyant-coupures-incidence-services" },
  ],
};

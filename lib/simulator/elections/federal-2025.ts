/**
 * Simulateur électoral - Élections fédérales canadiennes, 28 avril 2025.
 *
 * Cinq partis représentés : PLC (Carney), PCC (Poilievre), NPD (Singh),
 * Bloc Québécois (Blanchet) et Parti vert.
 *
 * Résultat historique : gouvernement libéral minoritaire (177 sièges).
 *
 * Les chiffres sont des estimations simplifiées construites à partir des
 * plateformes et cadres financiers publics (avril 2025). Ordres de grandeur
 * à des fins de comparaison, pas des prédictions exactes.
 *
 * Note québécoise : le Québec n'est PAS sous le filet fédéral de la
 * tarification carbone (il a sa propre bourse du carbone). Les mesures
 * fédérales touchant la taxe carbone ont donc un effet direct limité ici.
 */

import type { ElectionScenario } from "./types";
import { impact, qualitative } from "./types";

const perAdult = (income: number, adults: number) => income / Math.max(1, adults);

export const FEDERAL_2025: ElectionScenario = {
  id: "federal-2025",
  title: {
    fr: "Simulateur électoral fédéral 2025",
    en: "2025 Federal Election Simulator",
  },
  subtitle: {
    fr: "Comparez les programmes du PLC, du PCC, du NPD, du Bloc Québécois et du Parti vert au scrutin du 28 avril 2025, et voyez l'impact estimé sur votre portefeuille, vos impôts et vos services publics.",
    en: "Compare the Liberal, Conservative, NDP, Bloc Quebecois and Green platforms at the April 28, 2025 vote, and see the estimated impact on your wallet, your taxes and your public services.",
  },
  electionDate: { fr: "Scrutin : 28 avril 2025", en: "Election: April 28, 2025" },
  jurisdiction: { fr: "Chambre des communes du Canada", en: "House of Commons of Canada" },
  disclaimer: {
    fr: "Estimations simplifiées basées sur les plateformes publiques (avril 2025). Résultat réel : libéral minoritaire. Ces chiffres sont des ordres de grandeur pour comparer, pas des prédictions. Ce n'est pas un conseil financier.",
    en: "Simplified estimates based on public platforms (April 2025). Actual result: Liberal minority. These figures are orders of magnitude for comparison, not predictions. This is not financial advice.",
  },
  categories: [
    { id: "impots", label: { fr: "Impôts & pouvoir d'achat", en: "Taxes & purchasing power" }, icon: "💰" },
    { id: "logement", label: { fr: "Logement", en: "Housing" }, icon: "🏠" },
    { id: "sante", label: { fr: "Santé & médicaments", en: "Health & medicines" }, icon: "🏥" },
    { id: "famille", label: { fr: "Famille & garderies", en: "Family & childcare" }, icon: "👶" },
    { id: "transport", label: { fr: "Transports (bus, trains)", en: "Transport (buses, trains)" }, icon: "🚆" },
    { id: "energie", label: { fr: "Énergie", en: "Energy" }, icon: "⚡" },
    { id: "environnement", label: { fr: "Environnement", en: "Environment" }, icon: "🌿" },
    { id: "economie", label: { fr: "Économie & services", en: "Economy & services" }, icon: "🏛️" },
    { id: "aines", label: { fr: "Aînés & retraite", en: "Seniors & retirement" }, icon: "👴" },
  ],
  parties: [
    // ─────────────────────────────────── PLC ────────────────────────────────
    {
      id: "plc",
      name: { fr: "Parti libéral du Canada (PLC)", en: "Liberal Party of Canada (LPC)" },
      leader: { fr: "Mark Carney", en: "Mark Carney" },
      color: "#d32f2f",
      positioning: {
        fr: "Centre : baisse d'impôt pour la classe moyenne, logement et transition énergétique, face à la guerre commerciale de Trump.",
        en: "Centre: middle-class tax cut, housing and energy transition, facing Trump's trade war.",
      },
      tagline: { fr: "Bâtir un Canada plus fort", en: "Building a stronger Canada" },
      highlights: [
        { fr: "Baisse d'impôt : première tranche 15 % → 14 %", en: "Tax cut: first bracket 15% → 14%" },
        { fr: "TPS supprimée sur une première maison < 1 M$", en: "GST removed on a first home under $1M" },
        { fr: "Train à grande vitesse Toronto-Québec (Alto)", en: "Toronto-Quebec high-speed rail (Alto)" },
      ],
      measures: [
        {
          id: "middle-class-tax-cut",
          category: "impots",
          label: { fr: "Baisse d'impôt pour la classe moyenne", en: "Middle-class tax cut" },
          description: {
            fr: "Abaisser la première tranche fédérale de 15 % à 14 %.",
            en: "Lower the first federal bracket from 15% to 14%.",
          },
          impact: (p) => {
            const a = perAdult(p.householdIncome, p.adults);
            const savings = 0.01 * Math.min(a, 57_375) * p.adults;
            return impact(savings, {
              fr: "Chaque adulte économise 1 % d'impôt sur la première tranche (jusqu'à ~57 000 $). Environ 200-570 $/adulte selon le revenu.",
              en: "Each adult saves 1% of tax on the first bracket (up to ~$57,000). Roughly $200-570/adult depending on income.",
            }, "high", savings * 0.8, savings);
          },
        },
        {
          id: "gst-first-home",
          category: "logement",
          label: { fr: "TPS supprimée sur une première maison", en: "GST removed on a first home" },
          description: {
            fr: "Supprimer la TPS fédérale (5 %) sur l'achat d'une première maison de moins de 1 M$.",
            en: "Remove the 5% federal GST on the purchase of a first home under $1M.",
          },
          impact: (p) => {
            const eligible = p.housingStatus === "renter" && p.age < 40 && p.householdIncome >= 50_000;
            if (!eligible) return qualitative({
              fr: "Pas d'impact direct si vous êtes déjà propriétaire ou hors de la cible des premiers acheteurs.",
              en: "No direct impact if you already own or are outside the first-buyer target.",
            });
            return impact(2000, {
              fr: "Économie ponctuelle de 5 % du prix d'achat (ex. ~20 000 $ sur 400 000 $), soit ~2 000 $/an en équivalent annualisé sur 10 ans.",
              en: "One-time saving of 5% of the purchase price (e.g. ~$20,000 on $400,000), about $2,000/year annualized over 10 years.",
            }, "medium", 1500, 3000);
          },
        },
        {
          id: "childcare",
          category: "famille",
          label: { fr: "Garderies à 10 $/jour (expansion)", en: "$10/day childcare (expansion)" },
          description: {
            fr: "Maintenir et étendre le réseau pancanadien de garderies à 10 $/jour.",
            en: "Maintain and expand the pan-Canadian $10/day childcare network.",
          },
          impact: (p) => {
            if (p.childrenUnder5 === 0) return qualitative({
              fr: "Sans enfant de moins de 5 ans, pas d'impact direct.",
              en: "No direct impact without a child under 5.",
            });
            return impact(p.childrenUnder5 * 500, {
              fr: "Programme déjà en place ; l'expansion des places élargit l'accès. Économie estimée ~500 $/an/enfant par rapport au privé.",
              en: "Program already in place; expanding spaces widens access. Estimated saving ~$500/year/child versus private care.",
            }, "medium", p.childrenUnder5 * 300, p.childrenUnder5 * 900);
          },
        },
        {
          id: "pharmacare-dental",
          category: "sante",
          label: { fr: "Assurance-médicaments et soins dentaires", en: "Pharmacare and dental care" },
          description: {
            fr: "Maintenir l'assurance-médicaments nationale et le Régime canadien de soins dentaires.",
            en: "Maintain national pharmacare and the Canadian Dental Care Plan.",
          },
          impact: () => impact(450, {
            fr: "Économies sur les primes privées et les frais dentaires. Environ 300-700 $/an selon la couverture actuelle.",
            en: "Savings on private premiums and dental costs. Roughly $300-700/year depending on current coverage.",
          }, "low", 250, 700),
        },
        {
          id: "high-speed-rail",
          glossary: "public-transit",
          category: "transport",
          label: { fr: "Train à grande vitesse (Alto) et transport collectif", en: "High-speed rail (Alto) and transit" },
          description: {
            fr: "Train à grande vitesse Toronto-Québec et financement fédéral accru pour les bus, métros et trains de banlieue.",
            en: "Toronto-Quebec high-speed rail and more federal funding for buses, metros and commuter trains.",
          },
          impact: (p) => {
            const benefit = p.region === "montreal" ? 120 : p.region === "urban" ? 80 : 30;
            return impact(benefit, {
              fr: "Un meilleur service ferroviaire et de transport collectif profite surtout aux ménages des grands corridors (Montréal, Québec). Effet à long terme.",
              en: "Better rail and transit service mostly benefits households in major corridors (Montreal, Quebec City). Long-term effect.",
            }, "low", 0, p.region === "montreal" ? 250 : 150);
          },
        },
        {
          id: "energy-retrofits",
          category: "energie",
          label: { fr: "Rénovation énergétique et réseau propre", en: "Energy retrofits and clean grid" },
          description: {
            fr: "Subventions pour la rénovation écoénergétique des maisons et modernisation du réseau électrique.",
            en: "Grants for home energy retrofits and grid modernization.",
          },
          impact: (p) => {
            if (p.housingStatus !== "owner") return qualitative({
              fr: "Sans propriété, pas de subvention de rénovation directe.",
              en: "No direct retrofit grant if you don't own.",
            });
            return impact(300, {
              fr: "Subventions de rénovation (isolation, thermopompes). Environ 200-500 $/an en économies d'énergie.",
              en: "Retrofit grants (insulation, heat pumps). Roughly $200-500/year in energy savings.",
            }, "low", 150, 500);
          },
        },
        {
          id: "digital-sovereignty",
          category: "economie",
          glossary: "digital-sovereignty",
          label: { fr: "Souveraineté numérique et IA", en: "Digital sovereignty and AI" },
          description: {
            fr: "Investir dans l'intelligence artificielle et les infrastructures numériques souveraines pour ne pas dépendre des géants américains.",
            en: "Invest in artificial intelligence and sovereign digital infrastructure to avoid dependence on American giants.",
          },
          impact: () => qualitative({
            fr: "Vise l'emploi technologique et l'indépendance numérique. Pas de gain direct en dollars à court terme.",
            en: "Targets tech jobs and digital independence. No direct short-term dollar gain.",
          }),
        },
      ],
    },

    // ─────────────────────────────────── PCC ────────────────────────────────
    {
      id: "pcc",
      name: { fr: "Parti conservateur du Canada (PCC)", en: "Conservative Party of Canada (CPC)" },
      leader: { fr: "Pierre Poilievre", en: "Pierre Poilievre" },
      color: "#1565c0",
      positioning: {
        fr: "Conservateur : baisses de taxes, déréglementation, exploitation énergétique et réduction du déficit de 70 %.",
        en: "Conservative: tax cuts, deregulation, energy development and a 70% deficit reduction.",
      },
      tagline: { fr: "Le Canada d'abord", en: "Canada First" },
      highlights: [
        { fr: "TPS 5 % → 4 %", en: "GST 5% → 4%" },
        { fr: "2,3 millions de logements en 5 ans", en: "2.3 million homes in 5 years" },
        { fr: "Déficit réduit de 70 %", en: "Deficit cut by 70%" },
      ],
      measures: [
        {
          id: "gst-cut",
          category: "impots",
          label: { fr: "Baisse de la TPS (5 % → 4 %)", en: "GST cut (5% → 4%)" },
          description: {
            fr: "Réduire la TPS d'un point de pourcentage pour alléger le coût du panier d'épicerie et des achats.",
            en: "Cut the GST by one percentage point to lower grocery and shopping costs.",
          },
          impact: (p) => {
            const base = 350;
            const scale = Math.min(200, p.householdIncome * 0.002);
            return impact(base + scale, {
              fr: "Environ 350-550 $/an selon vos dépenses de consommation imposables.",
              en: "Roughly $350-550/year depending on your taxable consumption spending.",
            }, "medium", 300, 600);
          },
        },
        {
          id: "income-tax-cut",
          category: "impots",
          label: { fr: "Baisse de l'impôt sur le revenu", en: "Income tax cut" },
          description: {
            fr: "Réduire l'impôt fédéral sur le revenu pour les travailleurs.",
            en: "Reduce federal income tax for workers.",
          },
          impact: (p) => {
            const middle = p.householdIncome >= 40_000 && p.householdIncome <= 140_000;
            return impact(middle ? 750 : 450, {
              fr: "Un allègement d'environ 500-1 000 $/an pour les ménages à revenus moyens.",
              en: "Relief of roughly $500-1,000/year for middle-income households.",
            }, "low", 400, 1000);
          },
        },
        {
          id: "axe-the-tax",
          glossary: "fossil-fuel-phaseout",
          category: "environnement",
          label: { fr: "« Axe the tax » (tarification carbone)", en: "\"Axe the tax\" (carbon pricing)" },
          description: {
            fr: "Éliminer la taxe fédérale sur le carbone.",
            en: "Eliminate the federal carbon tax.",
          },
          impact: () => qualitative({
            fr: "Le Québec n'est PAS sous le filet fédéral de la tarification carbone (il a sa propre bourse du carbone). L'impact direct sur votre facture est donc limité ici.",
            en: "Quebec is NOT under the federal carbon-pricing backstop (it has its own carbon market). So the direct impact on your bill is limited here.",
          }),
        },
        {
          id: "housing-2-3m",
          category: "logement",
          label: { fr: "2,3 millions de logements et TPS retirée sur le neuf", en: "2.3M homes and GST removed on new builds" },
          description: {
            fr: "Construire 2,3 millions de logements, retirer la TPS sur le neuf et libérer des terrains fédéraux.",
            en: "Build 2.3 million homes, remove GST on new builds and free up federal land.",
          },
          impact: (p) => {
            const eligible = p.housingStatus === "renter" && p.age < 40;
            if (!eligible) return qualitative({
              fr: "Effet sur l'offre à moyen terme ; bénéfice direct surtout pour les futurs acheteurs.",
              en: "Medium-term supply effect; direct benefit mainly for future buyers.",
            });
            return impact(1500, {
              fr: "Retrait de la TPS sur le neuf : jusqu'à 100 000 $ d'économie par logement, soit ~1 500 $/an en équivalent annualisé pour un acheteur.",
              en: "GST removal on new builds: up to $100,000 saved per home, about $1,500/year annualized for a buyer.",
            }, "low", 800, 2500);
          },
        },
        {
          id: "energy-pipelines",
          category: "energie",
          label: { fr: "Exploitation énergétique et pipelines", en: "Energy development and pipelines" },
          description: {
            fr: "Accélérer les pipelines, le GNL et l'exploitation des ressources pour créer des emplois et de la richesse.",
            en: "Fast-track pipelines, LNG and resource development to create jobs and wealth.",
          },
          impact: () => qualitative({
            fr: "Effet sur l'emploi et l'économie à terme, prix de l'énergie possiblement plus bas mais impact environnemental débattu.",
            en: "Long-term effect on jobs and the economy, possibly lower energy prices but a debated environmental impact.",
          }),
        },
        {
          id: "bureaucracy-cut",
          category: "economie",
          label: { fr: "Compressions et réduction du déficit", en: "Spending cuts and deficit reduction" },
          description: {
            fr: "Réduire le déficit de 70 % en diminuant les dépenses et la bureaucratie fédérale.",
            en: "Cut the deficit by 70% by reducing federal spending and bureaucracy.",
          },
          impact: () => qualitative({
            fr: "Vise l'équilibre budgétaire, mais peut toucher les services fédéraux. Pas de gain direct en dollars pour un ménage.",
            en: "Aims for budget balance, but may affect federal services. No direct dollar gain for a household.",
          }),
        },
      ],
    },

    // ─────────────────────────────────── NPD ────────────────────────────────
    {
      id: "npd",
      name: { fr: "Nouveau Parti démocratique (NPD)", en: "New Democratic Party (NDP)" },
      leader: { fr: "Jagmeet Singh", en: "Jagmeet Singh" },
      color: "#f47c20",
      positioning: {
        fr: "Gauche : élargir le filet social (médicaments, dentaire, santé mentale) et taxer les ultrariches.",
        en: "Left: expand the social safety net (medicines, dental, mental health) and tax the ultra-rich.",
      },
      tagline: { fr: "Fait pour les gens", en: "Made for people" },
      highlights: [
        { fr: "Santé mentale couverte", en: "Mental health covered" },
        { fr: "Impôt sur la fortune des ultrariches", en: "Wealth tax on the ultra-rich" },
        { fr: "Factures de cellulaire réduites", en: "Lower cell phone bills" },
      ],
      measures: [
        {
          id: "pharmacare-dental-mental",
          glossary: "single-payer",
          category: "sante",
          label: { fr: "Médicaments, dentaire et santé mentale couverts", en: "Medicines, dental and mental health covered" },
          description: {
            fr: "Élargir l'assurance-médicaments et le dentaire, et ajouter une couverture en santé mentale.",
            en: "Expand pharmacare and dental care, and add mental health coverage.",
          },
          impact: (p) => {
            const base = 550;
            const kids = p.childrenUnder5 * 100;
            return impact(base + kids, {
              fr: "Économies sur les primes privées, les frais dentaires et la thérapie. Environ 500-900 $/an, davantage avec des enfants.",
              en: "Savings on private premiums, dental costs and therapy. Roughly $500-900/year, more with children.",
            }, "low", 300, 1000);
          },
        },
        {
          id: "wealth-tax",
          glossary: "wealth-tax",
          category: "impots",
          label: { fr: "Impôt sur la fortune des ultrariches", en: "Wealth tax on the ultra-rich" },
          description: {
            fr: "Taxer le patrimoine net des ultrariches (au-delà de ~10 M$) pour financer les services.",
            en: "Tax the net wealth of the ultra-rich (above ~$10M) to fund services.",
          },
          impact: (p) => {
            if (p.householdIncome > 250_000) {
              return impact(-1500, {
                fr: "Si votre patrimoine dépasse ~10 M$, vous paieriez davantage. Estimation indicative, le profil ne saisit que le revenu.",
                en: "If your net worth exceeds ~$10M, you would pay more. Indicative only, since the profile captures income.",
              }, "low", -5000, 0);
            }
            return qualitative({
              fr: "Vise une infime minorité (patrimoine > 10 M$). Sans effet direct pour la quasi-totalité des ménages.",
              en: "Targets a tiny minority (net worth over $10M). No direct effect for almost all households.",
            });
          },
        },
        {
          id: "affordable-housing",
          category: "logement",
          label: { fr: "Logement abordable massif", en: "Massive affordable housing" },
          description: {
            fr: "Investir dans la construction de logements abordables et sociaux.",
            en: "Invest in building affordable and social housing.",
          },
          impact: () => qualitative({
            fr: "Vise les ménages en attente d'un logement abordable. Effet direct seulement si admissible.",
            en: "Targets households waiting for affordable housing. Direct effect only if eligible.",
          }),
        },
        {
          id: "cell-bills",
          category: "economie",
          label: { fr: "Factures de cellulaire et Internet réduites", en: "Lower cell phone and Internet bills" },
          description: {
            fr: "Plafonner les tarifs de téléphonie mobile et d'Internet.",
            en: "Cap mobile phone and Internet rates.",
          },
          impact: () => impact(180, {
            fr: "Économie d'environ 120-250 $/an sur les factures de télécommunications.",
            en: "Savings of roughly $120-250/year on telecom bills.",
          }, "low", 100, 250),
        },
        {
          id: "ev-transit",
          category: "transport",
          label: { fr: "Rabais véhicules verts et transport collectif", en: "Green vehicle rebates and transit" },
          description: {
            fr: "Rabais pour les véhicules électriques et investissement dans les bus et le transport collectif.",
            en: "Electric-vehicle rebates and investment in buses and public transit.",
          },
          impact: (p) => {
            const transit = p.carsOwned === 0 ? 150 : 50;
            return impact(transit, {
              fr: "Les ménages sans voiture (transport collectif) gagnent le plus. Un rabais EV ne s'applique que si vous achetez un véhicule électrique.",
              en: "Car-free households (transit) gain the most. An EV rebate only applies if you buy an electric vehicle.",
            }, "low", 0, p.carsOwned === 0 ? 300 : 150);
          },
        },
        {
          id: "student-loans",
          category: "economie",
          label: { fr: "Allègement de la dette étudiante", en: "Student debt relief" },
          description: {
            fr: "Réduire ou annuler une partie de la dette étudiante fédérale.",
            en: "Reduce or cancel part of federal student debt.",
          },
          impact: (p) => {
            if (p.age >= 30) return qualitative({
              fr: "Sans prêt étudiant en cours, pas d'impact direct.",
              en: "No direct impact without an active student loan.",
            });
            return impact(800, {
              fr: "Allègement de la dette étudiante pour les jeunes diplômé·e·s. Estimation ~500-1 500 $/an.",
              en: "Student-debt relief for young graduates. Estimate ~$500-1,500/year.",
            }, "low", 500, 1500);
          },
        },
        {
          id: "worker-rights",
          category: "economie",
          glossary: "workplace-democracy",
          label: { fr: "Droits des travailleurs et syndicats", en: "Workers' rights and unions" },
          description: {
            fr: "Renforcer les protections des travailleurs : loi anti-briseurs de grève, salaire minimum, droit de se syndiquer.",
            en: "Strengthen worker protections: anti-scab legislation, minimum wage, the right to unionize.",
          },
          impact: () => qualitative({
            fr: "Protections accrues au travail. Pas de gain direct en dollars, sauf pour les travailleurs précaires.",
            en: "Stronger workplace protections. No direct dollar gain, except for precarious workers.",
          }),
        },
      ],
    },

    // ─────────────────────────────────── Bloc ───────────────────────────────
    {
      id: "bloc",
      name: { fr: "Bloc Québécois", en: "Bloc Quebecois" },
      leader: { fr: "Yves-François Blanchet", en: "Yves-Francois Blanchet" },
      color: "#00a4a6",
      positioning: {
        fr: "Souverainiste québécois : défendre les intérêts du Québec à Ottawa (transferts, agriculture, langue).",
        en: "Quebec sovereignist: defend Quebec's interests in Ottawa (transfers, agriculture, language).",
      },
      tagline: { fr: "Choisir de se tenir debout", en: "Choosing to stand up" },
      highlights: [
        { fr: "Transferts fédéraux en santé accrus et inconditionnels", en: "Higher, unconditional federal health transfers" },
        { fr: "Hausse de la Sécurité de la vieillesse (SV)", en: "Old Age Security (OAS) increase" },
        { fr: "Pleins pouvoirs du Québec en immigration", en: "Full Quebec powers on immigration" },
      ],
      measures: [
        {
          id: "health-transfer",
          category: "sante",
          label: { fr: "Transferts fédéraux en santé accrus", en: "Higher federal health transfers" },
          description: {
            fr: "Augmenter et rendre inconditionnels les transferts fédéraux en santé vers le Québec.",
            en: "Increase and make unconditional the federal health transfers to Quebec.",
          },
          impact: () => qualitative({
            fr: "Davantage d'argent pour le réseau de santé québécois, sans conditions fédérales. Bénéfice diffus (listes d'attente, services).",
            en: "More money for Quebec's health network, with no federal strings attached. Diffuse benefit (wait lists, services).",
          }),
        },
        {
          id: "seniors-oas",
          category: "aines",
          label: { fr: "Hausse de la Sécurité de la vieillesse", en: "Old Age Security increase" },
          description: {
            fr: "Bonifier la Sécurité de la vieillesse (SV) pour les 65-74 ans.",
            en: "Boost Old Age Security (OAS) for those aged 65-74.",
          },
          impact: (p) => {
            if (p.age < 65) return qualitative({
              fr: "Sans effet direct avant 65 ans.",
              en: "No direct effect before age 65.",
            });
            return impact(750, {
              fr: "Une bonification de ~10 % de la SV représente environ 600-900 $/an pour un·e aîné·e de 65-74 ans.",
              en: "A ~10% OAS boost represents roughly $600-900/year for a senior aged 65-74.",
            }, "medium", 600, 900);
          },
        },
        {
          id: "supply-management",
          glossary: "food-sovereignty",
          category: "economie",
          label: { fr: "Défense de la gestion de l'offre", en: "Defend supply management" },
          description: {
            fr: "Protéger la gestion de l'offre (lait, volaille, oeufs) face aux accords commerciaux.",
            en: "Protect supply management (milk, poultry, eggs) in trade deals.",
          },
          impact: () => qualitative({
            fr: "Prix stables et prévisibles à l'épicerie, soutien aux fermes familiales. Pas de gain direct en dollars.",
            en: "Stable, predictable grocery prices and support for family farms. No direct dollar gain.",
          }),
        },
        {
          id: "immigration-quebec",
          glossary: "migration-surplus",
          category: "economie",
          label: { fr: "Pleins pouvoirs du Québec en immigration", en: "Full Quebec powers on immigration" },
          description: {
            fr: "Transférer tous les pouvoirs en immigration au Québec, y compris les temporaires.",
            en: "Transfer all immigration powers to Quebec, including temporary residents.",
          },
          impact: () => qualitative({
            fr: "Changement de compétence. Effets débattus sur le logement, le marché du travail et le français.",
            en: "A jurisdictional change. Debated effects on housing, the labour market and French.",
          }),
        },
        {
          id: "culture-funding",
          category: "economie",
          label: { fr: "Financement de la culture québécoise", en: "Funding for Quebec culture" },
          description: {
            fr: "Renforcer le financement fédéral de la culture et des médias québécois.",
            en: "Strengthen federal funding for Quebec culture and media.",
          },
          impact: () => qualitative({
            fr: "Soutien aux artistes et à la production locale. Pas d'impact financier direct sur votre ménage.",
            en: "Support for artists and local production. No direct financial impact on your household.",
          }),
        },
      ],
    },

    // ─────────────────────────────────── Vert ───────────────────────────────
    {
      id: "vert",
      name: { fr: "Parti vert du Canada", en: "Green Party of Canada" },
      leader: { fr: "Elizabeth May / Jonathan Pedneault", en: "Elizabeth May / Jonathan Pedneault" },
      color: "#2e7d32",
      positioning: {
        fr: "Écologiste : urgence climatique, revenu minimum garanti et réforme démocratique.",
        en: "Green: climate emergency, guaranteed livable income and democratic reform.",
      },
      tagline: { fr: "L'avenir que nous voulons", en: "The future we want" },
      highlights: [
        { fr: "Revenu minimum garanti", en: "Guaranteed livable income" },
        { fr: "Action climatique d'urgence", en: "Climate emergency action" },
        { fr: "Représentation proportionnelle", en: "Proportional representation" },
      ],
      measures: [
        {
          id: "guaranteed-income",
          glossary: "ubi",
          category: "economie",
          label: { fr: "Revenu minimum garanti", en: "Guaranteed livable income" },
          description: {
            fr: "Instaurer un revenu minimum garanti pour éliminer la pauvreté.",
            en: "Establish a guaranteed livable income to eliminate poverty.",
          },
          impact: (p) => {
            if (p.householdIncome > 80_000) return qualitative({
              fr: "Vise surtout les ménages à faible revenu. Sans effet direct au-delà d'un certain seuil.",
              en: "Mainly targets low-income households. No direct effect above a certain threshold.",
            });
            return impact(900, {
              fr: "Complément de revenu pour les ménages modestes. Estimation très variable selon le barème retenu.",
              en: "Income top-up for modest households. Estimate highly variable depending on the chosen formula.",
            }, "low", 300, 2000);
          },
        },
        {
          id: "climate-emergency",
          glossary: "green-new-deal",
          category: "environnement",
          label: { fr: "Action climatique d'urgence", en: "Climate emergency action" },
          description: {
            fr: "Accélérer la décarbonation : énergie propre, transport collectif et rénovation.",
            en: "Accelerate decarbonization: clean energy, public transit and retrofits.",
          },
          impact: () => qualitative({
            fr: "Bénéfices environnementaux et sanitaires à long terme. Pas de gain direct en dollars à court terme.",
            en: "Long-term environmental and health benefits. No direct short-term dollar gain.",
          }),
        },
        {
          id: "proportional-rep",
          category: "economie",
          label: { fr: "Représentation proportionnelle", en: "Proportional representation" },
          description: {
            fr: "Réformer le mode de scrutin vers la proportionnelle.",
            en: "Reform the electoral system toward proportional representation.",
          },
          impact: () => qualitative({
            fr: "Changement démocratique structurel, sans impact financier direct sur votre ménage.",
            en: "Structural democratic change, with no direct financial impact on your household.",
          }),
        },
      ],
    },
  ],
  sources: [
    { label: "Radio-Canada - Guide de l'électeur : promesses du Parti libéral", url: "https://ici.radio-canada.ca/jeunesse/maj/2159693/plateformes-elections-federales-mark-carney" },
    { label: "Parti conservateur - Le plan pour le changement", url: "https://www.conservateur.ca/poilievre-devoile-son-plan-pour-le-changement/" },
    { label: "Le Devoir - Le NPD promet santé mentale et rabais véhicules verts", url: "https://www.ledevoir.com/politique/canada/869716/npd-promet-couverture-sante-mentale-rabais-vehicules-verts" },
    { label: "Les Affaires - Cadre financier du Bloc québécois", url: "https://www.lesaffaires.com/secteurs/politique/blanchet-savance-sur-des-predictions-concernant-son-nombre-de-sieges/" },
    { label: "Bloc Québécois - Plateforme 2025", url: "https://www.blocquebecois.org/" },
    { label: "Radio-Canada - Plateforme libérale chiffrée (130 G$)", url: "https://ici.radio-canada.ca/nouvelle/2158113/carney-plateforme-liberale-elections-depenses-deficit-tarifs" },
  ],
};

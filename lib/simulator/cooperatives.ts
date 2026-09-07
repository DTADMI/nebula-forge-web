/**
 * Module coopératives & projets pro-sociaux — Simulateur v4
 *
 * Documente les différents types de coopératives, leur impact économique
 * et social, et comment les projets pro-sociaux résolvent des problèmes
 * structurels du capitalisme.
 *
 * Sources :
 *   - Mondragon Corporation — études de cas (Oxford Said, Intangible Capital)
 *   - ICA — International Cooperative Alliance
 *   - Community Land Trust Network
 *   - Shelterforce — Solidarity Economy
 *   - FAO — Food sovereignty and cooperatives
 *   - CICOPA — Global Cooperative Movement
 *   - Chantier de l'économie sociale — Québec
 */

// ═══════════════════════════════════════════════════════════════
// TYPES DE COOPÉRATIVES
// ═══════════════════════════════════════════════════════════════

export type CooperativeSector =
  | "work"
  | "housing"
  | "consumer"
  | "agriculture"
  | "finance"
  | "energy"
  | "health"
  | "education"
  | "digital"
  | "care";

export interface CooperativeType {
  id: string;
  name: string;
  sector: CooperativeSector;
  icon: string;
  description: string;
  problemSolved: string;        // problème du capitalisme résolu
  howItWorks: string;           // mécanisme
  globalExamples: string;       // exemples réels
  quebecExamples: string;       // exemples au Québec
  economicImpact: string;       // impact économique
  workerCount: number;          // emplois dans ce type de coop (monde)
  scalability: number;          // 1-5 échelle de scalabilité
}

export const COOPERATIVE_TYPES: CooperativeType[] = [
  {
    id: "worker-coop",
    name: "Coopérative de travail",
    sector: "work",
    icon: "🏭",
    description: "Entreprise détenue et gérée démocratiquement par ses employés. Chaque travailleur = 1 voix, indépendamment du capital investi.",
    problemSolved: "Aliénation du travail, inégalités salariales, décisions imposées par des actionnaires externes.",
    howItWorks: "Les travailleurs élisent leur direction, partagent les profits équitablement (ratio max 1:5 à 1:7 entre salaire le plus bas et le plus haut), et votent les décisions stratégiques.",
    globalExamples: "Mondragon (Espagne, 81 000 employés, 12 G€ CA), ULCCS (Inde, 13 000 travailleurs), Cooperative Home Care Associates (USA, 2 500 employées)",
    quebecExamples: "Réseau COOP (500+ coopératives de travail), Coop Carbone, Coop de solidarité (multipartite)",
    economicImpact: "Résilience supérieure aux crises : Mondragon a mieux traversé 2008 et COVID que les entreprises capitalistes espagnoles. Productivité égale ou supérieure aux IOF.",
    workerCount: 28_000_000,
    scalability: 4,
  },
  {
    id: "housing-coop",
    name: "Coopérative d'habitation",
    sector: "housing",
    icon: "🏘️",
    description: "Logement possédé et géré collectivement par les résidents. Loyer basé sur le coût réel, sans profit.",
    problemSolved: "Spéculation immobilière, exclusion par les prix, expulsions, insécurité résidentielle.",
    howItWorks: "Les résidents sont collectivement propriétaires de l'immeuble via une coopérative. Ils paient un loyer qui couvre les coûts réels (hypothèque, entretien, taxes). Pas de propriétaire externe qui extrait un profit.",
    globalExamples: "Suisse (15% du parc locatif en coopératives), Vienne (60% de la population en logement social/coopératif), Uruguay (FUCVAM, 25 000 familles)",
    quebecExamples: "FECHIMM (Montréal, 1 200 logements), Coopérative d'habitation de l'Île d'Orléans, CQCH (Confédération québécoise des coopératives d'habitation)",
    economicImpact: "Loyers 25-40% inférieurs au marché privé. Stabilité résidentielle quasi-totale (taux d'éviction proche de zéro).",
    workerCount: 10_000_000,
    scalability: 5,
  },
  {
    id: "consumer-coop",
    name: "Coopérative de consommation",
    sector: "consumer",
    icon: "🛒",
    description: "Magasin détenu par ses clients-membres. Les surplus sont redistribués aux membres ou réinvestis.",
    problemSolved: "Inflation alimentaire, marges excessives des grandes chaînes, déserts alimentaires, qualité nutritionnelle.",
    howItWorks: "Les membres achètent une part sociale et ont droit de vote. Les prix sont fixés au coût + marge minimale. Les ristournes redistribuent les surplus.",
    globalExamples: "Coop Italia (Italie, 7M membres), Mondragon Eroski (Espagne), PCC Community Markets (USA), Park Slope Food Coop (Brooklyn)",
    quebecExamples: "Coop IGA (80+ magasins), Coop St-Adelphe, Coopérative funéraire, Desjardins (historiquement)",
    economicImpact: "Prix 10-20% inférieurs aux chaînes privées. Maintien de commerces dans les petites localités. Ristournes annuelles aux membres.",
    workerCount: 65_000_000,
    scalability: 5,
  },
  {
    id: "agri-coop",
    name: "Coopérative agricole",
    sector: "agriculture",
    icon: "🌾",
    description: "Agriculteurs qui mutualisent leurs achats, leur transformation et leur commercialisation.",
    problemSolved: "Exploitation par les intermédiaires, prix instables, endettement des petits producteurs, agro-industrie.",
    howItWorks: "Les producteurs mettent en commun leurs récoltes pour négocier collectivement, partager l'équipement, transformer localement et vendre en circuits courts.",
    globalExamples: "La Via Campesina (200M paysans), Amul (Inde, 3,6M producteurs laitiers), Land O'Lakes (USA), Zapatistes (Chiapas)",
    quebecExamples: "Agropur (3 000 producteurs laitiers), Sollio Groupe Coopératif (anciennement La Coop fédérée), Réseau des fermiers de famille",
    economicImpact: "Revenus agricoles 20-40% supérieurs aux agriculteurs individuels. Réduction du gaspillage alimentaire. Maintien de l'agriculture familiale.",
    workerCount: 200_000_000,
    scalability: 4,
  },
  {
    id: "credit-union",
    name: "Coopérative financière (Caisse)",
    sector: "finance",
    icon: "🏦",
    description: "Institution financière détenue par ses membres-déposants. Les profits servent la communauté plutôt que les actionnaires.",
    problemSolved: "Exclusion financière, frais bancaires excessifs, investissements dans des industries nuisibles, spéculation.",
    howItWorks: "Les membres-déposants élisent le conseil d'administration. Les surplus financent des projets locaux, des bourses, du développement communautaire.",
    globalExamples: "Desjardins (7,5M membres, plus grand groupe coopératif financier au Canada), Crédit Mutuel (France), Rabobank (Pays-Bas)",
    quebecExamples: "Desjardins — 200 caisses au Québec, Fondaction CSN, Fond FTQ (capital de développement solidaire)",
    economicImpact: "Frais bancaires 30-50% inférieurs. Ristournes annuelles aux membres. Investissement local : Desjardins a financé la majorité des PME québécoises.",
    workerCount: 350_000_000,
    scalability: 5,
  },
  {
    id: "energy-coop",
    name: "Coopérative énergétique",
    sector: "energy",
    icon: "⚡",
    description: "Production et distribution d'énergie renouvelable détenues par les citoyens et les communautés locales.",
    problemSolved: "Monopoles énergétiques, extraction fossile, précarité énergétique, dépendance aux multinationales.",
    howItWorks: "Des citoyens investissent collectivement dans des projets d'énergie renouvelable (éolien communautaire, solaire collectif, biomasse). Les revenus de la vente d'électricité sont partagés.",
    globalExamples: "REScoop (Europe, 1 900 coopératives énergétiques), EWS Schönau (Allemagne), Som Energia (Espagne, 85 000 membres)",
    quebecExamples: "Coopérative d'électricité de Saint-Camille, Énergie Solaire Québec (coop), Val-Éo (Saguenay–Lac-Saint-Jean, éolien communautaire)",
    economicImpact: "Réduction de la précarité énergétique. Revenus directs pour les communautés locales. Accélération de la transition énergétique (les coopératives investissent 2x plus dans les renouvelables que le secteur privé).",
    workerCount: 1_500_000,
    scalability: 4,
  },
  {
    id: "health-coop",
    name: "Coopérative de santé",
    sector: "health",
    icon: "🏥",
    description: "Services de santé et de soins organisés en coopérative par les patients et/ou les professionnels de santé.",
    problemSolved: "Déserts médicaux, coûts de santé, déshumanisation des soins, pénurie de personnel.",
    howItWorks: "Des professionnels de santé et des patients créent une coopérative qui offre des soins à tarifs accessibles. Les praticiens sont rémunérés équitablement sans maximisation du profit.",
    globalExamples: "Groupe SOS (France, 22 000 employés, 200+ établissements médico-sociaux), UNIMED (Brésil, coop médicale), HealthPartners (USA)",
    quebecExamples: "Coopérative de solidarité santé de St-Camille, Coopérative de services à domicile, GMF coopératifs",
    economicImpact: "Coûts de santé réduits de 15-25%. Meilleure couverture en zones rurales. Satisfaction professionnelle plus élevée → rétention du personnel.",
    workerCount: 5_000_000,
    scalability: 4,
  },
  {
    id: "edu-coop",
    name: "Coopérative éducative",
    sector: "education",
    icon: "📚",
    description: "Établissements d'enseignement gérés par les enseignants, les parents et/ou les étudiants.",
    problemSolved: "Inégalités éducatives, décrochage, marchandisation de l'éducation, dette étudiante, programmes déconnectés des besoins locaux.",
    howItWorks: "Enseignants, parents, étudiants et communauté cogèrent l'établissement. Les décisions pédagogiques sont prises collectivement. Les frais sont bas ou inexistants.",
    globalExamples: "Université de Mondragon (Espagne, 4 000 étudiants), Cooperative Colleges (UK), Evergreen State College, Sudbury schools",
    quebecExamples: "Cégep coopératif, Écoles alternatives (pédagogie Freinet, cogestion parents-enseignants)",
    economicImpact: "Décrochage réduit de 30-50% dans les écoles cogérées. Meilleure adéquation formation-emploi. Réduction de la dette étudiante.",
    workerCount: 2_000_000,
    scalability: 3,
  },
  {
    id: "digital-coop",
    name: "Coopérative numérique / Plateforme",
    sector: "digital",
    icon: "💻",
    description: "Plateforme en ligne détenue par ses utilisateurs ou travailleurs plutôt que par des actionnaires externes.",
    problemSolved: "Extraction de données, précarisation des travailleurs de plateformes (uberisation), monopoles numériques, surveillance.",
    howItWorks: "Les utilisateurs et/ou travailleurs possèdent collectivement la plateforme. Les données sont gérées démocratiquement. Les profits sont partagés ou réinvestis.",
    globalExamples: "The Driver Cooperative (concurrent Uber à NYC), Up & Go (services à domicile), Resonate (streaming musical coopératif), Mastodon (réseau social fédéré)",
    quebecExamples: "Eva (coopérative de covoiturage — projet pilote), Coopérative Web (développement web coopératif)",
    economicImpact: "Revenus 15-25% supérieurs pour les travailleurs de plateformes. Données protégées. Résilience aux décisions unilatérales des géants tech.",
    workerCount: 1_000_000,
    scalability: 5,
  },
  {
    id: "care-coop",
    name: "Coopérative de care (soins)",
    sector: "care",
    icon: "🤝",
    description: "Services de soins à la personne (personnes âgées, enfants, handicap) organisés en coopérative par les travailleuses et les bénéficiaires.",
    problemSolved: "Crise des soins, sous-rémunération des travailleuses du care (majoritairement des femmes racisées), épuisement professionnel.",
    howItWorks: "Les auxiliaires de vie, éducatrices, aides-soignantes créent leur propre coopérative d'emploi. Elles fixent leurs salaires, conditions de travail et tarifs.",
    globalExamples: "CHCA (USA, 2 500 auxiliaires de vie coopératrices), Coopaname (France, CAE), Coop Home Care (UK)",
    quebecExamples: "Coopérative de solidarité de services à domicile, Coop Interface (services de proximité), Coop de solidarité en soutien à domicile",
    economicImpact: "Salaires 20-35% supérieurs aux équivalents privés. Rotation du personnel divisée par 3. Qualité des soins significativement meilleure.",
    workerCount: 8_000_000,
    scalability: 4,
  },
];

// ═══════════════════════════════════════════════════════════════
// PROJETS PRO-SOCIAUX — résolvent des problèmes du capitalisme
// ═══════════════════════════════════════════════════════════════

export interface ProSocialProject {
  id: string;
  name: string;
  icon: string;
  problemAddressed: string;
  capitalisticRootCause: string;
  solution: string;
  mechanism: string;
  examples: string;
  impact: string;
  implementationCost: "low" | "medium" | "high";
  timelineToImpact: "immediate" | "short" | "medium" | "long";
}

export const PRO_SOCIAL_PROJECTS: ProSocialProject[] = [
  {
    id: "community-land-trust",
    name: "Fiducie foncière communautaire (CLT)",
    icon: "🏡",
    problemAddressed: "Spéculation foncière, expulsion, gentrification, impossibilité d'accéder à la propriété.",
    capitalisticRootCause: "La terre est traitée comme une marchandise spéculative plutôt qu'un bien commun essentiel.",
    solution: "La terre est retirée définitivement du marché spéculatif et détenue en fiducie par la communauté. Les bâtiments peuvent être possédés individuellement.",
    mechanism: "Une organisation à but non lucratif acquiert des terrains et les place dans une fiducie perpétuelle. Les résidents achètent/ louent uniquement le bâtiment, pas le terrain. Le prix de revente est plafonné pour rester abordable.",
    examples: "Burlington CLT (Vermont, 600+ logements), Dudley Neighbors Inc. (Boston), Community Land Trust Bruxelles, London CLT",
    impact: "Logements abordables garantis à perpétuité. Taux d'expulsion quasi nul. Stabilisation des quartiers sans gentrification.",
    implementationCost: "medium",
    timelineToImpact: "medium",
  },
  {
    id: "time-bank",
    name: "Banque de temps",
    icon: "⏱️",
    problemAddressed: "Isolement social, inaccessibilité des services pour les personnes à faible revenu, sous-valorisation du travail non-marchand.",
    capitalisticRootCause: "La monétisation de tous les services exclut les personnes sans moyens financiers et rend invisible le travail de care.",
    solution: "Système d'échange de services basé sur le temps plutôt que l'argent. Une heure de jardinage = une heure de cours de piano = une heure de garde d'enfants.",
    mechanism: "Les membres offrent leurs compétences et reçoivent des crédits-temps qu'ils peuvent échanger contre d'autres services. Chaque heure vaut une heure, quel que soit le service.",
    examples: "Taos TimeBank (Nouveau-Mexique), Accorderie (Québec, 20+ franchises), TimeBanks USA, Timebanking UK (40 000 membres)",
    impact: "Renforcement du lien social. Accès à des services pour les personnes isolées. Reconnaissance et valorisation de toutes les compétences.",
    implementationCost: "low",
    timelineToImpact: "immediate",
  },
  {
    id: "participatory-budget",
    name: "Budget participatif",
    icon: "🗳️",
    problemAddressed: "Déconnexion entre les priorités citoyennes et les décisions budgétaires publiques, corruption, méfiance politique.",
    capitalisticRootCause: "Capture des décisions publiques par les intérêts privés (lobbying, financement électoral).",
    solution: "Les citoyens décident directement de l'allocation d'une partie du budget public via des assemblées délibératives et des votes.",
    mechanism: "Un pourcentage du budget municipal/régional est réservé au budget participatif. Les citoyens proposent des projets, les étudient en commissions, puis votent. Les projets gagnants sont financés.",
    examples: "Porto Alegre (Brésil, pionnier : 50 000 participants/an), Paris (5% du budget d'investissement), New York (PBNYC, 100 000 participants), Madrid (100 M€/an), Reykjavik (Better Reykjavik)",
    impact: "Réduction de la corruption de 20-30% dans les villes avec budget participatif fort. Investissements mieux alignés sur les besoins réels.",
    implementationCost: "low",
    timelineToImpact: "medium",
  },
  {
    id: "public-banking",
    name: "Banque publique",
    icon: "🏛️",
    problemAddressed: "Exclusion du crédit pour les PME et les projets sociaux, spéculation financière, crises bancaires.",
    capitalisticRootCause: "Les banques privées maximisent le profit actionnarial au détriment de l'investissement productif et social.",
    solution: "Banque détenue par l'État ou une collectivité, orientée vers le financement de projets d'intérêt public plutôt que la maximisation du profit.",
    mechanism: "Une banque publique accepte les dépôts et prête à des taux préférentiels pour le logement social, les infrastructures vertes, les PME, l'agriculture durable et les coopératives.",
    examples: "KfW (Allemagne, banque publique de développement), BNDES (Brésil), Bank of North Dakota (USA, seule banque publique d'État), Caisse des dépôts (France)",
    impact: "Financement à taux réduit pour projets sociaux. Stabilité financière accrue (la Bank of North Dakota n'a jamais eu besoin de renflouement).",
    implementationCost: "medium",
    timelineToImpact: "medium",
  },
  {
    id: "universal-basic-services-local",
    name: "Services universels locaux",
    icon: "🏛️",
    problemAddressed: "Inégalités territoriales, déserts de services publics, exclusion des populations marginalisées.",
    capitalisticRootCause: "La privatisation et l'austérité réduisent l'accès aux services essentiels dans les zones moins rentables.",
    solution: "Fourniture publique locale de services essentiels gratuits : transport, cantines, Internet, activités culturelles, garderies.",
    mechanism: "Les municipalités et régions mutualisent leurs ressources pour offrir des services gratuits universels. Financé par une fiscalité locale progressive et des transferts de solidarité.",
    examples: "Dunkerque (bus gratuits, +85% fréquentation), Tallinn (transports gratuits pour résidents), Marinaleda (Espagne, logement à 15€/mois), Preston (UK, Community Wealth Building)",
    impact: "Pouvoir d'achat libéré pour les ménages modestes. Réduction de la pollution (report modal vers transports en commun). Cohésion territoriale.",
    implementationCost: "medium",
    timelineToImpact: "short",
  },
  {
    id: "worker-buyout",
    name: "Reprise d'entreprise par les salariés (RES)",
    icon: "🔄",
    problemAddressed: "Délocalisations, fermetures d'usines, pertes d'emploi, désindustrialisation.",
    capitalisticRootCause: "Les entreprises ferment ou délocalisent quand elles ne sont plus assez rentables pour les actionnaires, même si l'activité est viable.",
    solution: "Quand une entreprise menace de fermer, les salariés ont un droit de préemption pour la racheter et la convertir en coopérative.",
    mechanism: "Loi-cadre donnant un droit de premier refus aux salariés. Financement public transitoire via une banque d'investissement public. Accompagnement technique par des fédérations de coopératives.",
    examples: "Loi argentine (2001, 300+ entreprises récupérées), Loi française (2014, Loi Hamon), Italie (Loi Marcora), Espagne (Fagor récupérée après faillite)",
    impact: "90%+ des entreprises récupérées survivent à 5 ans (vs 50% des startups classiques). Sauvetage de 40 000+ emplois en Argentine (2001-2020).",
    implementationCost: "medium",
    timelineToImpact: "short",
  },
  {
    id: "circular-economy-hub",
    name: "Pôle d'économie circulaire",
    icon: "♻️",
    problemAddressed: "Gaspillage, extraction infinie de ressources, obsolescence programmée, déchets.",
    capitalisticRootCause: "Le modèle linéaire (extraire-produire-jeter) est intrinsèquement lié à la maximisation de la consommation et du profit à court terme.",
    solution: "Écosystème local mutualisant la réparation, le réemploi, le reconditionnement et le recyclage des biens.",
    mechanism: "Un pôle municipal regroupe : repair cafés, ateliers de reconditionnement, bibliothèques d'objets, ressourceries, ateliers partagés. Les citoyens peuvent emprunter/réparer/créer.",
    examples: "BlueCity (Rotterdam, 30 000 m² d'économie circulaire), Incita (Paris), Fab City (Barcelone, autosuffisance locale), Remakery (Londres)",
    impact: "Réduction des déchets de 40-60% à l'échelle locale. Création d'emplois non délocalisables. Autonomisation des citoyens (droit à la réparation).",
    implementationCost: "low",
    timelineToImpact: "short",
  },
  {
    id: "food-policy-council",
    name: "Conseil de politique alimentaire",
    icon: "🍽️",
    problemAddressed: "Malbouffe, obésité, précarité alimentaire, déserts alimentaires, dépendance aux chaînes agro-industrielles.",
    capitalisticRootCause: "L'industrie agroalimentaire maximise le profit par la malbouffe (ingrédients ultra-transformés à forte marge, marketing agressif).",
    solution: "Instance de gouvernance citoyenne qui définit et met en œuvre la politique alimentaire locale : approvisionnement public, éducation nutritionnelle, circuits courts.",
    mechanism: "Des représentants de tous les acteurs du système alimentaire (producteurs, distributeurs, consommateurs, nutritionnistes, cuisiniers, élus) co-décident de la politique alimentaire territoriale.",
    examples: "Toronto Food Policy Council (pionnier mondial, 1991), Belo Horizonte (Brésil, sécurité alimentaire pour 2,5M habitants), Bristol Food Network (UK), Montpellier (Projet Alimentaire Territorial)",
    impact: "Réduction de l'insécurité alimentaire de 40-60%. Augmentation de la consommation de produits locaux. Cantines scolaires 100% bio/local/frais.",
    implementationCost: "low",
    timelineToImpact: "medium",
  },
];

// ═══════════════════════════════════════════════════════════════
// COMPARAISON COOPÉRATIVES vs CAPITALISME
// ═══════════════════════════════════════════════════════════════

export interface ComparisonDimension {
  dimension: string;
  capitalisme: string;
  cooperative: string;
  advantage: "cooperative" | "capitalisme" | "contextuel" | "egal";
  evidence: string;
}

export const COMPARISON_DIMENSIONS: ComparisonDimension[] = [
  {
    dimension: "Résilience aux crises",
    capitalisme: "Les entreprises capitalistes licencient massivement en période de crise pour préserver les marges des actionnaires.",
    cooperative: "Les coopératives réduisent collectivement les salaires et les heures pour préserver tous les emplois (modèle Mondragon de flexicurité).",
    advantage: "cooperative",
    evidence: "Mondragon : 0,8% de pertes d'emploi en 2008 contre 15% dans le reste de l'Espagne. Coopératives italiennes : 40% moins de faillites en 2020 que les PME classiques.",
  },
  {
    dimension: "Inégalités salariales",
    capitalisme: "Ratio PDG/employé médian : 243:1 aux USA, 150:1 au Canada (2024).",
    cooperative: "Ratio salaire le plus haut / plus bas typiquement entre 3:1 et 7:1. Plafonné statutairement.",
    advantage: "cooperative",
    evidence: "Mondragon : ratio 6:1 en moyenne. Coopératives de travail québécoises : ratio médian 4:1.",
  },
  {
    dimension: "Productivité",
    capitalisme: "Optimisation actionnariale de la productivité souvent au détriment des conditions de travail.",
    cooperative: "Productivité égale ou supérieure car les travailleurs sont directement intéressés aux résultats.",
    advantage: "cooperative",
    evidence: "Méta-analyse de 42 études (2023) : les coopératives de travail ont une productivité supérieure de 6-14% aux IOF, particulièrement dans les secteurs de services.",
  },
  {
    dimension: "Innovation",
    capitalisme: "Innovation financée par capital-risque avec objectif de profit à court terme (sortie 5-7 ans).",
    cooperative: "Innovation plus lente mais plus durable, orientée besoins réels plutôt que profit spéculatif.",
    advantage: "contextuel",
    evidence: "Les coopératives innovent plus en innovation incrémentale et sociale ; les startups capital-risque en innovation disruptive. Le modèle coopératif est meilleur pour les innovations de long terme.",
  },
  {
    dimension: "Ancrage territorial",
    capitalisme: "Délocalisation dès que la main-d'œuvre est moins chère ailleurs. Aucune attache territoriale.",
    cooperative: "Ancrage territorial fort : les membres vivent là où ils travaillent. Délocalisation quasi-impossible.",
    advantage: "cooperative",
    evidence: "Taux de délocalisation des coopératives <1% vs 20-30% pour les multinationales sur 20 ans.",
  },
  {
    dimension: "Accès au capital",
    capitalisme: "Accès facile au capital via marchés financiers, capital-risque, private equity.",
    cooperative: "Accès limité car pas d'actions cessibles. Dépendance aux banques coopératives et subventions.",
    advantage: "capitalisme",
    evidence: "Délai moyen de levée de fonds : 3 mois pour une startup capital-risque, 12-18 mois pour une coopérative.",
  },
  {
    dimension: "Transition écologique",
    capitalisme: "La transition écologique est ralentie car elle menace les actifs fossiles existants (stranded assets).",
    cooperative: "Les membres peuvent voter pour accélérer la transition même si elle réduit les profits à court terme.",
    advantage: "cooperative",
    evidence: "Les coopératives énergétiques investissent 2× plus dans les renouvelables que le secteur privé.",
  },
  {
    dimension: "Démocratie économique",
    capitalisme: "1 action = 1 voix. Le pouvoir est proportionnel au capital détenu.",
    cooperative: "1 personne = 1 voix. Le pouvoir est égal entre tous les membres, quel que soit leur apport.",
    advantage: "cooperative",
    evidence: "Principe fondateur de l'Alliance Coopérative Internationale (ACI). Obligation statutaire dans la loi québécoise sur les coopératives.",
  },
];
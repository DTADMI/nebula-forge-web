import type { UpcomingProject } from "./projects";
import { UPCOMING_PROJECTS_DEFAULTS } from "./projects";

export interface BlogPost {
  id: string;
  title: string;
  titleEn?: string | null;
  excerpt: string | null;
  excerptEn?: string | null;
  content: string | null;
  contentEn?: string | null;
  category: string | null;
  date: string;
  slug: string;
}

const BLOG_POSTS: BlogPost[] = [
  {
    id: "welcome",
    title: "Welcome to Nebula Forge",
    excerpt: "Introducing our digital studio and the vision behind our multi-project portfolio.",
    date: "2026-05-01",
    category: "Announcements",
    slug: "welcome-to-nebula-forge",
    content: `Nebula Forge Digital Studio is proud to announce its launch. We are building a portfolio of innovative digital products across gaming, social platforms, finance, and creative tools.

Our flagship product, **QuestHunt**, is already live — transforming how people explore cities through gamified adventures. Behind it, a pipeline of exciting projects is taking shape.

## What We're Building

- **QuestHunt**: Gamified geocaching with virtual, physical, and hybrid quests
- **StoryForge**: Interactive narrative authoring platform
- **LibraKeeper**: Financial management for small businesses
- **VelvetGalaxy**: Social marketplace for artists and creators
- **GameHub**: WebGPU-powered gaming platform
- **AscentLegacy**: Worldbuilding exploring African civilizations

> "Building immersive digital experiences across gaming, social platforms, finance, and creative tools."

Follow our journey as we bring these projects to life.`,
  },
  {
    id: "simulateur-redistribution",
    title: "Combien coûte l'inégalité ? Un simulateur de redistribution Québec/Canada",
    excerpt: "Le top 1% détient 24% de la richesse au Canada. Et si on changeait les règles fiscales ? Explorez notre simulateur interactif basé sur les données réelles de 2026.",
    date: "2026-08-26",
    category: "Économie",
    slug: "simulateur-redistribution-quebec-canada-2026",
    content: `Le Canada est l'un des pays les plus riches du monde. Pourtant, le **top 1%** (~169 000 familles détenant au moins 7,8 M$ de richesse) possède **24% de la richesse totale**. Les 40% les moins nantis se partagent **3%**. Et l'écart se creuse.

Inspiré du simulateur *The Extraction: Capitalism Simulator* (postcapitalistrobots.com), qui modélise une économie de marché fermée et démontre comment le capitalisme « extractiviste » produit mécaniquement une concentration extrême des richesses (Gini de 0,96 en 50 ans avec 34% d'exclusion sociale), nous avons construit un **simulateur interactif de redistribution adapté aux données réelles du Québec et du Canada (2025-2026)**.

## Pourquoi ce simulateur ?

Nous croyons que les décisions fiscales devraient être **éclairées par des données**, pas par des dogmes. Trop souvent, le débat oppose « baisses d'impôts = croissance » à « hausses d'impôts = justice sociale » sans qu'aucun des deux camps ne montre ses chiffres. Notre simulateur permet de :

- **Visualiser** la distribution actuelle de la richesse par décile
- **Ajuster** les taux d'imposition (revenu, fortune, corporatif, gains en capital, TVQ/TPS)
- **Activer** un dividende citoyen (UBI)
- **Modifier** le salaire minimum et les redevances sur les ressources naturelles
- **Observer** l'impact en temps réel sur le coefficient de Gini, le taux de pauvreté, le pouvoir d'achat médian et le solde budgétaire

## Quelques constats qui ressortent du modèle

### 1. L'impôt sur la fortune est le levier le plus puissant

Un impôt de **1%/an sur la fortune > 2 M$** (modèle scandinave) réduit le Gini de ~0.45 à ~0.35 et finance des dépenses sociales significatives **sans déficit**. Ce n'est pas une opinion : la Norvège, le Danemark et la Suisse l'appliquent avec succès.

### 2. L'UBI n'est pas « utopique » — il est chiffrable

Un dividende citoyen de **500$/mois** pour tou·te·s les adultes québécois coûte environ **~42 G$/an**. C'est ~32% du budget du Québec. Finançable avec un impôt sur la fortune modéré + une hausse du taux corporatif.

### 3. Le salaire minimum a un effet direct mais limité

Passer le salaire minimum de 16,10$ à 20$/h sort environ 1,5 point de pourcentage de la population de la pauvreté. C'est important, mais insuffisant sans redistribution complémentaire.

### 4. Le « ruissellement » ne ruisselle pas

Le scénario ultra-capitaliste (flat tax 15%, aucun impôt sur la fortune, corporatif à 15%, salaire minimum réduit) produit un Gini de ~0.52, réduit les recettes fiscales de ~60%, et augmente le taux de pauvreté de 3 points — le tout avec un déficit budgétaire massif.

## Limites du modèle

Ce simulateur est un **modèle statique**. Il ne tient pas compte :
- Des effets de migration fiscale (les ultra-riches qui déménagent)
- De l'évasion fiscale internationale
- Des effets dynamiques sur la croissance économique
- Des interactions complexes entre fiscalité et comportements

Ces limites sont réelles. Mais elles fonctionnent dans les deux sens : les modèles « pro-croissance » qui prédisent l'effondrement économique en cas de hausse d'impôts ignorent systématiquement l'effet stimulant de la redistribution sur la demande intérieure.

## Essayez le simulateur

👉 **[Accéder au simulateur](/simulator)**

Ajustez les paramètres, comparez les scénarios, et faites-vous votre propre idée. Les données sont là.

---

**Sources** : Statistique Canada (Comptes du bilan national, T1 2026) · DPB/PBO (Estimation du sommet de la distribution, 2025) · Revenu Québec (Barèmes 2026) · Budget du Québec 2025-2026 · *The Extraction: Capitalism Simulator* (postcapitalistrobots.com) · Thomas Blanchet (Long Run Wealth Tax Simulator) · Gabriel Zucman & Emmanuel Saez (Tax Simulator, Berkeley)`,
  },
  {
    id: "simulator-v4",
    title: "Simulateur v4 : 10 modules, 60+ termes de glossaire, un spectre économique complet",
    excerpt: "Le simulateur de redistribution passe en v4. Spectre communisme 0-100, 13 services publics nationalisables, immigration, exploitation des travailleurs, agriculture, écologie, souveraineté numérique, médias, justice réparatrice, et plus.",
    date: "2026-07-22",
    category: "Économie",
    slug: "simulateur-v4-redistribution-quebec-canada",
    content: `Notre simulateur de redistribution économique passe en **version 4** — une refonte majeure qui transforme un outil fiscal en un véritable **laboratoire de politiques publiques interactif**.

## 🧭 Un spectre économique plutôt que des scénarios binaires

Fini les 6 scénarios prédéfinis. Le simulateur propose désormais un **curseur continu de 0 à 100** — de l'ultra-capitalisme (flat tax, zéro impôt fortune) au socialisme intégral (UBI 2500$/mois, nationalisations totales).

Chaque position active **6 dimensions indépendantes** :

| Dimension | Effet |
|---|---|
| 📊 Progressivité fiscale | Flat tax 12% → barème progressif 55% |
| 🏭 Propriété collective | 100% privé → nationalisations |
| 🛡️ Protection sociale | UBI 0$ → 2 500$/mois |
| 🚧 Contrôle des capitaux | Libre circulation → contrôles stricts |
| 🔒 Fermeture des échappatoires | Toutes ouvertes → toutes fermées |
| 🌿 Planification écologique | Marché → planification |

6 positions **bookmark** (Norvège, Social-démocrate, Nationalisations fortes…) sont disponibles en préréglages.

## 🏛️ 13 services publics nationalisables

Le module de nationalisation permet d'activer **13 services publics** — chacun avec un curseur de **degré de propriété publique** (0-100%).

| Catégorie | Services |
|---|---|
| 🏗️ Infrastructure | Chemins de fer, transport en commun, réseau électrique |
| 🏥 Services sociaux | Hôpitaux, construction de logements, logement social, industrie pharmaceutique |
| 🌿 Ressources | Agriculture, distribution alimentaire, gestion de l'eau |
| 💻 Technologie | Data centers souverains, IA publique |

Chaque service affiche en temps réel : **revenus captés, économies réalisées, coût d'acquisition, score de ROI social**.

## 🌍 Immigration : 6 mythes débunkés

Le module immigration confronte les idées reçues avec les données :

> ❌ « Les immigrants volent nos jobs » → ✅ Ils comblent des pénuries ET créent des emplois (StatCan 2025)
> ❌ « Les immigrants sont un fardeau fiscal » → ✅ Contribution fiscale nette positive (~12 000$/an/immigrant)
> ❌ « Les immigrants surchargent la santé » → ✅ Dépenses de santé 40% inférieures (plus jeunes, meilleure santé)

Ajustez les cibles d'immigration, activez les réformes du Programme des travailleurs étrangers temporaires, et voyez l'impact sur le ratio de dépendance.

## 🤝 Exploitation des travailleurs & esclavage moderne

Le Canada est visé par un rapport de l'ONU (2024) sur l'**esclavage moderne** dans le PTET — 350 000 travailleurs avec **permis liés** à un seul employeur. Le simulateur permet de :

- Abolir les permis liés (-70% exploitation)
- Requalifier 1,7M de gig workers en employés
- Appliquer le salaire décent (23$/h vs 16,10$/h)
- Réduire la semaine de travail (jusqu'à 25h = 4 jours)
- Activer les congés maladie universels (58% des bas salaires n'en ont AUCUN)

## 🌾 Agriculture & souveraineté alimentaire

Le Canada importe **50% de sa nourriture**. 3 chaînes d'épicerie contrôlent **63% du marché**. La dette agricole moyenne est de **1,5 M$/ferme**.

Le simulateur propose : agroécologie, circuits courts, fiducies foncières agricoles, conversion coopérative, programme d'accès à la terre pour jeunes agriculteurs, taxe sur la spéculation foncière.

## 🌿 Écologie & transition verte

Le Canada est sur une trajectoire de **-34% d'émissions d'ici 2030** — la cible est de **-40 à -45%**. Le simulateur permet d'activer :

- Expansion Hydro-Québec + éolien
- Rénovation massive des bâtiments (18% des émissions)
- Transports en commun gratuits (modèle Dunkerque : +85% achalandage)
- Réseau cyclable 4 saisons
- Protection constitutionnelle de l'eau (modèle Uruguay)
- Économie circulaire

## 💻 Souveraineté numérique

Le Canada dépend à **85% du cloud américain** (AWS, Azure, GCP). Le simulateur modélise : data centers souverains, logiciels libres dans l'administration (économies : 1,5 G$/an de licences), fondation IA publique, internet municipal public.

## 🤝 Partenariats interprovinciaux

Les barrières au commerce interprovincial coûtent **~200 G$/an** à l'économie. 88% des PME veulent leur élimination. Le simulateur couvre : reconnaissance mutuelle, corridor énergétique est-ouest, mobilité de la main-d'œuvre, achats groupés de médicaments.

## ⚖️ Crime, précarité & alternatives à la police

4 mythes débunkés : lien immigration-crime (inexistant), guerre aux drogues (échec après 50 ans), plus de police = plus de sécurité (non démontré), criminalité = choix individuel (c'est structurel : pauvreté, itinérance, santé mentale).

Réformes simulables : équipes civiles d'intervention de crise (modèle CAHOOTS), décriminalisation des drogues (Portugal : overdoses ÷ 4), décriminalisation du travail du sexe (modèle néo-zélandais), Housing First garanti, justice réparatrice.

## 🗣️ Diversité linguistique & décolonisation

Déconstruction du mythe « de souche » (construction raciste du 19e siècle). Personne n'est « illégal » — surtout sur des terres volées. Protection du français par facilitation (pas punition — modèle japonais de cours gratuits). 70+ langues autochtones menacées : revitalisation par écoles d'immersion (modèle maori/hawaïen).

## 📰 Médias, journalisme & démocratie

300+ communautés canadiennes sont des **déserts médiatiques**. Depuis 2008 : 470 journaux fermés, 15 000 journalistes perdus. Postmedia contrôle 50% des quotidiens. Seulement **39%** des Canadiens font confiance aux médias.

Solutions : financement CBC 1,2G$ → 2G$, fonds journalisme local taxé sur les GAFAM (modèle australien), plafond de propriété 15%, coopératives journalistiques (modèle CN2i), éducation aux médias obligatoire (modèle Finlande — #1 en résistance à la désinformation).

## 📚 Un glossaire de 80+ termes sourcés

Chaque concept économique, philosophique et politique du simulateur est documenté dans un **glossaire intégré** (onglet Glossaire). Tooltips sur tous les KPIs, sliders et contrôles — desktop (hover) et mobile (tap).

## 🎯 Essayez le simulateur

👉 **[Accéder au simulateur](/simulator)**

👉 **[Consulter le glossaire](/glossaire)**

Ajustez les paramètres, explorez les modules, comparez les scénarios. Les données sont là, les sources sont citées, les biais sont documentés.

---

**Sources** : Statistique Canada (2025-2026) · DPB/PBO · Revenu Québec · ARC · Amnesty International (PTET, 2025) · UN Special Rapporteur (2024) · CCPA · CFIB (2025) · LSE (2024) · Digital News Report Canada (2025) · Edelman Trust Barometer (2024) · Portugal drug policy (EMCDDA) · NZ Prostitution Reform Act (2003) · TRC/CVR (2015) · StatCan Indigenous Languages (2021) · GMICP Media Concentration (2022)`,
  },
  {
    id: "justice-reparatrice",
    title: "Justice réparatrice, prisons et alternatives : quand chaque dollar de prison coûte 5x plus cher que la prévention",
    excerpt: "40 000 détenus au Canada coûtent 5 G$/an. La justice réparatrice coûte 3x moins cher que le tribunal et réduit la récidive de 30%. Et si on redirigeait une partie du budget carcéral vers le logement, la santé mentale et la prévention — ce qui marche VRAIMENT ?",
    date: "2026-07-23",
    category: "Justice & Société",
    slug: "justice-reparatrice-prisons-alternatives-couts-prevention",
    content: `Le Canada détient environ **40 000 personnes** dans ses prisons fédérales et provinciales. Coût annuel : **~5 milliards de dollars** (125 000$ par détenu·e par an). Taux de récidive dans les 2 ans suivant la libération : **~40%**. La prison est l'institution la plus chère et la moins efficace de l'État — et pourtant, on continue d'en construire.

## Le coût réel des prisons

| Poste | Coût annuel (Canada) |
|---|---|
| Prisons fédérales (~14 000 détenus) | 2,7 G$ |
| Prisons provinciales (~26 000 détenus) | 2,3 G$ |
| Coût par détenu·e | 125 000$/an |
| Surreprésentation autochtone | 32% des détenus fédéraux (5% de la population) |
| Surreprésentation noire | 9% des détenus fédéraux (4% de la population) |

Pour mettre 125 000$ en perspective, cela représente **plus que les frais de scolarité annuels à Harvard** (79 000$). Cela pourrait financer :
- **3 travailleur·euse·s sociaux·ales** à temps plein (40 000$/an chacun)
- **1 logement social construit et entretenu** (90 000$ capital + 35 000$ opération)
- **5 jeunes dans un programme intensif de prévention** (25 000$/an chacun)
- **1 programme EXIT** pour sortir 3 personnes d'un gang

## La justice réparatrice : ce que la science dit

Le programme Jerry Lee (Australie + Royaume-Uni, 1995-2004) est l'évaluation la plus rigoureuse jamais menée sur la justice réparatrice :

- **12 essais randomisés contrôlés** (RCT) — le gold standard scientifique
- **2 231 délinquants, 1 179 victimes**
- **Résultat** : réduction significative de la récidive, 80%+ de satisfaction des victimes
- **Coût** : 3x moins cher qu'un procès classique

Le mécanisme est simple : au lieu de demander « quelle punition pour l'accusé ? », la justice réparatrice demande « comment réparer le tort causé à la victime et à la communauté ? » Ce n'est pas du laxisme — c'est PLUS exigeant que la prison. Le délinquant doit faire face à sa victime, admettre sa responsabilité, et élaborer un plan concret de réparation.

### D'autres modèles qui fonctionnent

**Cercles de sentence autochtones (Canada)** : Les communautés des Premières Nations, Métis et Inuit pratiquent des formes de justice communautaire depuis des millénaires. L'article 718.2(e) du Code criminel (1996) reconnaît cette approche. Résultat : taux de récidive significativement inférieurs aux sentences carcérales.

**CAHOOTS (Eugene, Oregon, depuis 1989)** : Équipes mobiles infirmier·ère + travailleur·euse social·e répondent aux crises de santé mentale, d'itinérance et d'intoxication. 20% des appels 911 détournés. En 33 ans : **zéro blessure grave, zéro plainte pour violence**. Coût annuel : 2,1 M$ vs 60 M$+ pour l'équivalent policier.

**Cercles de paix (Brésil, favelas de São Paulo)** : Cercles hebdomadaires de résolution de conflits dans les écoles. Résultat : 40-60% de réduction des incidents violents.

**Housing First (États-Unis, Canada, Finlande)** : Logement permanent sans condition préalable (sobriété, traitement). 85% de rétention en logement après 2 ans. Réduction de 70% des interactions avec la police. Coût TOTAL (logement + services) : ~22 000$/an par personne. Coût de laisser une personne dans la rue (urgences, police, refuges, prisons) : ~55 000$/an.

## La redirection budgétaire : le calcul

Le Canada dépense environ **15 G$/an** dans le système pénal (police + tribunaux + prisons + probation). Si on redirigeait seulement **20% de ce budget (3 G$/an)** vers :

| Programme | Budget/an | Impact estimé |
|---|---|---|
| Logement social (Housing First) | 1,0 G$ | -30% criminalité de survie, -50% itinérance chronique |
| Équipes civiles de crise (CAHOOTS × 50 villes) | 0,3 G$ | -15% incarcérations pour troubles mentaux |
| Justice réparatrice (expansion nationale) | 0,2 G$ | -20% récidive, -10% population carcérale |
| Programmes EXIT gangs/extrême droite | 0,15 G$ | -25% membres actifs sur 5 ans |
| Prévention jeunesse + écoles temps plein | 1,0 G$ | -40% recrutement gangs sur 10 ans |
| Santé mentale communautaire | 0,35 G$ | -20% interactions police-santé mentale |

Après 10 ans, le système carcéral aurait **30-50% moins de détenus**, libérant des fonds supplémentaires dans un cercle vertueux.

## Le Portugal : la preuve par l'exemple

En 2001, le Portugal a **décriminalisé la possession de TOUTES les drogues** et redirigé les budgets de la répression vers le traitement et la réduction des risques. 20 ans plus tard :
- Overdoses mortelles : **÷ 4** (3 par million vs 70+ par million aux États-Unis)
- Nouveaux cas de VIH chez les usagers : **÷ 10**
- Consommation problématique : **en baisse**, surtout chez les jeunes
- Population carcérale pour drogues : **÷ 6**

Aucun des scénarios catastrophes prédits par les opposants ne s'est réalisé. Le Portugal n'est pas devenu un « narco-État ». Les jeunes ne se sont pas mis à consommer plus.

## Les objections (et pourquoi elles ne tiennent pas)

### « C'est du laxisme. Les criminels doivent être punis. »

La justice réparatrice est PLUS exigeante que la prison — elle force le délinquant à faire face à sa victime, à admettre sa responsabilité, et à RÉPARER concrètement. La prison est passive : on s'assoit dans une cellule et on attend.

### « On ne peut pas faire ça pour les crimes violents. »

La justice réparatrice ne REMPLACE pas l'incarcération pour les crimes violents graves — elle la COMPLÈTE. La sécurité publique prime. Mais même en prison, des programmes de dialogue victime-délinquant existent (Sycamore Tree, UK). Les victimes qui y participent rapportent une réduction significative de leur peur et de leur colère.

### « Ça coûte trop cher. »

Faux. Chaque dollar investi en prévention rapporte 2-25$ en coûts évités (Washington State Institute for Public Policy, analyse de centaines de programmes). La question n'est pas le coût — c'est sur QUOI on dépense.

### « Les gens ne se sentiront pas en sécurité. »

Le sentiment de sécurité est légitime. Mais la sécurité RÉELLE ne vient pas de plus de prisons — elle vient de communautés où les gens ont un toit, un revenu, des services de santé mentale, et des alternatives à la criminalité. Medellín (Colombie) est passée de 380 homicides/100k à 20/100k en investissant dans des bibliothèques, des écoles et des transports, pas dans des prisons.

## Ce que le simulateur permet d'explorer

Notre simulateur de redistribution intègre désormais un module **Crime & Précarité** (mode expert) qui permet de modéliser :

- ✅ **Cercles de justice réparatrice** : activez/désactivez et voyez l'impact sur la récidive et la population carcérale
- ✅ **Équipes civiles de crise (CAHOOTS)** : redirigez les appels non-criminels vers des professionnel·les de santé
- ✅ **Housing First** : logement garanti sans condition — réduction de la criminalité de survie
- ✅ **Décriminalisation des drogues** : modèle portugais — impact sur le marché noir et les arrestations
- ✅ **Justice réparatrice vs punitive** : comparez les coûts et les résultats
- ✅ **Alternatives à l'incarcération** : peines communautaires, travaux d'intérêt général, cercles de guérison

## 🔗 Explorez

👉 **[Accéder au simulateur](/simulator)** — activer le mode expert, section « Crime & Précarité »

👉 **[Consulter la documentation complète sur la justice réparatrice](/docs)**

---

**Sources** : Service correctionnel Canada (2024) · Jerry Lee Program (Sherman & Strang, 12 RCTs, 2015) · Washington State Institute for Public Policy · Portugal EMCDDA · CAHOOTS White Bird Clinic · TRC/CVR Canada (2015) · Housing First (Tsemberis, 2010) · Circulos de Paz São Paulo · Libera Terra Italy · UNODC · Statistique Canada`,
  },
  {
    id: "charite-depolitisation-democratie",
    title: "La charité contre la démocratie : comment le complexe caritatif-industriel dépolitise, appauvrit et détruit les services publics",
    excerpt: "Les banques alimentaires existent depuis 44 ans. Elles n'ont jamais disparu — elles ont crû de 82% depuis 2019. La charité n'est pas une solution à la pauvreté : c'est le MÉCANISME qui permet à l'État de se désengager. Voici comment philanthropie, fondations et ONG détruisent la démocratie — et ce qu'on peut faire.",
    date: "2026-07-25",
    category: "Démocratie & Société",
    slug: "charite-depolitisation-democratie-services-publics",
    content: `Nous avons un problème avec la charité.

Pas avec les bénévoles qui donnent leur temps. Pas avec les gens qui donnent 20$ par mois à une cause qui leur tient à cœur.

Le problème est **systémique**.

Le problème, c'est que la charité — en tant qu'INSTITUTION — est devenue le principal outil de dépolitisation des inégalités dans nos sociétés. Elle permet aux gouvernements de se désengager. Elle permet aux milliardaires de se donner une image de bienfaiteurs. Elle permet aux corporations de faire du branding sur la pauvreté qu'elles contribuent à créer.

Et elle nous fait croire — à nous, citoyens — que la pauvreté est une question de GÉNÉROSITÉ plutôt qu'une question de JUSTICE.

## Le complexe caritatif-industriel : 302 G$ par année

Le secteur caritatif canadien, c'est :

- **86 000 organismes** de bienfaisance enregistrés
- **302 G$** de revenus annuels
- **17,5 G$** en dons déclarés aux impôts
- **4,2 G$** en dépenses fiscales (le gouvernement fédéral et provincial renoncent à 4,2 G$ de revenus pour subventionner les dons de charité)
- **26%** de frais administratifs et de collecte de fonds en moyenne
- **155 000$** de salaire moyen pour un CEO d'OBNL (les 100 plus gros gagnent 350 000$+)

Ce n'est pas un secteur « amateur » ou « communautaire ». C'est une INDUSTRIE. Une industrie qui dépend structurellement de l'existence de la pauvreté pour fonctionner.

Et une industrie qui a un intérêt objectif à ce que la pauvreté ne soit JAMAIS éliminée.

## Les banques alimentaires : 44 ans de « solution temporaire »

Les premières banques alimentaires au Canada ont ouvert en 1981. Elles étaient présentées comme une **solution temporaire** à une crise passagère.

44 ans plus tard :

- **2 millions** de visites par mois (2024)
- **+82%** depuis 2019
- **18,4%** des ménages canadiens en insécurité alimentaire (2023, contre 12,7% en 2019)
- **62%** des banques alimentaires ont des sponsors corporatifs majeurs

Les banques alimentaires ne sont PAS une solution temporaire. Elles sont devenues des **institutions permanentes** qui :

1. **Normalisent la pauvreté** : on s'habitue à voir des files d'attente pour manger, comme si c'était normal dans un pays du G7
2. **Déresponsabilisent l'État** : pourquoi investir dans l'aide sociale si « la communauté s'en occupe » ?
3. **Permettent le branding corporatif sur la misère** : Loblaws, Walmart, Metro — les mêmes entreprises qui paient des salaires de pauvreté — apposent leur logo sur des boîtes de conserve données aux personnes qu'elles maintiennent dans la pauvreté
4. **Emploient des CEO à 200 000$** pour gérer la pénurie — pas pour l'éliminer

Comme l'écrit le chercheur Graham Riches : « Les banques alimentaires sont devenues les piliers d'un filet de sécurité sociale privatisé, sous-financé, et non-démocratique. »

## La philanthropie des milliardaires : un abri fiscal, pas de la générosité

Les grandes fondations — Gates (50 G$), Rockefeller, Weston, Thomson — sont présentées comme des modèles de générosité.

En réalité, la philanthropie des milliardaires est :

### 1. Un abri fiscal massif

Quand un milliardaire donne des actions à sa fondation, il ne déclenche **AUCUN gain en capital**. L'impôt qu'il aurait dû payer sur la vente de ces actions est définitivement effacé. Le public subventionne ce « don » à hauteur de 53% (taux marginal supérieur).

L'Institute for Policy Studies a calculé que pour chaque dollar donné par un milliardaire américain, **74 cents** proviennent des contribuables — en impôts non perçus.

### 2. Un pouvoir politique sans mandat démocratique

Bill Gates a plus d'influence sur la santé mondiale que l'Organisation Mondiale de la Santé. Sa fondation siège au conseil de l'OMS, de GAVI (vaccins), du Financial Times. Personne n'a élu Bill Gates. Personne ne peut le destituer. Mais il décide quelles maladies sont des priorités mondiales et lesquelles sont ignorées.

C'est la définition d'un déficit démocratique.

### 3. Un outil de légitimation des inégalités

La philanthropie permet aux ultra-riches de se présenter comme des bienfaiteurs tout en maintenant intact le système qui produit les inégalités qu'ils prétendent combattre. Jeff Bezos donne 10 G$ pour le climat — mais Amazon émet 71 millions de tonnes de CO2 par an. La fondation Gates finance des vaccins — mais Microsoft a évité des milliards en impôts via l'optimisation fiscale.

Comme l'écrit Anand Giridharadas dans *Winners Take All* : « Les élites mondiales ont compris qu'il est plus facile de réparer les dégâts du capitalisme avec de la philanthropie que de changer le capitalisme lui-même. »

## Comment la charité détruit la démocratie : 6 techniques de dépolitisation

### 1. L'individualisation des problèmes systémiques

73% des reportages médiatiques sur la pauvreté utilisent un cadrage de « responsabilité individuelle » : mauvais choix de vie, paresse, manque d'éducation financière. Seulement 12% mentionnent des causes STRUCTURELLES : inégalités de salaire, héritage, discrimination systémique, politiques d'austérité.

Résultat : la pauvreté est perçue comme une faute morale, pas comme un échec politique.

### 2. TINA (There Is No Alternative)

« On n'a pas le choix. » « C'est comme ça que le monde fonctionne. » « On ne peut pas lutter contre le marché. »

Ce discours — popularisé par Margaret Thatcher — rend toute contestation du capitalisme littéralement impensable. Si le capitalisme est une fatalité naturelle (comme la gravité), pourquoi en débattre ?

Sauf que le capitalisme est un CHOIX politique. Des alternatives existent et fonctionnent : pays nordiques, coopératives (Mondragon, 80 000 employés-propriétaires), planification démocratique, budgets participatifs.

### 3. La philanthropie comme soupape de sécurité

Les milliardaires créent des problèmes (inégalités, pauvreté, pollution) avec leur modèle d'affaires, puis se présentent comme les héros qui les résolvent avec leur philanthropie. C'est le pompier-pyromane.

### 4. Les ONG comme sous-traitants de l'État

L'État externalise ses responsabilités sociales vers des ONG/OBNL qu'il sous-finance. Ces organismes deviennent dépendants des subventions gouvernementales et s'autocensurent par peur de perdre leur financement. Résultat : le secteur communautaire ne peut plus critiquer le gouvernement qui le finance.

### 5. La concentration des médias

Postmedia (USA) contrôle 90% des quotidiens canadiens. Bell Media, Quebecor — tous contrôlés par des milliardaires. Ces propriétaires ne publieront jamais d'enquêtes sur l'évasion fiscale ou la concentration des richesses : ces sujets menacent directement leurs intérêts de classe.

### 6. Le langage technocratique

« Assainissement des finances publiques. » « Modernisation de l'État. » « Rationalisation des dépenses. » Tout un vocabulaire qui masque des choix politiques conservateurs sous un vernis de neutralité technique. L'économie est présentée comme une science dure, pas comme un champ de bataille idéologique.

## La charité coûte plus cher que l'État — et fait moins bien

C'est un fait peu connu mais bien documenté :

- **Programmes gouvernementaux d'aide directe** (Sécurité de la vieillesse, Allocations familiales, PCU) : **90-94%** des fonds arrivent directement aux bénéficiaires
- **Organismes de charité** : **68-74%** arrivent aux bénéficiaires après frais administratifs et de collecte (moyenne 26%)

La charité coûte PLUS CHER par dollar d'aide reçue que les transferts gouvernementaux directs. Et contrairement à l'État, la charité n'a aucun compte à rendre aux citoyens : vous ne pouvez pas « voter » pour changer la mission de la Fondation Gates.

## Ce qu'on peut faire : 8 réformes concrètes

Notre simulateur permet désormais de modéliser ces réformes :

### Secteur caritatif
1. **Plafonner les frais administratifs à 15%** (actuellement 26% en moyenne)
2. **Transparence obligatoire** : salaires des CEO, contrats >100k$, composition des CA
3. **Interdire les membres corporatifs aux CA** des OBNL (62% des banques alimentaires ont des sponsors corporatifs)

### Fiscalité
4. **Remplacer la déduction pour dons par un crédit d'impôt uniforme** : une déduction donne 53% de subvention au plus riche, 15% au plus pauvre. Un crédit uniforme traite tous les dons également
5. **Imposer les fondations philanthropiques** comme des entreprises (95 G$ d'actifs libres d'impôt au Canada)
6. **Rediriger les 4,2 G$/an de dépenses fiscales** vers les services publics directs (santé, logement, éducation)

### Démocratie
7. **Éducation civique et médiatique obligatoire** (modèle finlandais — #1 mondial en résistance à la désinformation)
8. **Interdire les dons corporatifs aux partis politiques** : les entreprises ne sont pas des citoyennes

## La charité est un patch. La justice est un droit.

Il ne s'agit pas d'être « contre la charité ». Il s'agit de reconnaître que dans une société riche comme le Canada (7e PIB/habitant mondial), des gens ne devraient pas dépendre de la bonne volonté des autres pour manger.

La nourriture n'est pas une faveur. Le logement n'est pas une récompense. La santé n'est pas un privilège.

Ce sont des DROITS.

Et les droits ne se quémandent pas dans une banque alimentaire avec un logo de Loblaws sur la porte. Ils s'exigent — et se garantissent par des politiques publiques, pas par des campagnes de collecte de fonds.

## 🔗 Explorez

👉 **[Accéder au simulateur](/simulator)** — activer le mode expert, section « Dépolitisation & Démocratie »

👉 **[Consulter le glossaire](/glossaire)** — 120+ termes documentés et sourcés

---

**Sources** : Banques alimentaires Canada — Bilan-Faim (2024) · ARC — Charities Directorate · Carleton University PARG note 2024-41 · Institute for Policy Studies — True Cost of Billionaire Philanthropy · Giridharadas — Winners Take All (2018) · McGoey — No Such Thing as a Free Gift (2015) · Reich — Just Giving (2018) · Riches — Food Banks and the Welfare Crisis (2002) · SAGE — Corporate Domination of Food Banks (2022) · Palgrave Communications — Exclusion of the People (2017) · Fisher — Capitalist Realism (2009) · CBPP — Government Efficiency (2024) · Digital News Report Canada (2025)`,
  },


  {
    id: "mythes-logement-abordable",
    title: "Pourquoi la crise du logement n'est pas une fatalité — Mythes, données et solutions pour Montréal",
    excerpt: "25 000 logements vacants à Montréal, 70% de hausse des loyers en 10 ans. Démontons les mythes qui paralysent le débat sur le logement.",
    date: "2026-09-03",
    category: "Économie",
    slug: "mythes-logement-abordable-montreal",
    content: `> « Le logement est un droit humain, pas une marchandise. » — Leilani Farha, Rapporteuse spéciale de l'ONU

---

## Le problème : une crise fabriquée

À Montréal, le loyer moyen est passé de **617 $ en 2006 à 1 291 $ en 2025** — une hausse de **70 %** en deux décennies. Une augmentation de 6 % supplémentaires pourrait précipiter **30 000 personnes** dans l'insécurité financière. Pendant ce temps, près de **25 000 logements** restent vacants sur l'île de Montréal, selon les données d'Hydro-Québec analysées par Radio-Canada (Schué, 2025).

Le parc de tentes de la rue Notre-Dame a atteint **près de 100 tentes** en 2026 — un record. Et on nous répète que la solution est simple : « il suffit de construire plus ».

**La réalité est plus complexe.** Ce texte examine **neuf mythes** qui paralysent le débat sur le logement, en les confrontant aux données empiriques et aux exemples internationaux.

---

## Mythe 1 : « Construire plus de logements, point final »

### Ce qu'on nous dit
> « Le marché réglera le problème si on élimine le zonage et qu'on laisse construire. L'offre créera l'abordabilité par ruissellement. »

### La réalité
Les études empiriques montrent un tableau **nuancé**. Oui, augmenter l'offre ralentit la croissance des loyers à l'échelle régionale (Been et al., 2019). Mais le « ruissellement » prend **des décennies** dans les marchés à haute pression, et les logements neufs de marché sont structurellement inabordables pour les ménages à faible revenu (Nestor & Anacker, 2024). À Montréal, le taux d'inoccupation a légèrement augmenté en 2025 — **sans effet sur l'abordabilité** pour les plus précaires.

> **La construction privée seule ne produit pas d'abordabilité. Elle produit du profit.**

**Ce que Montréal devrait faire :** Conditionner les permis de construction à un pourcentage de logements abordables (inclusionary zoning), comme le Règlement pour une métropole mixte (20-20-20).

---

## Mythe 2 : « Le logement social coûte trop cher et ne marche pas »

### Ce qu'on nous dit
> « Les HLM sont des gouffres financiers. C'est devenu des ghettos. »

### La réalité
Ce mythe confond **logement social résiduel** (modèle anglo-saxon) et **logement social universel** (modèle viennois).

**Vienne, Autriche :** 60 % de la population en logement municipal ou subventionné. Loyers à 20-25 % du revenu (contre 40-50 % à Montréal). Financement initial par une taxe de luxe (taxe Breitner). Les *Gemeindebauten* incluent bibliothèques, jardins d'enfants, espaces verts. 220 000 unités municipales.

**Singapour :** 80 % de la population en logement public (HDB). Sous un gouvernement capitaliste et anticommuniste. La question n'est pas le système politique — c'est la décision politique de traiter le logement comme un droit.

**Vietnam :** Plan de 1 million de logements sociaux (Décision 338/QD-TTg, 2023). L'État fournit le terrain, les entreprises publiques construisent. Résultat mitigé (seulement 10 % atteint en 2024) mais approche systémique. Le Vietnam consacre ~2 % du PIB au logement social — le Canada, moins de 0,1 %.

**Cuba :** Droit constitutionnel au logement (article 83). Problème : pénurie chronique de matériaux, détérioration. Depuis 2011, construction privée autorisée. Leçon : propriété étatique sans investissement = dégradation. Vienne fait mieux.

**Chine :** 70 millions d'unités de logement social construites (2008-2023). Mais le système du *hukou* exclut les migrants ruraux. Leçon : construire massivement est possible — l'universalité d'accès est essentielle.

**New York 2026 :** Programme *City of Yes for Housing Opportunity* — fin du zonage unifamilial, bonus de densité, légalisation des ADU. Objectif : 100 000 logements en 15 ans. Résultats préliminaires : +14 % de permis, 35 % abordables. Leçon : la réforme du zonage fonctionne dans un marché dense, mais doit protéger les plus vulnérables.

**Montréal :** 1 300 coopératives d'habitation au Québec. *Bâtir son quartier* : 16 000 unités dans 479 projets. Sous-financé chroniquement depuis le retrait fédéral de 1993.

> **Le logement social n'est pas un échec. C'est un succès qu'on a cessé de financer.**

---

## Mythe 3 : « Le contrôle des loyers empire toujours la situation »

### Ce qu'on nous dit
> « Tous les économistes sont d'accord : le contrôle des loyers réduit l'offre et nuit aux locataires. »

### La réalité
La recherche est **beaucoup plus nuancée** : à court terme, le contrôle réduit les loyers et augmente de ~20 % la rétention des locataires (DIW Berlin, 2024). À long terme, des contrôles *stricts* peuvent réduire l'offre de 15-32 % (Monràs & García-Montalvo, 2024, Catalogne).

Mais la question clé est le **design** : le modèle québécois (TAL, clause F) protège les locataires existants sans décourager la construction neuve. Le vrai problème : l'absence de contrôle des loyers **entre deux locataires** — les propriétaires maximisent les hausses au changement de bail, créant un incitatif au *renoviction*.

> **Ce n'est pas le contrôle des loyers qui réduit l'offre — c'est la financiarisation. Et il faut réguler les hausses inter-locataires.**


---

## Mythe 4 : « L'itinérance, c'est une question de santé mentale et de toxicomanie »

### Ce qu'on nous dit
> « Les sans-abris sont dans la rue à cause de leurs problèmes personnels. »

### La réalité
La première cause d'itinérance au Canada est **la perte de logement pour des raisons économiques** — pas la maladie mentale. Le modèle **Housing First** (logement inconditionnel d'abord, services ensuite) fait ses preuves.

**Finlande, preuve de concept :** itinérance réduite de 70 % (2008-2022). Programmes PAAVO (2008-2011) et AUNE (2016-2019). Coût net neutre ou positif — chaque personne logée coûte moins cher en services d'urgence et justice (ROI 1:1,2 à 1:1,5). La Finlande est le **seul pays de l'UE où l'itinérance diminue**.

**Montréal :** protocoles de « zones de tolérance » adoptés, un progrès. Mais insuffisant sans investissement massif en logement permanent avec soutien.

> **L'itinérance est un problème de logement. La solution, c'est le logement.**

---

## Mythe 5 : « Airbnb et la spéculation n'ont qu'un effet marginal »

### Ce qu'on nous dit
> « Les locations court terme, c'est une fraction minuscule du marché. »

### La réalité
Les études causales (Wachsmuth & St-Hilaire, McGill UPGO, 2026) montrent un impact mesurable : les annonces commerciales réduisent l'offre locative et augmentent les loyers. Après restrictions, les loyers baissent.

**Montréal :** appliquer rigoureusement la résidence principale avec vérification croisée (Revenu Québec, Hydro). Amendes dissuasives : 10 000 $/infraction.

---

## Mythe 6 : « Le logement vide, c'est marginal »

### Ce qu'on nous dit
> « Quelques propriétés d'investisseurs étrangers. Une goutte d'eau. »

### La réalité
Radio-Canada (Schué, 2025) a identifié **près de 25 000 logements vacants** sur l'île de Montréal via les données Hydro-Québec — l'équivalent de plusieurs années de construction. Vancouver a généré 142 M$ avec sa taxe sur les logements vacants depuis 2017.

**Montréal :** registre obligatoire, taxe de 3 % (5 % non-résidents), revenus → logement social. La spéculation finance la solution.

> **25 000 logements vides dans une crise du logement, c'est un choix politique. Pas une fatalité.**


---

## Mythe 7 : « Le socialisme/communisme ne peut pas résoudre la crise du logement »

### Ce qu'on nous dit
> « Les politiques socialistes de logement ont toujours échoué. Les HLM soviétiques — des blocs gris sans âme. Le marché est le seul système qui fonctionne. »

### La réalité
Ce mythe est le **verrou idéologique** qui empêche toute discussion sérieuse.

**1. Le « socialisme réel » n'a jamais priorisé le logement social universel.** Les HLM soviétiques étaient une réponse d'urgence à 1945 (25 millions de sans-abris). Les comparer aux *Gemeindebauten* viennois financés par une taxe de luxe, c'est comparer une solution d'urgence à un projet de société.

**2. Vienne : 100 ans de socialisme municipal réussi.** 65 000 logements construits en 15 ans (1919-1934) avec standards élevés : lumière naturelle, eau courante, espaces verts. Financement : taxe Breitner sur le luxe. Vienne est classée « ville la plus agréable à vivre » (The Economist, 2022-2024).

**3. Singapour : 80 % en logement public sous un gouvernement capitaliste.** L'État possède 90 % du territoire. La question n'est pas le système politique — c'est la décision de traiter le logement comme un bien public.

**4. Le modèle coopératif québécois : propriété sociale dans une économie de marché.** 1 300 coopératives, loyer basé sur le coût réel, autogestion. Sort le logement de la spéculation sans nationalisation.

**5. Vietnam, Chine, Cuba : leçons contrastées.** Vietnam (plan 1M de logements, mais lenteur bureaucratique). Chine (70M d'unités, mais ségrégation par le *hukou*). Cuba (droit constitutionnel, mais pénurie de matériaux). Leçon commune : l'universalité et l'investissement continu sont essentiels.

**6. New York 2026 : la voie réformiste.** *City of Yes* — réforme du zonage, 100 000 logements visés. +14 % de permis en 2026. Fonctionne, mais doit protéger les plus vulnérables.

> **Tous les modèles réussis partagent un point commun : le logement est un bien social, pas un actif financier. Le système politique est secondaire. La volonté d'extraire le logement du marché spéculatif est primaire.**

---

## Mythe 8 : « L'immigration est la cause de la crise du logement »

### Ce qu'on nous dit

> « On fait rentrer 500 000 personnes par an et on n'a pas assez de logements. Le calcul est simple. Fermez les frontières et les loyers vont baisser. »

### La réalité

Ce mythe est le plus instrumentalisé politiquement — et le plus trompeur dans sa simplicité apparente.

**1. La corrélation n'est pas une causalité.** En 2023, la population canadienne a augmenté de 3,2 % (la plus forte hausse depuis 1957), portée par ~805 000 résidents non permanents et ~472 000 résidents permanents (Statistique Canada). Dans le même temps, les loyers ont grimpé. Mais cette coïncidence temporelle masque la cause réelle : **la construction de logements est structurellement déficiente depuis 30 ans, bien avant l'accélération migratoire récente.**

**2. La SCHL estime le déficit à 3,5 millions d'unités** d'ici 2030 pour rétablir l'abordabilité. Il faudrait **doubler** le rythme de construction annuel (de ~240 000 à 430 000-480 000), et ce **indépendamment des niveaux d'immigration**. Même si le Canada fermait ses frontières demain, la pénurie accumulée depuis 1993 continuerait de faire pression sur les prix.

**3. Les immigrants construisent les logements.** Le secteur de la construction au Canada dépend massivement de la main-d'œuvre immigrante : environ **25 % des travailleurs de la construction** sont immigrants, et ce pourcentage grimpe à **40-50 % dans les grands centres urbains** (Statistique Canada, 2024). Sans immigration, la capacité de construire les logements nécessaires s'effondrerait — aggravant la crise au lieu de la résoudre.

**4. L'effet net à long terme est neutre ou positif.** Le Bureau du Directeur parlementaire du budget (DPB, 2025) conclut que l'immigration augmente la demande de logements à court terme (décalage offre-demande), mais qu'à long terme, l'apport de main-d'œuvre dans la construction et l'élargissement de l'assiette fiscale permettent de financer davantage de logements sociaux et d'infrastructures.

**5. Le cadrage « immigration = crise » est une diversion.** Le rapport *Do Immigrants Cause Higher Housing Prices?* (Future Skills Centre, 2025) identifie les vrais déterminants : financiarisation, zonage restrictif, retrait de l'État fédéral depuis 1993, et spéculation — les mêmes causes que nous détaillons ci-dessous. Blâmer l'immigration permet d'éviter de parler de ces politiques.

**6. Les immigrants sont disproportionnément vulnérables à la crise.** Loin d'en être la cause, les nouveaux arrivants sont parmi les plus touchés : taux de propriété plus bas, loyers moyens plus élevés (car concentrés dans les grands centres), discrimination sur le marché locatif, surpeuplement des logements. L'ironie est cruelle : on les accuse de causer la crise pendant qu'ils en sont les premières victimes.

> **Couper l'immigration sans construire de logements, c'est comme blâmer les passagers pour la pénurie de canots de sauvetage. Le bateau a été construit sans eux — et ils sont les premiers à bord à construire les canots.**

---

## Mythe 9 : « Être propriétaire ou locataire, ça revient au même — un loyer ou une hypothèque, c'est pareil »

### Ce qu'on nous dit

> « Je n'ai jamais aspiré à la propriété. Payer un loyer ou payer une hypothèque, dans les deux cas tu paies pour te loger. Je préfère la liberté de la location. »

### La réalité

Cette confusion n'est pas une erreur individuelle. **C'est un symptôme de la manière dont le capitalisme a naturalisé le chemin (l'endettement hypothécaire) au point de cacher la destination (la propriété de son propre toit).** La personne qui tient ce discours confond trois choses distinctes : le besoin de se loger, le mode d'accès au logement, et la propriété du logement.

**1. La différence fondamentale entre loyer et hypothèque : l'équité**

Chaque dollar de loyer est **perdu à jamais**. Chaque dollar de remboursement de capital hypothécaire est **de l'épargne forcée** — il construit votre avoir propre (équité). Même si les mensualités sont identiques :

| | Loyer de 2 000 $/mois | Hypothèque de 2 000 $/mois (1 200 $ intérêt + 800 $ capital) |
|---|---|---|
| Après 1 an | 0 $ d'avoir | 9 600 $ d'avoir |
| Après 10 ans | 0 $ d'avoir | 96 000 $ d'avoir + prise de valeur probable |
| Après 25 ans | 0 $ d'avoir | Logement payé — valeur nette de 400 000 $ à 800 000 $ (marché de Montréal) |

La réponse classique : « Oui, mais je peux *investir la différence* entre le loyer et ce que coûterait une hypothèque ! »

**Ce raisonnement est mathématiquement vrai dans un tableur. Il est sociologiquement faux dans la vraie vie.**

**2. Le mythe du « je vais investir la différence »**

L'étude de Bernstein et Koudijs (NBER/CFPB, 2021), *The Mortgage Piggy Bank*, démontre que **pour chaque dollar de capital hypothécaire remboursé, la valeur nette des ménages augmente de près d'un dollar.** Pourquoi ? Parce que les gens **ne réduisent pas leur consommation pour investir la différence** — le remboursement hypothécaire est la SEULE épargne qu'ils maintiennent de façon disciplinée sur 25 ans.

L'hypothèque est ce qu'on appelle un **dispositif d'épargne forcée** (*forced savings mechanism*). Comme les cotisations au RRQ : on ne les « choisit » pas, et c'est précisément pour ça qu'elles fonctionnent. L'humain moyen n'est pas un investisseur rationnel optimisant son portefeuille sur 30 ans — c'est une personne qui, si l'argent reste dans son compte, le dépense.

L'analyse de PWL Capital (2025) sur la période 2005-2024 montre que « louer + investir la différence » peut effectivement produire une valeur nette comparable à l'achat — **mais seulement si l'investisseur maintient une discipline parfaite pendant 20-33 ans, ne retire jamais l'argent pour une urgence, et obtient des rendements de marché constants.** En pratique, moins de 5 % des locataires épargnent et investissent la différence de façon systématique (source : RBC Economics, 2024).

> **Le problème n'est pas que « louer + investir » soit mathématiquement faux. Le problème est que la mathématique décrit un être humain qui n'existe pas.**

**3. Les données : l'écart de richesse propriétaires vs locataires**

Selon l'Enquête sur la sécurité financière de Statistique Canada (2023) :
- **Valeur nette médiane des propriétaires : ~1 380 000 $**
- **Valeur nette médiane des locataires : ~274 000 $**
- **Écart : 5 fois**

Et cet écart n'est pas seulement dû au revenu (les propriétaires gagnent en moyenne 114 000 $/an vs 60 000 $/an pour les locataires — mais cet écart de revenu ne représente qu'un facteur de 1,9×, alors que l'écart de richesse est de 5×). Le logement *crée* de la richesse au-delà du simple revenu, via :
- L'épargne forcée du capital hypothécaire
- L'appréciation du bien (exonérée d'impôt sur la résidence principale)
- L'effet de levier (vous gagnez la prise de valeur sur la totalité de la maison, pas seulement sur votre mise de fonds)

Chez les jeunes ménages (moins de 35 ans), les propriétaires ont une valeur nette **10 fois supérieure** à celle des locataires du même âge. À l'approche de la retraite (55-64 ans), l'écart atteint **30 fois** — parce que 25 ans d'accumulation d'équité ont fait leur œuvre pendant que le locataire a payé 25 ans de loyer sans rien accumuler.

L'IRIS (2024), dans son analyse *Les inégalités entre locataires et propriétaires vont-elles s'accroître ?*, conclut que la crise actuelle du logement **aggrave mécaniquement cet écart** : ceux qui ne peuvent pas accéder à la propriété aujourd'hui seront encore plus pauvres demain, non pas à cause de mauvais choix individuels, mais à cause d'un système qui a fait de la propriété le principal mécanisme de constitution de patrimoine — tout en en fermant l'accès.

**4. La confusion chemin/objectif : l'hypothèque bancaire n'est pas la seule forme de propriété**

C'est ici que l'analyse devient politique — et c'est probablement la source de la confusion de cette personne qui « n'aspire pas à la propriété ».

Le capitalisme a réussi une opération idéologique remarquable : **faire croire que propriété = hypothèque bancaire.** Comme si la seule façon d'être propriétaire de son logement était de s'endetter pendant 25 ans auprès d'une banque privée. Cette équation implicite pousse certaines personnes à rejeter la propriété *parce qu'elles rejettent la servitude bancaire* — sans réaliser qu'elles rejettent du même coup la sécurité d'occupation, l'autonomie, et l'accumulation de patrimoine.

**Ce n'est pas la propriété qu'elles rejettent. C'est l'hypothèque. Et l'hypothèque n'est qu'UN chemin parmi d'autres :**

- **La coopérative d'habitation :** vous êtes collectivement propriétaire avec les autres résident·e·s. Pas de banque, pas de mise de fonds individuelle de 50 000 $. Loyer basé sur le coût réel. 1 300 coopératives existent déjà au Québec.
- **La fiducie foncière communautaire (Community Land Trust) :** la communauté possède le terrain, vous possédez le bâtiment (ou les deux sont possédés collectivement). Le prix de revente est plafonné pour rester abordable à perpétuité. Modèle utilisé avec succès à Boston, Burlington, Londres, Bruxelles. Montréal en a créé une première en 2021 (Fiducie foncière de la Communauté Milton-Parc).
- **L'autoconstruction et les coopératives de construction :** vous construisez vous-même, sans promoteur privé, sans marge de profit de 15-20 %. Réduit le coût de 30-50 %. Possible collectivement (habitats groupés, cohousing).
- **Le bail emphytéotique (99 ans) :** vous êtes propriétaire du bâtiment, la Ville ou une fiducie reste propriétaire du terrain. Vous ne payez pas le prix du terrain — seulement celui du bâtiment. Vienne et Singapour utilisent ce modèle à grande échelle.
- **L'héritage, la donation, la succession familiale :** posséder sans passer par une banque. Ce n'est pas « de la chance » — c'est le fonctionnement normal de toute société où le logement n'est pas une marchandise.

> **Refuser la propriété parce qu'on refuse les banques, c'est comme refuser de manger parce qu'on refuse les supermarchés. La solution n'est pas de renoncer au repas — c'est de changer de fournisseur.**

**5. « La liberté » de la location : une liberté de précarité**

L'argument « je préfère la liberté de pouvoir déménager n'importe quand » mérite d'être examiné :
- **Être propriétaire n'empêche pas de déménager.** On vend, on loue son bien, on le met en gestion. La « liberté » du locataire est un argument pour les personnes qui *peuvent* déménager — c'est-à-dire celles qui ont les moyens de payer un nouveau dépôt, les frais de déménagement, et un loyer potentiellement plus élevé.
- **Le locataire n'est pas « libre » — il est à la merci du propriétaire.** Rénoviction. Reprise de logement. Hausse de loyer entre deux locataires (non régulée au Québec). Vente de l'immeuble à un nouveau propriétaire qui veut « optimiser » les loyers. Un propriétaire-occupant ne subit RIEN de tout cela.
- **La liberté, c'est de contrôler son propre toit.** Ne pas avoir à demander la permission pour peindre un mur, avoir un animal, accueillir un·e proche, adapter le logement à un handicap, faire du bruit après 22h sans crainte d'expulsion.

**6. Les vrais coûts de la propriété — et pourquoi ils ne changent pas la conclusion**

Soyons honnêtes : être propriétaire coûte cher *au-delà* de l'hypothèque. Ces coûts sont réels. Mais les ignorer, comme les gonfler pour justifier la location, sont deux erreurs symétriques.

| Coût | Montant typique (Montréal) | Contrepartie locative équivalente |
|---|---|---|
| Taxes municipales et scolaires | 3 000 $ - 6 000 $/an | Incluses dans le loyer (le propriétaire les refile) |
| Entretien et réparations | ~1 % de la valeur/an (5 000 $ - 8 000 $) | Inclus dans le loyer — mais exécuté *quand le proprio veut* |
| Assurance habitation | 800 $ - 1 500 $/an | Assurance locataire : 300 $ - 500 $/an (écart : ~700 $) |
| Frais de condo (si applicable) | 200 $ - 600 $/mois | Inclus dans le loyer |
| Taxe de bienvenue (droits de mutation) | ~1 % du prix d'achat (ponctuel) | Aucune — mais le proprio la paie à chaque transaction |
| Notaire, inspection, déménagement | 3 000 $ - 5 000 $ (ponctuel) | Déménagement seulement (1 000 $ - 2 000 $) |
| Intérêts hypothécaires (portion non-récupérable) | Variables selon taux — à 5 %, ~60 % de la mensualité les premières années | 100 % du loyer est non-récupérable |
| SCHL (si mise de fonds < 20 %) | 2,8 % - 4 % du prêt (ajouté au capital) | Aucune |

**La comparaison honnête :**

Sur 25 ans, un propriétaire montréalais avec une maison de 500 000 $ paie environ :
- **150 000 $ - 200 000 $** d'intérêts hypothécaires (perdus)
- **100 000 $ - 150 000 $** de taxes municipales (perdues)
- **120 000 $ - 200 000 $** d'entretien (perdus)
- **15 000 $ - 25 000 $** de frais ponctuels (taxe de bienvenue, notaire, inspection)
- **TOTAL perdu : ~400 000 $ - 575 000 $**

Pendant ce temps, un locataire avec un loyer équivalent (2 000 $/mois, indexé 2 %/an) paie :
- **~730 000 $** de loyer (INTÉGRALEMENT perdus)

**Différence nette en faveur du propriétaire : 155 000 $ - 330 000 $.** Et ceci AVANT la prise de valeur du bien (historiquement 3-5 %/an à Montréal, soit potentiellement 500 000 $ - 1 000 000 $ de gain en capital — totalement exonéré d'impôt pour la résidence principale).

> **Même en comptant TOUS les coûts cachés, être propriétaire revient moins cher à long terme que louer — et en plus, il vous reste la maison.**

Et pour celles et ceux qui répondent « mais l'entretien, c'est du temps et du stress », la réponse est oui. C'est vrai. Mais :
- En coopérative, l'entretien est collectif — on se le partage
- En logement municipal (Vienne), c'est la Ville qui s'en occupe
- Et pour un propriétaire solo, 5 000 $/an d'entretien, c'est 400 $/mois — largement compensé par le fait qu'après 25 ans, le loyer est à 0 $ alors que le locataire paie encore (et pour toujours)

> **Les coûts de la propriété ne sont pas un argument contre la propriété. Ce sont un argument contre le modèle où chaque ménage doit gérer sa propriété seul, comme une petite entreprise de logement. La solution n'est pas « rester locataire d'un propriétaire privé » — c'est « mutualiser la propriété pour mutualiser les coûts » (coopératives, logement municipal).**

**7. Ce que ça révèle sur l'idéologie capitaliste**

Qu'une personne en vienne à dire sincèrement « je ne vois pas la différence entre payer un loyer et payer une hypothèque » est un **triomphe de la naturalisation capitaliste.**

Le capitalisme a réussi à :
1. Faire de la propriété privée à crédit bancaire le SEUL modèle de propriété envisageable
2. Rendre ce modéle tellement répulsif (endettement à vie, stress financier, dépendance aux taux d'intérét) que des gens préférent renoncer à la propriété elle-même
3. Pendant ce temps, cette renonciation les maintient dans un systéme où leur loyer enrichit un propriétaire-investisseur — transfert net de richesse du locataire pauvre vers le propriétaire riche

**Le piège est parfait :** si tu acceptes l'hypothèque, tu enrichis la banque (intérêts). Si tu refuses l'hypothèque et restes locataire, tu enrichis le propriétaire (loyer). **Dans les deux cas, tu ne possèdes rien à la fin — sauf que dans le premier, il te reste la maison.**

La sortie de ce piège n'est ni « tous propriétaires avec hypothèque » ni « tous locataires libres ». Elle est :
- **Propriété collective sans endettement bancaire** (coopératives)
- **Propriété du sol par la collectivité, propriété du bâti par l'habitant** (fiducie foncière, bail emphytéotique)
- **Logement municipal universel** (modèle viennois : tu es locataire de la Ville, pas d'un propriétaire privé. Et la Ville ne va pas te rénovicter pour maximiser le rendement.)

> **Le débat « propriété privée vs location » est un faux débat fabriqué par le capitalisme pour cacher la seule question qui compte : qui possède le SOL, et dans quel but ? Si le sol appartient à la collectivité et que le bâti appartient à l'habitant (ou à la collectivité), la question hypothèque/disparait d'elle-même.**

---

## Les causes structurelles de la crise

### 1. La financiarisation du logement
Depuis 2008, les investisseurs institutionnels (REITs) traitent l'immobilier résidentiel comme une classe d'actif. Au Canada, les REITs détiennent 200 000+ unités locatives — actionnaires exigent 5-8 % de rendement. L'ONU (Farha, 2017) dénonce cette financiarisation comme une violation du droit au logement.

### 2. Le retrait de l'État fédéral
Seul pays du G7 sans stratégie nationale continue. 1993 : fin du financement fédéral des nouveaux logements sociaux. Perte nette estimée : 100 000 unités. 2017 : Stratégie nationale (82 G$/10 ans) — mais la SCHL estimait le besoin à 300 G$.

### 3. La spéculation foncière et la vacance
Taux bas (2010-2022) → prix gonflés. Exemption du gain en capital sur résidence principale (~10 G$/an de subvention invisible). Aucune contrainte sur l'achat de multiples propriétés.

### 4. L'inégalité des revenus
Hauts revenus qui explosent + bas salaires qui stagnent = les riches paient plus → tous les prix montent. **Inégalité de revenu et inégalité de logement sont deux faces d'une même pièce.**

---

## Le plan pour Montréal : 7 propositions chiffrées

### 1. Programme de logement social universel (modèle viennois)
**Objectif :** 20 % du parc locatif en logement social/coopératif d'ici 2040 (actuellement ~10 %). Construction : 5 000 unités/an. Mixité sociale obligatoire. Coût : ~1,5 G$/an. Financement : taxe de luxe + fédéral-provincial + capture de plus-value foncière.

### 2. Registre et taxe sur les logements vacants
Registre obligatoire (vérification Hydro + Revenu Québec). Taxe : 3 % valeur imposable (5 % non-résidents). Revenus : 150-200 M$/an → logement social.

### 3. Application stricte résidence principale (STR)
Vérification croisée Revenu Québec. Amendes : 10 000 $/infraction, doublées en récidive. 2 000-3 000 unités récupérées.

### 4. Réserve foncière municipale (land banking)
Budget : 200 M$/an. Terrains en bail emphytéotique (99 ans) aux coopératives/OBNL. La Ville garde la propriété du sol.

### 5. Housing First pour l'itinérance chronique
2 000 unités avec services intégrés. Coût net : ~80 M$/an (compensé par 40-60 M$ d'économies). Objectif : zéro itinérance chronique d'ici 2030.

### 6. Réforme de la fiscalité immobilière
Pilote de Land Value Tax dans un arrondissement. Surtaxe sur terrains non développés. Révision exemption gain en capital > 3 M$. Droit de préemption municipal (8+ unités).

### 7. Démocratisation de la gouvernance
Conseil permanent avec sièges réservés (locataires, coopératives, OBNL, personnes avec expérience d'itinérance). Budget participatif (min. 20 %). Droit de préemption collectif pour coopératives de locataires.


---

## Lien avec nos simulateurs

La crise du logement est connectée à tous les mécanismes de redistribution que notre [simulateur économique Québec/Canada](/simulator) modélise :

| Domaine | Simulateur | Lien avec le logement |
|---|---|---|
| Fiscalité | Impôt sur la fortune | Taxer la fortune > 2 M$ (immobilier de luxe) libère des fonds |
| Entreprises | IRP (Impôt de Répartition) | Taxer la part capital décourage la spéculation immobilière |
| Revenu | IUR (Impôt Unique sur le Revenu) | Exempter le travail réduit la pression spéculative du capital |
| Emploi | Garantie d'Emploi | Revenu stable = capacité à se loger dignement |
| Revenu | CSGU (Cotisation Sociale Universelle) | Salaire à vie dissocie logement et emploi |
| Foncier | Nationalisation partielle | Propriété publique des terrains = fin de la spéculation |
| Démocratie | Dépolitisation | Réduire le lobbying immobilier débloque les réformes |

**À venir :** un module **Simulateur de Logement** dédié modélisera l'impact des politiques (zonage, taxes, coopératives, subventions) sur les loyers, l'itinérance et la ségrégation spatiale. Il permettra de tester les 7 propositions avec des curseurs interactifs.

---

## Conclusion

La crise du logement à Montréal n'est pas une catastrophe naturelle ni une loi économique inévitable. **C'est le résultat de décisions politiques — et donc de rapports de force.**

Les mythes — « le marché va régler ça », « le logement social ne marche pas », « le contrôle des loyers est toujours contre-productif », « le socialisme en logement est une utopie » — servent à **naturaliser** ces décisions, à les faire passer pour des lois objectives.

Mais les données sont claires : **chaque ville qui a choisi de traiter le logement comme un droit a réussi.** Vienne. Helsinki. Singapour. Les coopératives québécoises. New York commence à bouger. Le Vietnam et la Chine montrent que la construction massive pilotée par l'État est techniquement possible — la question est *pour qui* et avec quelle inclusion.

Le problème n'est pas technique. Il n'est pas économique. **Il est politique.**

> « Tout ce qui est nécessaire pour que le logement devienne un droit, c'est que nous décidions collectivement que ça l'est. Le reste, c'est de l'ingénierie — et de la volonté. »


---

## Sources et références

### Données montréalaises
1. Schué, R. (2025). « Près de 25 000 logements vacants à Montréal ». *Radio-Canada*
2. Montreal Gazette (2025). « Montreal rent apartment increase average »
3. Policy Options / IRPP (2026). « Itinérance à Montréal : crise du logement et responsabilités des villes »

### Mythes sur l'offre et la dérégulation
4. Been, V., Ellen, I.G. & O'Regan, K. (2019). « Supply Skepticism ». *Housing Policy Debate*, 29(1). DOI: 10.1080/10511482.2018.1506892
5. Nestor, R. & Anacker, K. (2024). « Market-rate housing and affordability: Meta-analysis ». *Housing Studies*. DOI: 10.1080/10511482.2024.2418044

### Contrôle des loyers
6. DIW Berlin (2024). « Rent control effects: an almost complete review of the literature »
7. Monràs, J. & García-Montalvo, J. (2024). « Second-Generation Rent Controls in Catalonia ». *UCLA Anderson*

### Modèles internationaux
8. The Guardian (2024). « How Vienna became the world's most livable city »
9. Ylikoski, T. et al. (2025). « Finland's Housing First policy ». *Social Policy & Administration*. DOI: 10.1111/spol.13161
10. Centre for Liveable Cities, Singapore (2024). « Providing Homes for All — Insights from Singapore & Vienna »
11. Policy Options / IRPP (2024). « Does Vienna have the answer to Canada's housing crisis? »
12. Gouvernement du Vietnam (2023). Décision 338/QD-TTg — Plan de logements sociaux
13. Constitution de Cuba (2019). Article 83 — Droit au logement
14. NYC Department of City Planning (2024-2026). « City of Yes — Progress Report »

### Financiarisation et locations court terme
15. The Conversation (2024). « La financiarisation du marché immobilier depuis 2008 »
16. Wachsmuth, D. & St-Hilaire, C. (2026). « STR regulations and residential rents ». *Regional Studies*. DOI: 10.1080/00343404.2026.2670360
17. Farha, L. (2017). Rapport ONU sur le logement convenable. A/HRC/34/51

### Coopératives et logement québécois
18. Bâtir son quartier (2025). « Réalisations ». batirsonquartier.com
19. SCHL (2024). Communiqué — 900 logements à Montréal
20. FRAPRU (2025). « Dossier noir sur le logement au Québec »

### Démocratie et gouvernance
21. The Economist (2024). « Global Liveability Index 2024 »
22. Policy Options / IRPP (2026). « Itinérance : réponse municipale nécessaire mais insuffisante »

### Immigration et logement
23. Statistique Canada (2024). « Estimations démographiques annuelles : Canada, provinces et territoires 2023-2024 »
24. IRCC (2024). « Immigration and Housing Prices Across Municipalities in Canada ». Rapport de recherche.
25. DPB / Bureau du Directeur parlementaire du budget (2025). « Modèle de projection du nombre de ménages et de la demande de logements »
26. Future Skills Centre / Centre des Compétences futures (2025). « Do Immigrants Cause Higher Housing Prices? Myths and Realities about Immigration, Housing, and the Labour Market »
27. The Breach (2024). « Migrants are building Canada's homes while getting blamed for housing policy failures »
28. ISSofBC (2024). « Is immigration really driving Canada's housing affordability crisis? »

### Propriété vs location — données et épargne forcée
29. Statistique Canada (2023). « Enquête sur la sécurité financière — Actifs, dettes et valeur nette des familles canadiennes ». Octobre 2024.
30. Bernstein, A. & Koudijs, P. (2021). « The Mortgage Piggy Bank: The Long-Run Costs and Benefits of Amortization ». *NBER Working Paper No. 28574* / *CFPB Office of Research Working Paper*. DOI: 10.3386/w28574
31. PWL Capital (2025). « Renting vs. Owning a Home in Canada, 2005-2024 ». Rapport d'analyse.
32. RBC Economics (2024). « Proof Point: Canadian Renters Face Higher Hurdles to Accumulating Wealth than Homeowners ». Décembre 2024.
33. IRIS (2024). « Les inégalités entre locataires et propriétaires vont-elles s'accroître ? ». Blogue IRIS.
34. Le Devoir (2024). « Disparité marquée entre la richesse des propriétaires et celle des locataires ». 29 octobre 2024.
35. CMHC / SCHL (2023). « Does Owning a Home Build More Wealth? An Analysis of Homeownership and Wealth Accumulation ». Rapport de recherche.
36. Shelterforce (2024). « Why Combining Community Land Trusts and Limited Equity Co-ops Benefits Residents ».
37. Lincoln Institute of Land Policy (2014). « Shared Equity Homeownership: Community Land Trusts and Limited Equity Cooperatives ». Ehlenz, M.
38. Fiducie foncière de la Communauté Milton-Parc (2021). Montréal — Première fiducie foncière communautaire au Québec.

---

*Dernière mise à jour : 3 septembre 2026. Document vivant — signalez-nous des études, données ou exemples pertinents, en particulier sur les modèles vietnamien, chinois et cubain dont les données en français/anglais sont moins accessibles.*. Document vivant — signalez-nous des études, données ou exemples pertinents, en particulier sur les modèles vietnamien, chinois et cubain dont les données en français/anglais sont moins accessibles.*
`,
    contentEn: `
> « Housing is a human right, not a commodity. » — Leilani Farha, UN Special Rapporteur on the Right to Adequate Housing (2014–2020)

---

## The Problem: A Manufactured Crisis

In Montreal, the average rent rose from **$617 in 2006 to $1,291 in 2025** — a **70% increase** in two decades. A further 6% increase could push **30,000 people** into financial insecurity. Meanwhile, nearly **25,000 units** sit vacant on the island, according to Hydro-Québec data analyzed by Radio-Canada (Schué, 2025).

The Notre-Dame Street tent encampment swelled to **nearly 100 tents** in 2026 — a record. And we keep hearing the same refrain: "just build more."

**Reality is more complex.** This article examines **ten myths** that paralyze the housing debate, confronting them with empirical data and international examples.

---

## Myth 1: "Just Build More Homes, Period"

### What They Say
> "The market will fix this if we eliminate zoning and let developers build. Supply will create affordability through filtering."

### The Reality

Empirical studies paint a **nuanced** picture. Yes, increasing housing supply slows rent growth regionally (Been et al., 2019). But filtering takes **decades** in high-pressure markets, and new market-rate units are structurally unaffordable for low-income households (Nestor & Anacker, 2024). In Montreal, the vacancy rate increased slightly in 2025 — **with no effect on affordability for the most vulnerable**. Why? Because new construction targets the "luxury" segment, where margins are highest.

> **Private construction alone doesn't produce affordability. It produces profit.**

**What Montreal Should Do:** Condition building permits on a percentage of affordable units (inclusionary zoning), following the City's already-adopted Règlement pour une métropole mixte (20-20-20: 20% social housing, 20% affordable, 20% family-sized).


---

## Myth 2: "Social Housing Is Too Expensive and Never Works"

### What They Say
> "Public housing projects are money pits. Look at the projects — they turned into ghettos."

### The Reality

This myth confuses **residual social housing** (Anglo-American model: public housing for the very poor only) with **universal social housing** (Viennese model: municipal housing for all social classes).

**Vienna, Austria:** 60% of the population lives in municipally owned or subsidized housing. Renters spend about 20-25% of income on housing, versus 40-50% in Montreal. The system was initially funded by a luxury tax (the Breitner tax) on luxury properties, cars, horses, and servants — an explicitly redistributive model. The *Gemeindebauten* include integrated services: libraries, kindergartens, communal laundries, green spaces — they are communities, not "ghettos." The city owns 220,000 municipal units and vast land reserves that prevent speculation.

**Singapore:** 80% of the population lives in public housing built by the Housing Development Board (HDB). The model has worked since the 1960s under a capitalist, anti-communist government. The question is not the political system — it's the political decision to treat housing as a right.

**Vietnam:** National plan for 1 million social housing units (Decision 338/QD-TTg, 2023). The state provides land free of charge, public enterprises build. Mixed results (only ~10% achieved by 2024) but a systemic approach: social housing is integrated into national urban planning. Vietnam devotes ~2% of GDP to social housing — Canada, less than 0.1%.

**Cuba:** Constitutional right to housing (Article 83). Problem: chronic materials shortage, deterioration. Since 2011, private construction and sales are permitted — creating a *de facto* market. Lesson: state ownership without maintenance investment = decay. Vienna's model (municipal ownership + redistribution-funded maintenance) is superior.

**China:** 70 million social housing units built (2008-2023), a logistical feat. But the *hukou* (household registration) system excludes hundreds of millions of rural migrants from urban social housing. Lesson: mass construction is possible — universality of access is essential.

**New York 2026:** The *City of Yes for Housing Opportunity* program — end of exclusive single-family zoning, density bonuses, legalization of ADUs. Goal: 100,000 new units in 15 years. Preliminary results: +14% building permits, 35% affordable. Lesson: zoning reform works in dense markets — but must protect the most vulnerable.

**Montreal:** 1,300+ housing cooperatives in Quebec. *Bâtir son quartier* has coordinated over 16,000 community units across 479 projects. The cooperative model is a success — but it is chronically underfunded since the federal withdrawal of 1993.

> **Social housing is not a failure. It's a success we stopped funding.**


---

## Myth 3: "Rent Control Always Makes Things Worse"

### What They Say
> "All economists agree: rent control reduces supply and hurts the very tenants it claims to help."

### The Reality

The research is **far more nuanced** than neoclassical dogma: short-term, rent control reduces rents and increases tenant retention by ~20% (DIW Berlin, 2024). Long-term, *strict* controls can reduce rental supply by 15-32% (Monràs & García-Montalvo, 2024, Catalonia).

But the key question is **design**: Quebec's current model (TAL rent fixation, Clause F for new buildings) protects existing tenants without discouraging new construction. The real problem in Montreal is the *absence* of rent control between tenancies (Clause F doesn't apply to the new lease) — landlords maximize increases when tenants change, creating a perverse incentive for renovictions.

> **It's not rent control that reduces supply — it's financialization. And inter-tenant rent hikes need regulation.**

---

## Myth 4: "Homelessness Is About Mental Health and Addiction"

### What They Say
> "Homeless people are on the streets because of personal problems. Building housing won't fix their addiction issues."

### The Reality

The primary cause of homelessness in Canada is **loss of housing for economic reasons** — not mental illness. The **Housing First** model — unconditional housing first, then support services — has proven itself at scale.

**Finland, proof of concept:** Homelessness reduced by 70% (2008-2022). Programs PAAVO (2008-2011) and AUNE (2016-2019). Net cost: neutral or positive — each housed person costs the state less in emergency services and justice (ROI of 1:1.2 to 1:1.5). Finland is the **only EU country where homelessness is declining**.

**Montreal:** The City has adopted "tolerance zone" protocols with basic services — progress. But insufficient without massive investment in permanent supportive housing.

> **Homelessness is a housing problem. The solution is housing.**

---

## Myth 5: "Airbnb and Speculation Have Only a Marginal Effect"

### What They Say
> "Short-term rentals represent a tiny fraction of the market. Banning them won't change anything."

### The Reality

Causal studies (Wachsmuth & St-Hilaire, McGill UPGO, 2026) show measurable impact: commercial listings reduce long-term supply and increase rents. After restrictions (principal residence only), **rents decrease** in subsequent years. In Montreal, central neighborhoods (Plateau, Ville-Marie) are most affected.

**What Montreal Should Do:** Enforce principal residence regulations rigorously with cross-verification (Revenu Québec, Hydro). Dissuasive fines: $10,000 per infraction, doubled on repeat offenses.


---

## Myth 6: "Vacant Housing Is Trivial"

### What They Say
> "Empty homes are a few properties owned by foreign investors. A drop in the bucket."

### The Reality

Radio-Canada (Schué, 2025) identified **nearly 25,000 vacant units** on the island of Montreal using Hydro-Québec consumption data — equivalent to several years of new construction. Vancouver has generated $142M with its Empty Homes Tax since 2017.

**Montreal:** mandatory registry, 3% tax on assessed value (5% for non-residents), revenues recycled into social housing. Speculation funds the solution.

> **25,000 vacant units during a housing crisis is a political choice. Not an inevitability.**

---

## Myth 7: "Socialism/Communism Can't Solve the Housing Crisis"

### What They Say
> "Socialist housing policies have always failed. Look at Soviet housing blocks — gray, soulless concrete. The market is the only system that works."

### The Reality

This myth is the most important to dismantle — it serves as an ideological lock preventing any serious discussion of alternatives.

**1. "Actually existing socialism" never prioritized universal social housing.** Soviet Khrushchevkas were an emergency response to 1945 (25 million homeless). Comparing them to Viennese *Gemeindebauten* funded by a luxury tax in peacetime is comparing an emergency solution to a deliberate societal project.

**2. Vienna: 100 years of successful municipal socialism.** 65,000 units built in 15 years (1919-1934) with high standards: natural light, running water, green spaces, equipped kitchens. Funded by the Breitner luxury tax. Vienna is consistently ranked "world's most livable city" (The Economist, 2022-2024).

**3. Singapore: 80% public housing under a capitalist government.** The state owns 90% of the territory. The question isn't the political system but the political decision to treat housing as a public good.

**4. Quebec's cooperative model: social property in a market economy.** 1,300 cooperatives, rent based on real cost, self-management. Removes housing from speculation without state nationalization.

**5. Vietnam, China, Cuba: contrasting lessons.** Vietnam (1M housing plan, bureaucratic delays). China (70M units, *hukou* segregation). Cuba (constitutional right, materials shortage). Common lesson: universality and continuous investment are essential.

> **Every successful model shares one trait: housing is treated as a social good, not a financial asset. The political system is secondary. The will to extract housing from speculative markets is primary.**

---

## Myth 8: "Immigration Is the Cause of the Housing Crisis"

### What They Say
> "We let in 500,000 people a year and we don't have enough housing. Simple math. Close the borders and rents will drop."

### The Reality

This myth is the most politically instrumentalized — and the most deceptive in its apparent simplicity.

**1. Correlation is not causation.** In 2023, Canada's population grew 3.2% (highest since 1957), driven by ~805,000 non-permanent residents and ~472,000 permanent residents (Statistics Canada). But the housing supply deficit has been accumulating for **30 years**, since the federal government stopped funding social housing in 1993.

**2. CMHC estimates a 3.5-million-unit gap** by 2030 to restore affordability. Construction must nearly **double** (from ~240K to 430K-480K/year) **regardless of immigration levels**. Even with zero immigration tomorrow, the accumulated 30-year shortage would continue to pressure prices.

**3. Immigrants build the housing.** About 25% of construction workers in Canada are immigrants, rising to 40-50% in major urban centers (Statistics Canada, 2024). Without immigration, the capacity to build the needed housing would collapse — worsening the crisis.

**4. The net long-term effect is neutral or positive.** The Parliamentary Budget Officer (PBO, 2025) concludes that immigration increases short-term housing demand, but long-term, the labor contribution in construction and the expanded tax base allow more social housing and infrastructure funding.

**5. "Immigration = crisis" framing is a diversion.** The *Do Immigrants Cause Higher Housing Prices?* report (Future Skills Centre, 2025) identifies the real determinants: financialization, restrictive zoning, federal withdrawal since 1993, and speculation — the same causes detailed below. Blaming immigration lets us avoid discussing these policies.

> **Cutting immigration without building housing is like blaming passengers for the lifeboat shortage. The boat was built without them — and they're the first ones aboard building the lifeboats.**

---

## Myth 9: "Renting or Owning — It's All the Same. A Rent Check or a Mortgage Check, What's the Difference?"

### What They Say
> "I've never aspired to homeownership. Whether you pay rent or pay a mortgage, either way you're paying to live somewhere. I prefer the freedom of renting."

### The Reality

This confusion is not an individual error. **It's a symptom of how capitalism has naturalized the path (mortgage debt) to the point of hiding the destination (ownership of one's own roof).** The person making this argument is conflating three distinct things: the need for housing, the mode of access to housing, and the ownership of housing.

**1. The Fundamental Difference Between Rent and Mortgage: Equity**

Every dollar of rent is **lost forever**. Every dollar of mortgage principal repayment is **forced savings** — it builds your equity. Even if monthly payments are identical:

| | Rent of $2,000/month | Mortgage of $2,000/month ($1,200 interest + $800 principal) |
|---|---|---|
| After 1 year | $0 equity | $9,600 equity |
| After 10 years | $0 equity | $96,000 equity + likely appreciation |
| After 25 years | $0 equity | Home paid off — net worth of $400K to $800K (Montreal market) |

The classic response: "Yes, but I can *invest the difference* between rent and what a mortgage would cost!"

**This reasoning is mathematically true in a spreadsheet. It is sociologically false in real life.**

**2. The "I'll Invest the Difference" Myth**

Bernstein and Koudijs (NBER/CFPB, 2021), in *The Mortgage Piggy Bank*, demonstrate that **for every dollar of mortgage principal repaid, household net worth increases by nearly a dollar.** Why? Because people **do not reduce consumption to invest the difference** — mortgage repayment is the ONLY savings they maintain consistently over 25 years.

The mortgage is what's called a **forced savings mechanism.** Like CPP/QPP contributions: we don't "choose" them, and that's precisely why they work. The average human is not a rational investor optimizing a portfolio over 30 years — it's a person who, if money stays in their account, spends it.

PWL Capital (2025) analysis for 2005-2024 shows that "rent + invest the difference" can indeed produce comparable net worth to buying — **but only if the investor maintains perfect discipline for 20-33 years, never withdraws for an emergency, and achieves consistent market returns.** In practice, fewer than 5% of renters systematically save and invest the difference (RBC Economics, 2024).

> **The problem isn't that "rent + invest" is mathematically false. The problem is that the math describes a human being who doesn't exist.**

**3. The Data: The Owner-Renter Wealth Gap**

According to Statistics Canada's Survey of Financial Security (2023):
- **Median net worth of homeowners: ~$1,380,000**
- **Median net worth of renters: ~$274,000**
- **Gap: 5 times**

And this gap isn't just about income (owners earn ~$114K/year vs $60K/year for renters — a factor of 1.9x, while the wealth gap is 5x). Housing *creates* wealth beyond mere income, through mortgage principal as forced savings, tax-free capital gains on primary residence, and leverage (you capture appreciation on the full home value, not just your down payment).

Among younger households (<35), owners have net worth **10 times higher** than same-age renters. Near retirement (55-64), the gap reaches **30 times** — because 25 years of equity accumulation have done their work while the renter paid 25 years of rent and accumulated nothing.

IRIS (2024), in its analysis *Will Inequalities Between Renters and Owners Grow?*, concludes that the current housing crisis **mechanically widens this gap**: those who cannot access homeownership today will be even poorer tomorrow — not because of bad individual choices, but because of a system that has made homeownership the primary wealth-building mechanism while simultaneously shutting off access to it.

**4. The Path-Goal Confusion: A Bank Mortgage Isn't the Only Form of Ownership**

This is where the analysis becomes political — and likely the source of confusion for someone who "doesn't aspire to homeownership."

Capitalism has performed a remarkable ideological operation: **making people believe that ownership = bank mortgage.** As if the only way to own one's home were to go into debt for 25 years to a private bank. This implicit equation pushes some people to reject homeownership *because they reject banking servitude* — without realizing they're simultaneously rejecting security of tenure, autonomy, and wealth accumulation.

**They're not rejecting ownership. They're rejecting the mortgage. And the mortgage is only ONE path among many:**

- **Housing cooperatives:** you're collectively an owner with other residents. No bank, no individual $50,000 down payment. Rent based on real cost. 1,300 cooperatives already exist in Quebec.
- **Community Land Trust (CLT):** the community owns the land, you own the building (or both are collectively owned). Resale price is capped to remain affordable in perpetuity. Successful model in Boston, Burlington, London, Brussels. Montreal created its first in 2021 (Milton-Parc Community Land Trust).
- **Self-build and construction cooperatives:** you build yourself, without a private developer, without a 15-20% profit margin. Reduces cost by 30-50%. Possible collectively (cohousing, grouped housing).
- **Emphyteutic lease (99-year):** you own the building, the City or a trust remains the landowner. You don't pay for the land — only the building. Vienna and Singapore use this model at scale.
- **Inheritance, donation, family succession:** owning without going through a bank. This isn't "luck" — it's how housing works in any society where housing isn't a commodity.

> **Refusing ownership because you refuse banks is like refusing to eat because you refuse supermarkets. The solution isn't to give up the meal — it's to change the supplier.**

**5. The "Freedom" of Renting: The Freedom of Precarity**

The "I prefer the freedom to move anytime" argument deserves scrutiny:
- **Owning doesn't prevent moving.** You sell, rent out your property, hire a property manager. The renter's "freedom" is an argument for people who *can* move — those who can afford a new deposit, moving costs, and potentially higher rent.
- **Renters are not "free" — they're at the landlord's mercy.** Renoviction. Repossession. Inter-tenant rent hikes (unregulated in Quebec). Sale of the building to a new owner who wants to "optimize" rents. An owner-occupant suffers NONE of this.
- **Freedom is controlling your own roof.** Not having to ask permission to paint a wall, have a pet, welcome a loved one, adapt the home for a disability, make noise after 10pm without fear of eviction.


**6. The Real Costs of Homeownership — and Why They Don't Change the Conclusion**

Let's be honest: owning costs money *beyond* the mortgage. These costs are real. But ignoring them, like inflating them to justify renting, are two symmetrical errors.

| Cost | Typical Amount (Montreal) | Equivalent Renter Burden |
|---|---|---|
| Municipal and school taxes | $3,000 - $6,000/year | Included in rent (landlord passes through) |
| Maintenance and repairs | ~1% of value/year ($5K - $8K) | Included in rent — but done when landlord feels like it |
| Home insurance | $800 - $1,500/year | Renter's: $300 - $500/year (gap: ~$700) |
| Condo fees (if applicable) | $200 - $600/month | Included in rent |
| Welcome tax (transfer duties) | ~1% of purchase price (one-time) | None — but landlord pays on every transaction |
| Notary, inspection, moving | $3,000 - $5,000 (one-time) | Moving only ($1,000 - $2,000) |
| Mortgage interest (non-recoverable) | Variable by rate — at 5%, ~60% of payment in early years | 100% of rent is non-recoverable |
| CMHC insurance (if <20% down) | 2.8% - 4% of loan (added to principal) | None |

**The Honest Comparison:**

Over 25 years, a Montreal owner with a $500,000 home pays approximately:
- **$150K - $200K** in mortgage interest (lost)
- **$100K - $150K** in municipal taxes (lost)
- **$120K - $200K** in maintenance (lost)
- **$15K - $25K** in one-time costs (welcome tax, notary, inspection)
- **TOTAL lost: ~$400K - $575K**

Meanwhile, a renter with an equivalent unit ($2,000/month, 2%/year indexation) pays:
- **~$730,000** in rent (ENTIRELY lost)

**Net difference in favor of the owner: $155K - $330K.** BEFORE property appreciation (historically 3-5%/year in Montreal).

> **Even counting ALL hidden costs, owning costs less long-term than renting — and you keep the house.**

For those responding "maintenance is time and stress": yes, it's true. But in a cooperative, maintenance is collective; in municipal housing (Vienna), the City handles it. For a solo owner, $5K/year in maintenance is $400/month — more than offset by rent dropping to $0 after 25 years while the renter pays forever.

> **Ownership costs are not an argument against ownership. They're an argument against the model where each household manages its property alone. The solution isn't "remain a tenant" — it's "pool property to pool costs."**

**7. What This Reveals About Capitalist Ideology**

That someone can sincerely say "I don't see the difference between paying rent and paying a mortgage" is a **triumph of capitalist naturalization.**

Capitalism has succeeded in:
1. Making private bank-mortgaged property the ONLY conceivable ownership model
2. Making this model so repulsive (lifetime debt, financial stress, interest rate dependence) that people renounce ownership itself
3. Meanwhile, this renunciation keeps them in a system where their rent enriches a landlord-investor

**The trap is perfect:** accept the mortgage → enrich the bank (interest). Refuse the mortgage and stay renter → enrich the landlord (rent). **In both cases, you own nothing at the end — except in the first case, you're left with the house.**

The exit is neither "everyone a mortgaged owner" nor "everyone a free renter." It is:
- **Collective ownership without bank debt** (cooperatives)
- **Community-owned land, resident-owned building** (CLT, emphyteutic lease)
- **Universal municipal housing** (Vienna model: City as landlord — the City won't renovict you for profit)

> **The "private property vs. renting" debate is a false debate manufactured by capitalism to hide the only real question: who owns the LAND, and for what purpose?**

---

## The Structural Causes of the Crisis

### 1. The Financialization of Housing
Since 2008, institutional investors (REITs) treat residential real estate as a financial asset class. Canadian REITs hold 200,000+ rental units — shareholders demand 5-8% annual returns. The UN (Farha, 2017) denounces this as a violation of the right to adequate housing.

### 2. The Federal Withdrawal
Canada is the only G7 country without a continuous national housing strategy. 1993: federal government stops funding new social housing. 1993-2023: net loss of ~100,000 social units. 2017: National Housing Strategy ($82B/10 years) — but CMHC estimated the need at $300B.

### 3. Land Speculation and Vacancy
Low rates (2010-2022) → inflated prices. Capital gains exemption on primary residence (~$10B/year invisible subsidy). No constraints on multiple-property purchases.

### 4. Income Inequality
When high incomes explode and low wages stagnate, the wealthy can pay more for housing → all prices rise. **Income inequality and housing inequality are two sides of the same coin.**

---

## The Plan for Montreal: 7 Costed Proposals

### 1. Universal Social Housing (adapted Vienna model)
20% of rental stock in social/cooperative housing by 2040 (currently ~10%). 5,000 units/year. Mandatory social mix. Cost: ~$1.5B/year. Financing: luxury tax + federal-provincial + land value capture.

### 2. Vacant Housing Registry and Tax
Mandatory registry (Hydro + Revenu Québec verification). Tax: 3% (5% non-residents). Revenue: $150-200M/year → social housing.

### 3. Strict Principal Residence Enforcement (STR)
Cross-verification, $10,000/infraction fines. 2,000-3,000 units recovered.

### 4. Municipal Land Banking
$200M/year budget. 99-year emphyteutic leases to cooperatives/NPOs. City retains land ownership.

### 5. Housing First for Chronic Homelessness
2,000 units with integrated services. Net cost: ~$80M/year (partially offset by $40-60M savings). Zero chronic homelessness by 2030.

### 6. Property Tax Reform
Land Value Tax pilot. Surtax on undeveloped land. Review capital gains exemption > $3M. Municipal right of first refusal.

### 7. Democratic Governance
Permanent council with reserved seats. Participatory budget (min. 20%). Collective right of first refusal for tenant cooperatives.

---

## Link With Our Simulators

| Domain | Simulator | Link to Housing |
|---|---|---|
| Taxation | **Wealth Tax** | Taxing wealth > $2M (luxury real estate) frees social housing funds |
| Enterprise | **IRP** (Distribution Tax) | Taxing capital share discourages corporate real estate speculation |
| Income | **IUR** (Unified Income Tax) | Exempting labor income reduces speculative pressure from capital |
| Employment | **Job Guarantee** | Stable income = ability to house oneself with dignity |
| Income | **CSGU** (Universal Social Contribution) | Lifetime wage disconnects housing rights from employment |
| Land | **Partial Nationalization** | Public land ownership = end of speculation |
| Democracy | **Depoliticization** | Reducing real estate lobbying unlocks reform |

**Coming soon:** a **Housing Simulator** module to test the 7 proposals with interactive sliders.

---

## Conclusion

Montreal's housing crisis is not a natural disaster. It is not an inevitable economic law. **It is the result of political decisions — and therefore of power relations.**

The myths — "the market will fix it," "social housing doesn't work," "rent control is always counterproductive," "socialism in housing is a condemned utopia" — serve to **naturalize** these decisions, to make them pass for objective economic laws.

But the data is clear: **every city that has chosen to treat housing as a right rather than a commodity has succeeded.** Vienna. Helsinki. Singapore. Quebec's cooperatives. New York is starting to move. Vietnam and China show that mass state-driven construction is technically possible — the question is *for whom* we build, andwith what inclusion.

The problem is not technical. It is not economic. **It is political.**

> "All that is necessary for housing to become a right is that we collectively decide it is. The rest is engineering — and will."


---

## Sources and References

### Montreal Data
1. Schué, R. (2025). "Nearly 25,000 Vacant Units in Montreal." *Radio-Canada*
2. Montreal Gazette (2025). "Montreal Rent Apartment Increase Average"
3. Policy Options / IRPP (2026). "Homelessness in Montreal: Housing Crisis and Municipal Responsibilities"

### Supply and Deregulation Myths
4. Been, V., Ellen, I.G. & O'Regan, K. (2019). "Supply Skepticism." *Housing Policy Debate*, 29(1). DOI: 10.1080/10511482.2018.1506892
5. Nestor, R. & Anacker, K. (2024). "Market-Rate Housing and Affordability: A Meta-Analysis." *Housing Studies*. DOI: 10.1080/10511482.2024.2418044

### Rent Control
6. DIW Berlin (2024). "Rent Control Effects: An Almost Complete Review of the Literature"
7. Monràs, J. & García-Montalvo, J. (2024). "Second-Generation Rent Controls in Catalonia." *UCLA Anderson*

### International Models
8. The Guardian (2024). "How Vienna Became the World's Most Livable City"
9. Ylikoski, T. et al. (2025). "Finland's Housing First Policy." *Social Policy & Administration*. DOI: 10.1111/spol.13161
10. Centre for Liveable Cities, Singapore (2024). "Providing Homes for All — Insights from Singapore & Vienna"
11. Policy Options / IRPP (2024). "Does Vienna Have the Answer to Canada's Housing Crisis?"
12. Government of Vietnam (2023). Decision 338/QD-TTg — Social Housing Development Plan
13. Constitution of Cuba (2019). Article 83 — Right to Housing
14. NYC Department of City Planning (2024-2026). "City of Yes — Progress Report"

### Financialization and Short-Term Rentals
15. The Conversation (2024). "The Financialization of Real Estate Since 2008"
16. Wachsmuth, D. & St-Hilaire, C. (2026). "STR Regulations and Residential Rents." *Regional Studies*. DOI: 10.1080/00343404.2026.2670360
17. Farha, L. (2017). UN Report on the Right to Adequate Housing. A/HRC/34/51

### Cooperatives and Quebec Social Housing
18. Bâtir son quartier (2025). "Achievements." batirsonquartier.com
19. CMHC (2024). Press Release — 900 Units in Montreal
20. FRAPRU (2025). "Black Paper on Housing in Quebec"

### Democracy and Governance
21. The Economist (2024). "Global Liveability Index 2024"
22. Policy Options / IRPP (2026). "Homelessness: Necessary but Insufficient Municipal Response"

### Immigration and Housing
23. Statistics Canada (2024). "Annual Demographic Estimates: Canada, Provinces and Territories"
24. IRCC (2024). "Immigration and Housing Prices Across Municipalities in Canada." Research report
25. PBO / Parliamentary Budget Officer (2025). "Household Projection Model and Housing Demand"
26. Future Skills Centre (2025). "Do Immigrants Cause Higher Housing Prices? Myths and Realities"
27. The Breach (2024). "Migrants Are Building Canada's Homes While Getting Blamed for Housing Policy Failures"
28. ISSofBC (2024). "Is Immigration Really Driving Canada's Housing Affordability Crisis?"

### Ownership vs. Renting — Data and Forced Savings
29. Statistics Canada (2023). "Survey of Financial Security — Assets, Debts and Net Worth of Canadian Families." October 2024
30. Bernstein, A. & Koudijs, P. (2021). "The Mortgage Piggy Bank." *NBER Working Paper No. 28574*. DOI: 10.3386/w28574
31. PWL Capital (2025). "Renting vs. Owning a Home in Canada, 2005-2024." Analysis report
32. RBC Economics (2024). "Proof Point: Canadian Renters Face Higher Hurdles to Accumulating Wealth than Homeowners"
33. IRIS (2024). "Will Inequalities Between Renters and Owners Grow?" IRIS blog
34. Le Devoir (2024). "Marked Disparity Between Owner and Renter Wealth." October 29, 2024
35. CMHC (2023). "Does Owning a Home Build More Wealth?" Research report
36. Shelterforce (2024). "Why Combining Community Land Trusts and Limited Equity Co-ops Benefits Residents"
37. Lincoln Institute of Land Policy (2014). "Shared Equity Homeownership: CLTs and Limited Equity Cooperatives." Ehlenz, M.
38. Milton-Parc Community Land Trust (2021). Montreal — First Community Land Trust in Quebec

---

*Last updated: September 3, 2026. Living document — please send us relevant studies, data, or examples, particularly on the Vietnamese, Chinese, and Cuban models where data in English/French is less accessible.*

    `,
  },
];

const BLOG_POSTS_BY_SLUG: Record<string, BlogPost> = Object.fromEntries(
  BLOG_POSTS.map((p) => [p.slug, p])
);

export function getDefaultProjects(): UpcomingProject[] {
  const now = new Date().toISOString();
  return UPCOMING_PROJECTS_DEFAULTS.map((p) => ({
    ...p,
    createdAt: now,
    updatedAt: now,
  }));
}

export function getBlogPosts(): BlogPost[] {
  return BLOG_POSTS;
}

export function getBlogPost(slug: string): BlogPost | null {
  return BLOG_POSTS_BY_SLUG[slug] ?? null;
}

export function getProject(slug: string): UpcomingProject | null {
  const raw = UPCOMING_PROJECTS_DEFAULTS.find((p) => p.slug === slug);
  if (!raw) return null;
  return { ...raw, createdAt: "", updatedAt: "" };
}

export function getProjectSlugs(): string[] {
  return UPCOMING_PROJECTS_DEFAULTS.map((p) => p.slug);
}

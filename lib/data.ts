import type { UpcomingProject } from "./projects";
import { UPCOMING_PROJECTS_DEFAULTS } from "./projects";

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string | null;
  content: string | null;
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

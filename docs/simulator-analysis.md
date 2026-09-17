# Analyse complète — Simulateur de redistribution économique Québec/Canada

**Propriétaire** : darke.000 / Nebula Forge · **Dernière mise à jour** : 2026-08-26

> Ce document est le complément technique et théorique du simulateur interactif accessible sur `nebulaforge.com/simulator`. Il documente l'ensemble des variables, formules, hypothèses, sources et limites du modèle.

---

## 1. Origine et inspiration

Le simulateur est directement inspiré de la vidéo **« The Extraction: Capitalism Simulator »** (postcapitalistrobots.com), un modèle agent-based de marché fermé qui démontre que :

- Le capitalisme non régulé produit **mécaniquement** une concentration extrême des richesses (top 5% = 87% du capital, Gini = 0,96)
- ~34% de la population tombe en **exclusion sociale** en 50 ans de simulation
- Les salaires stagnent pendant que les profits explosent — même avec une productivité croissante
- **Seule l'intervention de l'État** (impôts progressifs, redistribution, salaire minimum, dividende citoyen) modifie la trajectoire

Notre simulateur transpose cette logique aux **données réelles du Canada et du Québec (2025-2026)**.

### Version 4 (juillet 2026)

La version 4 constitue une refonte majeure transformant le simulateur en **laboratoire de politiques publiques interactif** avec 10 modules spécialisés au-delà du moteur fiscal central :

| Module | Fichier | Description |
| --- | --- | --- |
| Spectre communisme | `engine.ts` (applySpectrum) | Curseur 0-100 pilotant 6 dimensions économiques |
| Nationalisations | `nationalization.ts` | 13 services publics avec toggles + sliders 0-100% |
| Coopératives | `cooperatives.ts` | 10 types de coopératives + 8 projets pro-sociaux |
| Immigration | `immigration.ts` | 6 mythes débunkés + simulateur démographique |
| Travail | `worker-exploitation.ts` | PTET, travail précaire, gig economy, protections |
| Agriculture | `agriculture.ts` | Souveraineté alimentaire, agroécologie, foncier |
| Écologie | `ecology.ts` | Transition verte, énergie, bâtiments, mobilité, eau |
| Souveraineté numérique | `digital-sovereignty.ts` | Cloud souverain, logiciels libres, IA publique |
| Interprovincial | `interprovincial.ts` | Barrières commerciales, corridor énergétique |
| Crime & précarité | `crime-precarity.ts` | Alternatives à la police, décriminalisation |
| Diversité linguistique | `linguistic-diversity.ts` | Francisation, langues autochtones, décolonisation |
| Médias & démocratie | `media-democracy.ts` | Déserts médiatiques, concentration, coopératives |
| Crime organisé | `organized-crime.ts` | Stratégie 4 phases, gangs, cartels, extrême droite |
| Succession & héritage | `inheritance.ts` | Impôt successoral progressif, fiducies, donations |
| Logement | `housing.ts` | Fin de la rente locative, droit d'achat des locataires, foncier public, rénovation et BTP publics, préemption, prix de référence |

Un **glossaire de 100+ termes** sourcés est intégré via `<GlossaryTooltip>` sur tous les KPIs et contrôles. L'interface est entièrement bilingue EN/FR avec 11 catégories de glossaire.

---

## 2. Données de base (situation actuelle)

### Population et ménages (Q1 2026)

| Variable | Valeur | Source |
| --- | --- | --- |
| Population Canada | 41,8 M | StatCan |
| Population Québec | 9,05 M | StatCan |
| Ménages Canada | 15,7 M | StatCan |
| Richesse nette totale des ménages | 18 600 G$ (18,6 B$) | StatCan, Comptes du bilan national |

### Distribution de la richesse par décile (Canada, PBO 2025)

| Décile | % Richesse | Richesse moyenne | Revenu annuel moyen |
| --- | --- | --- | --- |
| D1 (0-10%) | 0,1% | 12 400 $ | 15 200 $ |
| D2 (10-20%) | 0,5% | 62 000 $ | 28 400 $ |
| D3 (20-30%) | 1,2% | 148 800 $ | 40 100 $ |
| D4 (30-40%) | 2,2% | 272 800 $ | 52 300 $ |
| D5 (40-50%) | 3,8% | 471 200 $ | 65 800 $ |
| D6 (50-60%) | 6,0% | 744 000 $ | 80 100 $ |
| D7 (60-70%) | 9,0% | 1 116 000 $ | 96 400 $ |
| D8 (70-80%) | 13,5% | 1 674 000 $ | 116 500 $ |
| D9 (80-90%) | 20,5% | 2 542 000 $ | 155 000 $ |
| D10 (90-100%) | 43,2% | 5 357 000 $ | 280 000 $ |
| **dont top 1%** | **24,0%** | **~17 M$** (est.) | **~800 000 $** (est.) |

> **Note** : Le top 40% possède 65,7% de la richesse (moy. 3,5 M$/ménage). Le bottom 40% possède 3,0% (moy. 81 650 $). Le top 1% à lui seul possède ~24% du total.

### Barèmes d'imposition 2026

#### Fédéral (Canada)

| Tranche | Taux marginal |
| --- | --- |
| 0 $ – 58 523 $ | 14% |
| 58 524 $ – 117 045 $ | 20,5% |
| 117 046 $ – 181 440 $ | 26% |
| 181 441 $ – 258 482 $ | 29% |
| 258 483 $ et plus | 33% |

#### Provincial (Québec)

| Tranche | Taux marginal |
| --- | --- |
| 0 $ – 54 345 $ | 14% |
| 54 346 $ – 108 680 $ | 19% |
| 108 681 $ – 132 245 $ | 24% |
| 132 246 $ et plus | 25,75% |

**Taux combiné maximal** : 58,75% (33% + 25,75%)

### Autres paramètres (situation actuelle)

| Paramètre | Valeur actuelle | Source |
| --- | --- | --- |
| Taux d'imposition corporatif (combiné) | ~26,5% | ARC + Revenu Québec |
| Taux d'inclusion des gains en capital | 66,67% | Budget fédéral 2024 |
| TVQ + TPS (Québec) | 14,975% | Revenu Québec |
| Salaire minimum (Québec) | 16,10 $/h | CNT (mai 2025) |
| Impôt sur la fortune | Aucun | — |
| Budget Québec 2025-2026 | 130,6 G$ | Finances Québec |
| Recettes fiscales fédérales | 355,6 G$ | Ministère des Finances Canada |
| Déficit gouvernemental (Q1 2026) | 16,4 G$ | StatCan |

---

## 3. Variables du simulateur

### 3.1 Impôts sur le revenu

| Variable | Unité | Plage | Valeur par défaut | Description |
| --- | --- | --- | --- | --- |
| `federalTopRate` | % | 10–65 | 33 | Taux marginal maximal fédéral |
| `quebecTopRate` | % | 5–45 | 25,75 | Taux marginal maximal Québec |
| `topBracketThreshold` | $ | 100 000 – 1 000 000 | 258 482 | Seuil de déclenchement du taux max |
| `bracketsCount` | nombre | 1–10 | 5 | Nombre de paliers d'imposition |

### 3.2 Impôt sur la fortune et capital

| Variable | Unité | Plage | Valeur par défaut | Description |
| --- | --- | --- | --- | --- |
| `wealthTaxRate` | %/an | 0–5 | 0 | Taux annuel sur la fortune > seuil |
| `wealthTaxThreshold` | M$ | 1–50 | 10 | Seuil de fortune déclenchant l'impôt |
| `corporateTaxRate` | % | 10–50 | 26,5 | Taux d'imposition des sociétés |
| `capitalGainsInclusionRate` | % | 0–100 | 66,67 | Fraction du gain en capital imposable |

### 3.3 Fiscalité indirecte

| Variable | Unité | Plage | Valeur par défaut | Description |
| --- | --- | --- | --- | --- |
| `salesTaxRate` | % | 5–25 | 14,975 | TVQ + TPS combinée |

### 3.4 Redistribution et social

| Variable | Unité | Plage | Valeur par défaut | Description |
| --- | --- | --- | --- | --- |
| `ubiAmount` | $/mois | 0–3 000 | 0 | Dividende citoyen mensuel par adulte |
| `ubiAge` | années | 16–25 | 18 | Âge minimal pour recevoir l'UBI |
| `minimumWage` | $/h | 10–30 | 16,10 | Salaire minimum horaire |
| `socialSpendingPct` | % budget | 20–85 | 55 | Part du budget en dépenses sociales |
| `healthcarePct` | % | 10–60 | 40 | Part du budget en santé |
| `educationPct` | % | 5–40 | 20 | Part du budget en éducation |
| `housingPct` | % | 0–30 | 5 | Part du budget en logement social |
| `greenTransitionPct` | % | 0–30 | 2 | Part du budget en transition écologique |

### 3.5 Ressources naturelles

| Variable | Unité | Plage | Valeur par défaut | Description |
| --- | --- | --- | --- | --- |
| `resourceRoyaltyRate` | % | 0–75 | 5 | Redevances sur l'extraction (pétrole, gaz, mines, forêts) |

---

## 4. Formules et logique du modèle

### 4.1 Taux d'imposition effectif par décile

Chaque décile se voit appliquer un taux effectif calculé comme suit :

```
effectiveRate(i) = fedRate(i) + qcRate(i) + corpHidden + salesTaxBurden

où :
  fedRate(i) = clamp( avgIncome[i] / topBracketThreshold × federalTopRate,  5, federalTopRate )
  qcRate(i)  = clamp( avgIncome[i] / 132 245 × quebecTopRate,               5, quebecTopRate )
  corpHidden = corporateTaxRate × 0.15  // part des impôts corporatifs refilée aux salarié·e·s
  salesTaxBurden = salesTaxRate × 0.4   // part moyenne de la TVQ/TPS supportée par le ménage
```

La fonction `clamp` borne le taux entre 10% et 80% pour éviter les valeurs aberrantes.

### 4.2 Recettes de l'impôt sur la fortune

```
wealthTaxRevenue = wealthTaxRate × taxableWealth

où :
  taxableWealth = max(0, wealth_D10 - threshold × (ménages_D10 × 0.04))
                  + max(0, wealth_D9 × 0.15) × 0.5

  // Seule la fraction du top décile au-dessus du seuil est taxée
  // + une fraction de D9 (15%) avec abattement (×0.5)
```

Un facteur d'évasion fiscale de 50% est appliqué (la moitié des recettes potentielles est perdue).

### 4.3 Effet de l'UBI

```
ubiCost = ubiAmount × 12 × (QUEBEC_POPULATION × 0.78) / 1e9  // en G$

// Distribution :
// D1-D4 : revenu annuel augmenté de ubiAmount × 12
// D5-D7 : revenu annuel augmenté de ubiAmount × 12 × 0.7
// D8-D10 : pas d'augmentation (effet progressif)
```

Le facteur 0.78 correspond à la proportion de la population âgée de ≥18 ans.

### 4.4 Effet du salaire minimum

```
minWageEffect = (minimumWage - 16.10) × 35 × 52  // 35h/sem × 52 sem

// D1-D3 voient leur revenu augmenter d'environ 50% de l'effet
```

### 4.5 Coefficient de Gini

```
Gini = Σᵢ Σⱼ |shareᵢ - shareⱼ| / (2n × 100)

où les shares sont les parts de richesse par décile (en %)
```

Le coefficient est calculé avant et après redistribution pour mesurer l'efficacité des politiques.

### 4.6 Solde budgétaire

```
budgetBalance = totalTaxRevenue - socialSpending - ubiCost - GovDeficit

où :
  totalTaxRevenue = Σ(impôts sur le revenu) + wealthTaxRevenue
  socialSpending = QUEBEC_BUDGET × socialSpendingPct
```

### 4.7 Taux de pauvreté

```
povertyRate = (population sous 26 000$/an) / CANADA_POPULATION × 100

// Seuil estimé à partir du revenu des déciles D1-D3
```

### 4.8 Pouvoir d'achat médian

```
medianPurchasingPower = (avgIncome_D5 + avgIncome_D6) / 2
```

---

## 5. Scénarios prédéfinis

### 5.1 Actuel (Canada/Québec 2026)

Paramètres fiscaux réels. Sert de baseline.

| Indicateur | Valeur |
| --- | --- |
| Gini (après transferts) | ~0.30 |
| Top 1% richesse | 24.0% |
| Pauvreté | ~11.5% |
| Solde budgétaire | -16.4 G$ |

### 5.2 Social-démocrate (modèle nordique)

Inspiré du Danemark et de la Norvège.

| Paramètre modifié | Valeur |
| --- | --- |
| Impôt sur la fortune | 1% > 2 M$ |
| Taux marginal max | 38% fédéral + 30% Québec |
| Corporatif | 30% |
| UBI | 500 $/mois |
| Salaire minimum | 20 $/h |
| Dépenses sociales | 65% du budget |

### 5.3 Socialiste (redistribution forte)

Modèle de socialisme démocratique avec nationalisation partielle des ressources.

| Paramètre modifié | Valeur |
| --- | --- |
| Impôt sur la fortune | 3% > 1 M$ |
| Taux marginal max | 45% fédéral + 35% Québec |
| Corporatif | 40% |
| UBI | 2 000 $/mois |
| Salaire minimum | 25 $/h |
| Redevances ressources | 50% |
| Dépenses sociales | 75% du budget |

### 5.4 Ultra-capitaliste (flat tax)

Scénario « ruissellement » poussé à l'extrême.

| Paramètre modifié | Valeur |
| --- | --- |
| Flat tax | 12% fédéral + 8% Québec |
| Aucun impôt sur la fortune | 0% |
| Corporatif | 15% |
| Inclusion gains capital | 25% |
| Salaire minimum | 10 $/h |
| Dépenses sociales | 25% du budget |

---

## 6. Limites connues du modèle

| Limite | Impact | Amélioration possible |
| --- | --- | --- |
| Modèle **statique** (pas de croissance économique) | Sous-estime peut-être l'effet stimulant de la redistribution sur la demande | Ajouter un paramètre de croissance endogène |
| **Migration fiscale** non modélisée | Peut surestimer les recettes d'un impôt sur la fortune élevé | Ajouter une élasticité de migration |
| **Évasion fiscale** simplifiée (50% flat) | Trop grossier | Modèle à deux niveaux (paradis fiscaux vs. conformité) |
| Pas de **dette publique** | Les déficits ne s'accumulent pas | Ajouter une variable de dette/PIB |
| Pas de **marché du travail** dynamique | L'effet du salaire minimum sur l'emploi n'est pas modélisé | Intégrer une courbe d'élasticité de la demande de travail |
| Modèle **national** (pas d'interactions commerciales) | Ne capture pas les fuites via le commerce international | Ajouter un module commerce extérieur |

---

## 7. Sources principales

| Source | Lien |
| --- | --- |
| Statistique Canada — Comptes du bilan national (T1 2026) | `statcan.gc.ca` |
| DPB/PBO — Estimation du sommet de la distribution des richesses (2025) | `pbo-dpb.ca` |
| Revenu Québec — Barèmes d'imposition 2026 | `revenuquebec.ca` |
| ARC — Taux d'imposition fédéraux 2026 | `canada.ca` |
| Budget du Québec 2025-2026 | `finances.gouv.qc.ca` |
| The Extraction: Capitalism Simulator | `postcapitalistrobots.com` |
| Thomas Blanchet — Long Run Wealth Tax Simulator | `thomasblanchet.github.io` |
| Gabriel Zucman & Emmanuel Saez — Tax Simulator (Berkeley) | `eml.berkeley.edu/~saez` |

---

## 8. Architecture technique du simulateur

### Fichiers

| Fichier | Rôle |
| --- | --- |
| `lib/simulator/engine.ts` | Moteur de simulation pure (TypeScript, sans React) — fonctions `simulate()`, `computeGini()`, etc. |
| `components/simulator/simulator-client.tsx` | Interface utilisateur interactive (React client component) — sliders, graphiques SVG, KPIs |
| `app/simulator/page.tsx` | Page Next.js (server component) — metadata SEO + wrapper Suspense |
| `lib/data.ts` | Blog post intégré dans le CMS statique |

### Technologies utilisées

- **React 19 / Next.js 16** — framework
- **TypeScript 5.9** — typage strict, pas de `any`
- **SVG pur** — graphiques sans dépendance externe (pas de Chart.js/D3)
- **Tailwind CSS 4** — design system cohérent avec le reste du site
- **CSS custom properties** — thème dark adaptatif

### Pourquoi pas de bibliothèque de graphiques ?

- Évite une dépendance lourde (Chart.js = ~200 Ko, D3 = ~250 Ko)
- SVG natif = contrôle total du rendu
- Bundle JavaScript minimal (~3 Ko gzippé pour le moteur + ~12 Ko pour l'UI)

---

## 9. Pistes d'amélioration futures

1. **Module commerce international** — interdépendances Canada-USA et impact des droits de douane
2. **Module climatique** — lier les émissions de CO₂ à la production industrielle et aux redevances
3. **Courbe de Laffer dynamique** — point d'inflexion où les hausses d'impôts réduisent les recettes
4. **Module fédéral-provincial** complet — interactions Québec-Ottawa-péréquation
5. **Module dette publique** — accumulation des déficits et service de la dette
6. **Module justice intergénérationnelle** — qui paie pour la transition écologique ?
7. **Module immobilier** — bulle spéculative et logement abordable
8. **Export PDF/PNG** — capture des graphiques pour partage sur les réseaux sociaux
9. **Version EN/FR** — internationalisation complète (ui déjà prête pour i18n)
10. **Backend de persistence** — sauvegarde des scénarios personnalisés
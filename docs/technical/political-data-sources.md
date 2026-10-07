# Où trouver les données politiques (électorats, votes, amendements)

**Propriétaire** : Nebula Forge Web · **Dernière mise à jour** : 2026-10-06

Ce document recense les sources permettant de compléter les comparatifs par
niveau (fédéral, provincial, municipal) : analyse croisée par revenu, classe,
genre, âge ; votes et amendements ; et croisement entre électorat et profil
social.

## 1. Comportement électoral et électorats croisés

| Source | Ce qu'on y trouve | Accès |
| --- | --- | --- |
| **Élections Canada** | Résultats officiels, données ouvertes (CSV), résultats par bureau de vote ; **participation par âge/genre/province** | `elections.ca` ; `open.canada.ca` (CSV `turnout_by_age_gender_and_province_ge38_ge45.csv`) ; **script reproductible** `scripts/political-data/turnout-by-age.mjs` |
| **Élections Québec** | Résultats, statistiques, taux de participation par circonscription | `electionsquebec.qc.ca/resultats-et-statistiques` |
| **Étude électorale canadienne (CES)** | Enquête post-électorale avec variables de revenu, diplôme, âge, langue, région ; jeux de données téléchargeables | `ces-eec.ca` ; dépôt **Borealis** |
| **CSES** (Comparative Study of Electoral Systems) | Module comparatif international (Canada inclus), variables socio-démographiques | `cses.org` |
| **338Canada / Qc125** | Agrégateurs de sondages, suivis par genre, âge et région | `338canada.ca`, `qc125.com` |
| **Maisons de sondage** (Léger, CROP, Ipsos, Abacus, Nanos, Pallas) | Rapports avec tableaux croisés (âge, revenu, région, langue) ; les crosstabs détaillés sont souvent dans le PDF | sites des firmes |
| **Vote Compass / Vox Pop Labs** | Données de millions de répondants (avec réserves de représentativité) | `voxpoplabs.com` |
| **ANES / ESS / World Values Survey / Eurobaromètre** | Comparaisons internationales (États-Unis, Europe, monde) | `electionstudies.org`, `europeansocialsurvey.org`, `worldvaluessurvey.org` |

**Croiser électorat et profil social.** On combine généralement : (a) les
**crosstabs d'enquête** (CES, sondages) pour la composition des électorats ;
(b) le **recensement** de Statistique Canada pour le profil des
circonscriptions ; (c) les **résultats par bureau de vote** d'Élections
Canada/Québec pour l'inférence écologique. Attention à l'**erreur
écologique** (déduire l'individu du groupe) et aux **petits échantillons**.

## 2. Revenu, classe, patrimoine et inégalités

| Source | Ce qu'on y trouve | Accès |
| --- | --- | --- |
| **Statistique Canada** | Recensement, **Enquête sociale générale (ESG)**, **Enquête sur la sécurité financière (ESF)**, Enquête canadienne sur le revenu, **Fichier de familles T1 (T1FF)**, Enquête sur la population active | `statcan.gc.ca` (données ouvertes) |
| **Institut de la statistique du Québec (ISQ)** | Données québécoises comparables | `stat.gouv.qc.ca` |
| **Directeur parlementaire du budget (DPB/PBO)** | Analyses distributives des mesures budgétaires (qui gagne, qui perd, par quintile) | `pbo-dpb.ca` |
| **IRIS** | Analyses québécoises sur les inégalités et le logement | `iris-recherche.qc.ca` |
| **OCDE** | Distribution des revenus, coin fiscal, prestations | `oecd.org` (Social and Welfare Statistics) |
| **World Inequality Database (WID)** | Parts de revenu et de patrimoine des plus riches, long terme | `wid.world` |
| **Luxembourg Income Study (LIS)** | Microdonnées comparées sur le revenu | `lisdata.lisdata.org` |

## 3. Votes et amendements (actions concrètes)

| Niveau | Source officielle | Détail |
| --- | --- | --- |
| **Fédéral** | `ourcommons.ca/Members/en/votes` | Chaque **vote par appel nominal** (division), avec le nom et le sens du vote de chaque député. **Flux XML sans clé** : `…/members/en/votes/xml` (liste exhaustive des divisions) et `…/Members/en/votes/{parl}/{session}/{division}/xml` (vote par député). **Scripts reproductibles** : `scripts/political-data/parse-ourcommons-votes.mjs` et `scripts/political-data/division-by-party.mjs`. |
| | **LEGISinfo** (`parl.ca/legisinfo`) | Étapes d'un projet de loi, amendements, comité | 
| | **Hansard** (`ourcommons.ca/en/publications`) | Débats et contenu des amendements |
| | **openparliament.ca** | Interface lisible, historique par député/parti |
| **Provincial (Québec)** | **Registre des votes** de l'Assemblée nationale (`assnat.qc.ca`) | Vote par projet de loi, **pour/contre/abstention**, par député |
| | **Journal des débats** | Amendements et débats |
| **Municipal (Montréal)** | `montreal.ca` > **procès-verbaux** du conseil et des arrondissements ; **Règlements** | Résolutions, règlements adoptés, votes quand consignés |

**Limite connue** : au municipal, les votes individuels ne sont pas toujours
consignés avec le nom (vote à main levée). Il faut alors s'appuyer sur les
procès-verbaux et les règlements adoptés, pas sur un tableau nominatif.

## 4. Exemples déjà vérifiés

- **Fédéral** : projet de loi **C-64** (régime d'assurance-médicaments),
  sanction royale le **10 octobre 2024** ; votes par appel nominal 753 et 794
  (`ourcommons.ca`).
- **Provincial** : **loi 21** (laïcité), adoptée le **16 juin 2019**, **73 pour,
  35 contre, 0 abstention** ; **loi 96** (langue), **78 pour, 29 contre** ;
  **loi 15** (Santé Québec), adoptée en 2023 (registre des votes 43-1-186).
- **Municipal** : **Règlement pour une métropole mixte** (« 20-20-20 », logement
  social/abordable/familial), adopté le **17 novembre 2020**, en vigueur le
  **1er avril 2021**, modifié depuis.

## 5. Statut de collecte (2026-10-06)

**Obtenu et intégré dans les articles** :

- **Fédéral 2025** : écarts par âge/genre/région, **collet** (cols bleus PCC +19, cols blancs PLC +11), statut d'occupation, personnes racisées (PLC +13), religion, syndicats (dépouillement PoliSci 2025) ; **participation par âge, genre et province** (Élections Canada, CSV ouvert **parsé**) ; **revenu, diplôme, âge et genre** (microdonnées **CES 2025**, fichier `.tab` de la Borealis, DOI 10.5683/SP4/SSIISF, pondéré par `pes25_weight_general_all`, croisé `pes25_votechoice2025` × `cps25_income` × `cps25_education` × `cps25_age_in_years` × `cps25_genderid`).
- **Provincial 2026** : électorat par âge/genre/région (Nanos, sept. 2026).
- **Municipal** : revenu médian des ménages par quartier/arrondissement (recensement 2021) mis en regard du clivage est/ouest.
- **Votes** : loi 21 (73-35), loi 96 (78-29), loi 15, C-64, règlement 20-20-20.

**Reste à obtenir - accès précis (obstacles vérifiés)** :

- **Revenu, scolarité, âge et genre, Québec** : **résolu le 2026-10-06** par les microdonnées **CES 2025** filtrées sur le Québec (`cps25_province = 11`) : le sous-échantillon compte plusieurs milliers de répondants, ce qui permet des crosstabs québécois pondérés. Sortie reproductible : `scripts/political-data/ces-quebec-crosstabs.mjs` → `docs/technical/political-data-ces-2025-crosstabs.md` (Québec **et** Canada, pour comparaison). La mention antérieure « la CES 2025 n'est pas provinciale » est **corrigée** : elle l'est, avec les précautions d'usage (vote déclaré, cellules minces).
- **Crosstabs des firmes (Léger/Pallas)** : restent à ouvrir **dans un navigateur** (`poliwave.com`, `338canada.com/demopolls.htm` : JavaScript, HTTP 403 en accès automatisé). Utile comme **contre-vérification** des crosstabs CES. Commandes exactes et vérifications : `docs/technical/blog-raf-browser-tasks.md`.
- **Crosstabs municipaux** : inexistants ; proxy **revenu/occupation par arrondissement**, en signalant l'**erreur écologique**.
- **Portée du flux XML fédéral** (vérifiée 2026-10-06) : `members/en/votes/xml` ne contient que le **Parlement courant** (45e, 1re session : 174 divisions).
- **Législatures antérieures (44e, 43e…)** : l'**API openparliament.ca** (`/votes/?session=44-1&format=json`, sans clé, descriptions FR/EN) les couvre. Script : `scripts/political-data/parse-openparliament-votes.mjs` ; résultats : `docs/technical/political-data-federal-votes-44.md` (**928 votes** de 44‑1) et `docs/technical/political-data-federal-votes-44-c64.md` (détail de C‑64 : 753, 794).
- **Amendements (fédéral)** : le parser accepte un **filtre** (`node scripts/political-data/parse-ourcommons-votes.mjs 45 1 amend`) ; les **85 divisions d'amendement** de la 45e législature sont dans `docs/technical/political-data-federal-amendments-45.md`.
- **Tableaux de vote exhaustifs** : **fédéral fait** (Parlement courant) (2026-10-06) - `scripts/political-data/parse-ourcommons-votes.mjs` génère la liste des **174 divisions** de la 45e législature (`docs/technical/political-data-federal-votes-45.md`), et `division-by-party.mjs` donne le décompte **par caucus** de chaque division. **Provincial et municipal** : portails rendus côté client (Assnat en ASP.NET WebForms, Montréal en JavaScript) - plan d'acquisition exact dans `docs/technical/political-data-quebec-votes-plan.md` (Playwright ou reconstitution du postback).

## 6. Méthode et honnêteté

1. Ne publier un chiffre croisé que si la **source** le donne ; sinon, l'indiquer
   comme manquant.
2. Distinguer **promesse**, **action** (vote) et **impact** (résultat mesuré).
3. Citer le **lien direct** vers le registre de vote, pas seulement le titre du
   projet de loi.
4. Signaler l'**erreur écologique** et la **taille d'échantillon**.
5. Tenir à jour le tableau de dépouillement par niveau (chantier continu).

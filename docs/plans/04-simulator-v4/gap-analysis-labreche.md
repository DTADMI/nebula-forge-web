# Analyse comparative - Simulateur Nebula Forge vs La Brèche

> **Owner**: Nebula Forge · **Last Updated**: 2026-09-08  
> Comparaison avec `ce-que-le-capital-vous-prend.html` (La Brèche / PaduTeam, septembre 2026)
>
> **Nature**: analyse comparative, pas un plan de suivi. L'état du simulateur v4 est
> consigné dans `overview.md` (*Status: complete*). Les priorités ci-dessous sont des
> candidats d'enrichissement, pas des engagements ouverts.

## Résumé exécutif

Le simulateur La Brèche opère à l'échelle **individuelle** (fiche de paie, « votre salaire ») en contexte **français** (barème URSSAF). Le nôtre opère à l'échelle **macro-systémique** (17 modules sectoriels) en contexte **québécois/canadien**. Les deux approches sont complémentaires - le meilleur simulateur conjugue les deux perspectives.

## Ce que La Brèche a que nous n'avons PAS

### Niveau 1 - Individuel (fiche de paie)
| Fonctionnalité | Description | Priorité |
|---|---|---|
| **Entrée salaire individuel** | L'utilisateur·rice entre son salaire net mensuel et voit sa fiche de paie décomposée | 🔴 HAUTE |
| **Décomposition employeur/salarié** | Lignes patronales vs salariales, qui paie quoi | 🔴 HAUTE |
| **Décomposition par statut** | Salarié, fonctionnaire, indépendant, retraité, privé d'emploi | 🔴 HAUTE |
| **Transition CSG → CSGU** | Ligne par ligne : ce qui disparaît, ce qui reste | 🟡 MOYENNE |
| **« Gonflage » debunk** | Barres empilées montrant la vraie destination des cotisations | 🟡 MOYENNE |
| **Analyse du « rendu »** | Qui récupère quoi si on supprime les cotisations (spoiler : les employeurs) | 🟡 MOYENNE |

### Niveau 2 - Entreprise
| Fonctionnalité | Description | Priorité |
|---|---|---|
| **Curseur valeur ajoutée** | Part travail vs capital interactive avec taux CSGU/IRP dynamiques | 🔴 HAUTE |
| **IRP (Impôt de Répartition)** | Taxe sur la part capital remplaçant les impôts de production | 🔴 HAUTE |
| **Clause de sauvegarde** | Plancher de profit à 10% pour les entreprises qui emploient | 🟡 MOYENNE |

### Niveau 3 - Fiscalité systémique
| Fonctionnalité | Description | Priorité |
|---|---|---|
| **IUR (Impôt Unique sur le Revenu)** | Progressif avec exonération jusqu'à 4 SMIC, 15 tranches pour le capital | 🔴 HAUTE |
| **CSV (Cotisation Sociale sur la Valeur)** | Remplace la TVA (régressif) par une contribution sur la production | 🟡 MOYENNE |
| **Suppression droits de succession sauf gros patrimoines** | 0% sous 1,3 M€, 60% au-delà | 🟢 BASSE (déjà couvert par inheritance.ts) |

### Niveau 4 - Protection sociale
| Fonctionnalité | Description | Priorité |
|---|---|---|
| **Garantie d'Emploi** | État employeur en dernier ressort, poste utile payé normalement | 🔴 HAUTE |
| **Comparaison santé USA vs Sécu** | Dépenses/PIB, espérance de vie, frais de gestion | 🟡 MOYENNE |
| **EHPAD/public vs privé** | Coût maison de retraite, aide à domicile | 🟢 BASSE (spécifique France) |
| **Coûts administratifs** | Sécu 3-4% vs assurance privée 15-20% | 🟡 MOYENNE |

### Niveau 5 - Travail et capital
| Fonctionnalité | Description | Priorité |
|---|---|---|
| **Robot/dividende/rente cotise** | La part capital de la VA contribue à la Sécu (CSGU + supplément) | 🔴 HAUTE (partiellement dans CSGU) |
| **SMIC à 2500€ + compression échelle** | Salaire minimum relevé, écart hiérarchique réduit | 🟡 MOYENNE |
| **État-employeur cotise** | L'État paie des cotisations sur la valeur du travail public | 🟡 MOYENNE |

### Niveau 6 - Visualisation
| Fonctionnalité | Description | Priorité |
|---|---|---|
| **Barres empilées horizontales** | Stacked bars pour la décomposition revenus/dépenses | 🔴 HAUTE |
| **Barres de comparaison côte-à-côte** | Privé vs Collectif avec largeurs proportionnelles | 🟡 MOYENNE |
| **Cartes KPI avec icônes** | Déjà fait en partie | 🟢 FAIT |

## Ce que NOUS avons que La Brèche n'a PAS

| Fonctionnalité | Notre simulateur |
|---|---|
| **17 modules sectoriels** | Nationalisations, immigration, agriculture, écologie, souveraineté numérique, interprovincial, crime/précarité, diversité linguistique, médias/démocratie, crime organisé, successions, mythes fiscaux, dépolitisation, CSGU |
| **Spectre politique continu** | Slider 0-100 par module |
| **Glossaire 127 termes** | Tooltips contextuels |
| **i18n EN/FR** | 944 clés de traduction |
| **Comparaison inter-modèles** | UBI, negative income tax, job guarantee, participation income |
| **Contexte québécois/canadien** | Données RRQ, FSS, RQAP, péréquation, etc. |
| **Interface expansible** | 16 panels avec tabs internes |
| **Feature flags** | Déploiement progressif |
| **Tests** | 142 tests unitaires |

## Plan d'implémentation recommandé

### Batch 1 (maintenant) - Haute priorité
1. **Module IRP** (`lib/simulator/irp.ts`) - Impôt de Répartition sur la part capital
2. **Module IUR** (`lib/simulator/iur.ts`) - Impôt Unique sur le Revenu
3. **Module Garantie d'Emploi** (`lib/simulator/job-guarantee.ts`)
4. **Composant StackedBar** (`components/ui/stacked-bar.tsx`) - Barres empilées horizontales
5. **Panel Salaire Individuel** (`components/simulator/salary-panel.tsx`) - Entrée salaire + fiche de paie
6. **Panel Bilan Entreprise** (`components/simulator/enterprise-bilan-panel.tsx`) - Curseur VA
7. **Curseur VA dans CSGU** - Ajouter le supplément haute-captation au module CSGU

### Batch 2 (prochaine session)
8. Module CSV (remplacement TVA)
9. Module État-employeur
10. Module SMIC/échelle salariale
11. Comparaison santé publique vs privée

### Batch 3 (futur)
12. EHPAD/soins longue durée (contexte canadien: CHSLD)
13. Analyse détaillée du « rendu » par statut
14. Mode « comparaison deux mondes » côte-à-côte
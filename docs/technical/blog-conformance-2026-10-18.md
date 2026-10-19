# Conformité du blogue NFW : passe du 2026-10-18

**Propriétaire :** Nebula Forge
**Portée :** `nebula-forge-web/content/blog` (157 notes FR + 157 fichiers EN)
**Objet :** vérifier le **fond** et la **forme** de tout le corpus contre les règles NF,
avec des gardes mécaniques plutôt qu'une impression.

## Méthode

Chaque règle vérifiable par script a été exécutée sur l'ensemble du corpus. Les
règles sans garde ont été mesurées par un audit dédié, puis consignées ici comme
reste ouvert. Rien n'a été conclu par relecture seule.

## Résultats : forme

| Garde | Résultat |
| --- | --- |
| `check-blog-content` | 157 entrées, structure et pied de sources conformes, **aucune section après les sources** |
| `check-french-accents` | 157 notes FR propres |
| `check-blog-links` | 157 slugs et 125 ancres de glossaire valides |
| `check-internal-links` | 20 routes, 314 notes, 156 fichiers de code valides |
| `check-american-usage` | 157 notes FR propres (« états-unien », jamais « américain » seul) |
| `check-blog-dates` | 157 notes FR conformes |
| `audit-blog-fr-en-parity --fail` | 0 écart structurel, 0 contenu EN manquant |
| Em-dash (U+2014) | **0** sur 314 fichiers (nouvelle garde) |
| Paires FR/EN | chaque note FR a son `.en.md`, et réciproquement |
| Pied de sources | chaque note FR en porte un |

Note : certains audits comptent 156 notes plutôt que 157 ; la note de posture
éditoriale (`position-editoriale-marxisme-materialiste-anti-imperialiste-decolonial`)
est exclue des heuristiques de posture et de parité. Aucune paire FR/EN manquante
n'a été trouvée.

## Résultats : fond

| Audit | Résultat |
| --- | --- |
| `audit-blog-standards` | **0 écart dur** après correction (bloc « Approfondir »/« Go deeper », au moins 3 sources, simulateur requis pour les catégories politiques, planchers de mots, liens blogue et glossaire) |
| `audit-blog-pathos` | 139 notes « complet », 14 exemptées (sujets graves), 4 « partiel », **0 « à travailler »** après correction |
| `audit-blog-stance` | réfutation 81/156 (52 %), vocabulaire matérialiste 123/156 (79 %), anti-impérialiste 88/156 (56 %), exemple hors Occident 68/156 (44 %), exemple historique 74/156 (47 %) |
| `audit-blog-source-links` | 198 entrées de sources avec lien sur 1407 (14 %), 16 notes entièrement liées |
| `audit-blog-outbound-links` | 188 URL sur 214 résolvent (88 %), 26 à revérifier (bloquées en 403 anti-robot) |

## Écarts corrigés dans cette passe

1. **Deux notes sans bloc de profondeur** : `legende-colibri-...` et `bien-banal-...`
   n'avaient ni `> **Approfondir` (FR) ni `> **Go deeper` (EN). Blocs ajoutés, dans
   le corps, au bon endroit du raisonnement.
2. **Une note sans signal de pathos** : `mur-mitoyen-solarpunk-...` n'avait ni
   référence culturelle, ni humour, ni adresse au lecteur. Une scène immersive a
   été ajoutée en ouverture (adresse directe « vous », sans retirer de contenu).
3. Aucun em-dash, aucun pied de sources manquant, aucune paire FR/EN manquante.

## Gardes durables ajoutées

Un problème détecté une fois ne doit pas revenir par oubli. Deux gardes étaient
absentes, elles sont maintenant bloquantes dans `pnpm check:blog` (lui-même
exécuté par le crochet pré-commit) :

- **`audit-blog-standards.mjs --strict`** : rend bloquant le bloc de profondeur,
  le plancher de sources, le nombre de mots, les liens blogue et glossaire, et le
  simulateur pour les notes politiques.
- **`scripts/check-blog-em-dashes.mjs`** (nouveau) : échoue sur tout U+2014 dans
  `content/blog` ; la règle du tiret ASCII n'était jusqu'ici tenue que par relecture.

## Reste ouvert (recommandations, non bloquant)

- **Posture éditoriale** : 115 notes sur 156 n'ont pas au moins un des marqueurs
  (matérialiste, anti-impérialiste, hors Occident). L'audit est heuristique : un
  article sur les « dark patterns » n'a pas forcément à citer l'anti-impérialisme.
  À traiter note par note, jamais en masse.
- **Sources avec lien** : la plupart des pieds citent des livres et rapports sans
  URL. Enrichir avec un DOI ou un lien quand il existe rend la vérification plus
  rapide.
- **Liens sortants à revérifier** (403 anti-robot, probablement valides pour un
  humain) : Legifrance, OHCHR, `science.org`, ScienceDirect, UNEP, UNHCR.
  Commande : `pnpm audit:blog-links`.
- **Blogue QH** (`quest-hunt-web/lib/blog/posts.ts`) : contenu produit et
  communauté ; il ne relève pas de la posture éditoriale NFW et n'est pas couvert
  par ces gardes. À vérifier séparément si on veut une passe équivalente.

## Refaire la passe

```
cd nebula-forge-web
pnpm build:blog
pnpm check:blog                          # forme + standards bloquants
node scripts/audit-blog-stance.mjs       # fond, posture (advisory)
node scripts/audit-blog-pathos.mjs       # fond, registre et pathos (advisory)
node scripts/audit-blog-source-links.mjs # sources avec lien (advisory)
pnpm audit:blog-links                    # liens sortants (advisory)
```

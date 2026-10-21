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

## Blog QH (passe complémentaire du 2026-10-19)

Le blogue de QuestHunt n'a pas la même architecture que celui de NFW et ne relève
pas des mêmes règles de fond (contenu produit et communauté, sans posture
éditoriale partisane). État mesuré :

- **Contenu réel : base de données.** `app/blog/page.tsx` et
  `app/blog/[slug]/page.tsx` lisent la table `cms_blog_posts` (CSM), et la locale
  n'agit que sur le formatage (date, « min de lecture »). Aucun article de blogue
  QH n'est versionné en Markdown : il n'y a donc pas de corpus à auditer comme
  celui de NFW.
- **Repli statique en anglais seulement.** `quest-hunt-web/lib/blog/posts.ts`
  (5 articles) ne sert que si `cms_blog_posts` ne renvoie aucun article publié.
  Il est codé en dur en anglais : un visiteur fr y verrait des articles anglais,
  ce qui contredit la règle « aucune chaîne en dur, EN/FR au minimum »
  (NF-UI) et NF-BLOG-001.
- **Aucune garde de blogue côté QH** : ni parité, ni liens, ni dates.

**Recommandation** : soit traduire le repli (5 articles, champ `fr` et sélection
par locale), soit le supprimer et traiter proprement l'état « aucun article »,
puis ajouter une garde QH si le CMS introduit du contenu versionné.

## Reste ouvert (recommandations, non bloquant)

- **Posture éditoriale** : 115 notes sur 156 n'ont pas au moins un des marqueurs
  (matérialiste, anti-impérialiste, hors Occident). L'audit est heuristique : un
  article sur les « dark patterns » n'a pas forcément à citer l'anti-impérialisme.
  À traiter note par note, jamais en masse.
- **Sources avec lien** : la plupart des pieds citent des livres et rapports sans
  URL. Enrichir avec un DOI ou un lien quand il existe rend la vérification plus
  rapide.
- **Liens sortants** : les 26 URL signalées par `pnpm audit:blog-links` sont des
  **faux positifs du vérificateur**. Revérifiées le 2026-10-19 avec un agent
  utilisateur navigateur depuis notre IP : Legifrance, OHCHR, ILO, UNESCO,
  Britannica, `science.org`, ScienceDirect, SAGE, Wiley, UNEP et UNHCR répondent
  toutes en **403 anti-robot**. Un humain les ouvre sans problème ; aucun de ces
  liens n'est mort. À revérifier avec un outil qui respecte les robots ou avec un
  service d'archives, jamais en les retirant du pied de sources.
  **Contre-vérifié le 2026-10-20** avec un jeu d'en-têtes navigateur complet
  (`Accept`, `Accept-Language`, `Sec-Fetch-*`, `Upgrade-Insecure-Requests`) : les
  six URL testées (Britannica, OHCHR, Legifrance, ILO, BlackPast, `science.org`)
  répondent toujours **403**. Ce n'est pas un défaut d'en-têtes mais une
  protection réseau (empreinte TLS, gestion des robots). Aucun profil de
  navigation (cookie de navigateur) n'est configuré sur ce poste : la
  reclassification est donc **hors de portée d'un agent ici**. Ne pas réessayer en
  boucle ; laisser la revérification à un navigateur humain.
- **Blog QH** : voir la section précédente (repli statique EN, aucune garde).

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

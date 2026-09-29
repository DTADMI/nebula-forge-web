# Architecture de lecture des articles NFW

**Propriétaire** : Nebula Forge Digital Studio  
**Dernière mise à jour** : 2026-09-17

## Objectif

Cette documentation explique comment une note du blogue passe d'un texte dense à une page que l'on peut parcourir, comprendre et relire. Elle s'adresse à toute personne qui rédige ou modifie un article, même sans expérience en design web.

Une page lisible répond rapidement à quatre questions :

1. De quoi parle le texte ?
2. Pourquoi cela me concerne-t-il ?
3. Comment les idées sont-elles organisées ?
4. Où puis-je vérifier un chiffre ou reprendre ma lecture ?

## Le format livré par le site

La page d'article construit automatiquement plusieurs repères à partir de `lib/data.ts` :

- le titre et l'extrait sont regroupés dans un en-tête calme ;
- le temps de lecture est calculé à partir d'une vitesse moyenne de 220 mots par minute ;
- les titres Markdown de niveau `##` et `###` alimentent un sommaire ;
- les articles d'au moins 1 800 mots ou 6 sections reçoivent un sommaire latéral sur grand écran ;
- la colonne de lecture est limitée à environ 66 caractères par ligne ;
- les tableaux s'adaptent à leur contenant : tableau sémantique sur largeur suffisante, cartes empilées avec libellé de colonne sur contenant étroit (mobile ou colonne/panneau réduit), sans défilement horizontal imposé ;
- les citations, listes et titres ont des espacements propres pour éviter l'effet de mur de texte ;
- les images Markdown sont chargées avec un texte alternatif et ne sont pas ajoutées automatiquement.

Le temps de lecture est une estimation. Il aide à décider si l'on commence maintenant ; il ne mesure ni la difficulté du sujet ni la valeur de l'article.

## Comment préparer un article

Commencer par un paragraphe d'ouverture qui donne une raison concrète de continuer. Après l'ouverture, placer des titres qui annoncent une idée complète, par exemple `## Ce que la mesure change pour un ménage`, plutôt que `## Données`.

Un paragraphe doit généralement porter une seule idée et compter deux à quatre phrases. Quand un passage dépasse quelques paragraphes, le découper avec un titre, une liste, une citation ou un tableau court. Chaque nombre important doit être accompagné de son unité, de sa période, de sa population et de sa source.

Pour une comparaison, choisir le bon outil :

| Besoin | Format conseillé |
|---|---|
| Montrer une idée centrale | Paragraphe court avec une phrase mise en évidence |
| Faire entendre une source | Citation Markdown avec attribution |
| Comparer quelques options | Tableau de 3 à 6 colonnes, lisible sur mobile |
| Décrire une suite d'étapes | Liste numérotée |
| Expliquer un concept | Exemple concret, puis définition précise |
| Montrer une tendance | Graphe ou image avec titre, source, unités et texte alternatif |

Un graphe doit répondre à une question précise. Il doit afficher la période, l'unité, la source et les limites de la mesure. Un graphe sans source ou sans explication ajoute du décor mais peu de compréhension.

Une citation mérite son propre bloc lorsqu'une voix, une formulation originale ou un témoignage apporte quelque chose que le résumé ne transmet pas. L'écrire en Markdown avec `>` et en italique, puis attribuer clairement l'auteur et la source quand elle est connue. Une citation ne doit pas servir à remplir un espace : elle doit être courte, fidèle, contextualisée et suivie d'une explication qui relie ses mots à l'argument.

### Tableaux de données

Un tableau sert à comparer ou retrouver des valeurs. Il ne sert pas à mettre en page des paragraphes. La première ligne doit contenir des en-têtes explicites ; la page ajoute un nom accessible au tableau et les lecteurs d'écran reçoivent des cellules `th` identifiées comme en-têtes de colonne. Garder un tableau de comparaison à quelques colonnes et lignes utiles. Si la comparaison devient trop large, réduire le nombre de dimensions ou proposer plusieurs tableaux thématiques.

Sur un contenant étroit, un tableau large ne force pas un défilement horizontal : il se présente en cartes empilées, une ligne par carte, chaque valeur précédée du libellé de sa colonne. Le tableau sémantique reste dans le DOM (les lecteurs d'écran continuent de relier chaque valeur à son en-tête). Le composant `components/ui/responsive-table.tsx` injecte ces étiquettes à partir de la ligne d'en-tête du Markdown ; deux variantes partagent la même logique : `blog` (`.blog-table-card-label`, pour la prose claire) et `dark` (`.rt-label`, pour les panneaux sombres des simulateurs, repérables par `[data-responsive-table]`). Le CSS `app/globals.css` (règle `@media (max-width: 640px)`) empile la ligne et masque l'en-tête visuellement tout en le laissant dans l'arbre d'accessibilité. Les étiquettes sont du vrai texte (pas un pseudo-élément CSS) pour rester lisibles par les lecteurs d'écran.

Le choix du composant suit la matrice de décision de la compétence `.agents/skills/responsive-data-display/SKILL.md` : cartes empilées, onglets par option, onglets par groupe de colonnes, ou liste de définitions, selon la forme des données et la largeur réellement disponible (et non selon la seule taille de l'écran). Le texte autour doit expliquer ce que le lecteur doit remarquer : le lecteur ne devrait pas avoir à deviner la conclusion en parcourant des chiffres. Les unités, la période, la population étudiée, les valeurs manquantes et la source apparaissent dans le texte ou dans une légende immédiatement associée.

### Graphes, images et illustrations

Une illustration doit remplir une fonction précise : montrer une tendance, expliquer une relation, situer un lieu, ou rendre un mécanisme compréhensible. Les graphes ne doivent pas utiliser de perspective 3D, d'axe tronqué ou de couleur seule pour dramatiser une différence. Afficher les unités, la période, les catégories et la source ; signaler les estimations, marges d'erreur et changements de définition.

Une image informative reçoit un texte alternatif qui décrit l'information utile. Un graphe ou diagramme complexe demande deux niveaux de description : une phrase courte dans le texte alternatif et une description longue dans la légende ou le paragraphe voisin, avec les tendances et valeurs nécessaires. Une image décorative reçoit un texte alternatif vide et ne doit pas porter un argument. Les images de personnes ou de communautés doivent être contextualisées, créditées et choisies avec respect ; elles ne doivent pas réduire des groupes à leur souffrance.

## Choisir une architecture

Une note courte peut rester en une colonne. Une analyse avec plusieurs sections doit offrir un sommaire. Une analyse longue doit donner des sections autonomes, rappeler le fil directeur au milieu et conclure avec une conséquence claire. Un débunk doit répéter une unité stable : affirmation, réalité documentée, conséquence.

Le sommaire n'est pas une décoration. Il permet au lecteur de mesurer la longueur, de sauter à une question précise et de revenir au texte sans perdre sa place. Sur mobile, il reste au-dessus du texte ; sur grand écran, les longues analyses disposent aussi d'une version latérale.

## Typographie et accessibilité

Le texte est aligné à gauche, jamais justifié. Une ligne trop longue rend le passage à la ligne suivante difficile ; une ligne trop courte crée un rythme haché. Le site vise environ 66 caractères par ligne et reste sous la limite de 80 caractères recommandée par WCAG 2.2 pour les blocs de texte.

Le corps du texte utilise une taille de `1rem` sur petit écran et `1.0625rem` au-delà, avec un interligne de `1.68` à `1.7`. Chaque paragraphe porte une seule idée et reçoit `1.25rem` de séparation ; il ne faut pas ajouter des lignes vides artificielles dans le Markdown pour simuler cet espace. Les titres annoncent une idée, restent solidaires du paragraphe qui suit et reçoivent `3.25rem` avant / `1rem` après pour un `h2`, puis `2.25rem` avant / `0.75rem` après pour un `h3`.

Ces valeurs sont des repères de lecture, pas une décoration : elles créent une hiérarchie visible sans transformer chaque phrase en bloc isolé. Le format court conserve ces valeurs ; le format structuré et le long format utilisent la même densité afin que le lecteur ne doive pas réapprendre la page. Les tailles utilisent des unités relatives ou fluides afin que le lecteur puisse agrandir le texte jusqu'à 200 %.

Les tableaux ne doivent pas être compressés jusqu'à devenir illisibles. Sur un contenant étroit, le tableau se replie en cartes empilées plutôt que de déborder horizontalement ; sur un contenant large, il reste un tableau aligné. Les couleurs ne sont jamais l'unique moyen de distinguer deux données : les en-têtes et les libellés restent présents dans les deux présentations.

### Contrat visuel par format

| Format | Quand l'utiliser | Structure minimale | Densité et repères |
|---|---|---|---|
| `brief` | Une idée, moins de 1 200 mots et peu de sections | Ouverture, 1 à 2 blocs, conclusion | Une colonne, pas de sommaire latéral, paragraphes courts |
| `structured` | Analyse intermédiaire avec au moins 2 sections | Ouverture, `##` explicites, conclusion | Sommaire au-dessus du texte, une idée par paragraphe |
| `comparison` | Options ou programmes comparés | Critères, tableau court ou listes, interprétation | Tableau adaptatif (cartes empilées sur contenant étroit), conclusion après les données |
| `long-form` | Au moins 1 800 mots ou 6 sections | Fil directeur, sections autonomes, rappels, conclusion | Sommaire supérieur et latéral, mêmes marges de texte |
| `simulator` | Article qui explique un outil interactif | Problème, méthode, limites, lecture des résultats | L'explication précède l'outil ; aucune donnée importante ne repose sur l'interface seule |

Le routage est calculé dans `lib/blog-reading.ts`. La grille de bureau réserve une colonne latérale seulement dans les formats longs ou comparatifs et réduit toujours la colonne de lecture pour tenir dans le conteneur disponible. Une règle CSS ne doit jamais additionner une largeur fixe de `66ch` à une colonne latérale fixe sans `minmax(0, 1fr)`.

## Vérification avant publication

- Le titre tient-il sa promesse sans clickbait ?
- L'ouverture explique-t-elle l'enjeu dans les trois premières phrases ?
- Les titres permettent-ils de parcourir le texte sans lire chaque ligne ?
- Chaque terme spécialisé est-il défini lors de sa première apparition ?
- Les chiffres ont-ils une source, une date, une unité et une mise en contexte ?
- Les tableaux sont-ils courts et compréhensibles sur 320 px ?
- Les tableaux s'empilent-ils en cartes libellées (aucun défilement horizontal) à 320 px ?
- Le changement de langue met-il à jour tout l'article sans rechargement manuel ?
- Les images ont-elles un texte alternatif et une fonction réelle ?
- Les graphes indiquent-ils axes, unités, période, source et incertitude ?
- Les tableaux ont-ils des en-têtes sémantiques, une légende accessible et une seule question de comparaison ?
- Le texte est-il aligné à gauche, assez grand et suffisamment espacé ?
- La version française et la version anglaise suivent-elles la même logique ?
- La conclusion rappelle-t-elle l'idée principale et la conséquence politique ou pratique ?

## Sources de recherche

- W3C, *Understanding Success Criterion 1.4.8: Visual Presentation*, WCAG 2.2, https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html.
- W3C, *Tables Tutorial*, https://www.w3.org/WAI/tutorials/tables/.
- W3C, *Complex Images*, https://www.w3.org/WAI/tutorials/images/complex/.
- W3C, *Understanding Success Criterion 1.1.1: Non-text Content*, WCAG 2.2, https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html.
- web.dev, *Typography*, https://web.dev/learn/design/typography.
- Nielsen Norman Group, Jakob Nielsen, *Legibility, Readability, and Comprehension: Making Users Read Your Words*, 2015, mis à jour 2022, https://www.nngroup.com/articles/legibility-readability-comprehension/.
- Nebula Forge, `docs/technical/blog-communication-strategies.md`, patrons de communication et sources scientifiques.

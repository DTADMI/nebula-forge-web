# Cartographie relationnelle : cahier des charges, architecture et limites

> **Owner** : Nebula Forge Digital Studio
> **Derniere mise a jour** : 2026-11-26
> **Surface** : `nebula-forge-web`, route `/cartographie`
> **Origine** : le visualiseur de reseau de Velvet Galaxy (`app/network/network-visualization.tsx`,
> 2 347 lignes, plus cinq dialogues). Ce document reprend son **cahier des charges** et
> explique, fonctionnalite par fonctionnalite, ce qui est repris, adapte ou ecarte.

---

## 1. Objectif

Offrir a **n'importe qui**, sans compte et sans base de donnees, un visualiseur de
relations qui :

1. se nourrit d'un fichier (JSON, YAML, CSV) ou d'un formulaire ;
2. laisse la personne nommer ses propres liens, couleurs, formes et styles de trait ;
3. se lit en **tableau, arbre, graphe 2D et galaxie 3D** ;
4. affiche une **legende** qui explique chaque trait et chaque forme ;
5. s'exporte en image (PNG, JPEG), en document imprimable (PDF via l'impression) et en
   fichier de donnees ;
6. sert de **demonstration du studio** : ce que nous savons faire en interface, en
   ergonomie, en mobile, en retour d'information, sans casser l'architecture du site.

### Non-objectifs, enonces pour eviter la derive

- Ce n'est **pas** un reseau social : pas de comptes, pas de profils publics, pas de
  demandes d'amitie, pas de moderation, pas de subscription.
- Ce n'est **pas** un outil d'analyse de reseau : pas de calcul de centralite, pas de
  detection de communaute, pas de note d'influence.
- Ce n'est **pas** un service : rien n'est stocke sur un serveur, rien n'est envoye.

---

## 2. Le cahier des charges herite de Velvet Galaxy

Inventaire releve dans le code source de VG (fichier et dialogues cites). La colonne
« statut » est celle du present document : **repris** (meme intention), **adapte**
(meme intention, autre mecanique parce que le contexte change), **ecarte** (specificite
du reseau social, sans objet ici).

### 2.1 Modele de donnees

| # | Fonctionnalite VG | Source | Statut | Commentaire |
| --- | --- | --- | --- | --- |
| 1 | Noeuds typés : vous, groupe, profil externe | `network-visualization.tsx` (`NetworkNode.type`) | adapte | Trois origines deviennent des **groupes** declares par la personne, plus une racine facultative |
| 2 | Couleur de noeud personnalisable | `nodeColors`, `external_profiles.node_color` | repris | Couleur par personne, heritee du groupe |
| 3 | Notes libres par personne | `node-edit-dialog` (champ `Notes`) | repris | Non dessinees, presentes dans les donnees exportees |
| 4 | Sous-titre (role, dates) | `display_name` + `member_count` | adapte | Champ `subtitle` libre, sans semantique de reseau |
| 5 | Types de liens predefinis (ami, partenaire, famille, collegue, connaissance) | `relationshipFilters`, legende | ecarte | Une taxonomie imposee contredit la regle « les mots sont ceux de la personne » |
| 6 | Types de liens personnalises (libelle, description, couleurs, style de trait) | `custom_relationship_types`, `relationship-type-selector.tsx` | repris | Devient la **legende** : identifiant, libelle, couleur, style de trait, forme |
| 7 | Plusieurs liens entre deux memes personnes | `relationships[nodeId]` (tableau) | repris | Aucune contrainte d'unicite par paire |
| 8 | Liens temporaires non enregistres | `temporaryRelationships` | ecarte | Sans base de donnees, tout est « temporaire » : la notion disparait |
| 9 | Demande d'approbation d'un type personnalise | `requested_label`, statut de demande | ecarte | Mecanique sociale (consentement entre comptes), sans objet |
| 10 | Profils externes (personne hors plateforme) | `external_profiles`, `custom-relationship-dialog.tsx` | adapte | Tout le document est externe : la distinction disparait |
| 11 | Notes par lien | `external_relationships.notes` | repris | Champ `notes` ajoute au lien (nouveau) |

### 2.2 Rendu

| # | Fonctionnalite VG | Source | Statut | Commentaire |
| --- | --- | --- | --- | --- |
| 12 | Projection 3D (rotation X puis Y, perspective) | `project3DTo2D` | repris | Reecrite en fonction pure et testee |
| 13 | Zoom 0,5 a 3 | `handleWheel`, `handleZoomIn` | repris | 0,15 a 6 (les grands documents en ont besoin) |
| 14 | Rotation automatique | `autoRotate` | repris, desactive par defaut | Off par defaut et refuse sous `prefers-reduced-motion` |
| 15 | Champ d'etoiles en fond | `stars`, animation | ecarte | Decor sans fonction ; la sobriete est une valeur du site |
| 16 | Halo et anneau de selection | `auraSize`, `isSelected` | repris | Le halo marque la selection, l'anneau marque le survol clavier |
| 17 | Etiquettes affichees selon le zoom | `index === 0 \|\| zoom > 1.2 \|\| isSelected` | repris | Regle equivalente : etiquettes masquees quand le zoom est trop faible pour lire |
| 18 | Cinq styles de trait (plein, tirete, pointille, double, ondule) | `lineStyle` | repris | Meme liste, meme intention |
| 19 | Epaisseur de trait reglable (1 a 8) | `edgeThickness` | repris | Reglage global plus un poids par lien |
| 20 | Taille de noeud reglable (8 a 32) | `nodeSize` | repris | Reglage global, 6 a 28 |
| 21 | Espacement des noeuds reglable (150 a 600) | `nodeSpacing` | repris | Agit sur l'etendue de la simulation |
| 22 | Nombre maximal de noeuds (10 a 200) | `maxNodes` | adapte | Devient un **plafond d'affichage** avec compteur explicite, pas une coupe silencieuse |
| 23 | Etiquettes de liens activables | `showEdgeLabels` | repris | Bascule dediee |
| 24 | Couleurs par categorie (vous, groupes, externes) | `nodeColors` | adapte | Couleurs par groupe, editees dans la legende |
| 25 | Formes de noeud | absent (cercles seulement) | ajout | Quatre formes pour distinguer sans dependre de la couleur (accessibilite) |

### 2.3 Interaction

| # | Fonctionnalite VG | Source | Statut | Commentaire |
| --- | --- | --- | --- | --- |
| 26 | Glisser pour pivoter | `handleMouseMove` | repris | En vue galaxie ; en graphe 2D le glisser deplace |
| 27 | Maj + glisser pour deplacer le cadrage | `cameraOffset` | repris | Bouton droit ou Maj |
| 28 | Ctrl + glisser pour deplacer un noeud | `manualPositions` | repris | Mode « placer » explicite, pas un modificateur cache |
| 29 | Molette pour zoomer | `handleWheel` | repris | Plus pincement a deux doigts sur mobile |
| 30 | Clic sur un noeud : panneau de details | carte `selectedNode` | repris | Nom, sous-titre, groupe, notes, nombre de liens, liens listes |
| 31 | Double-clic : centrer et mettre en evidence | `centerNodeInView`, `highlightConnections` | repris | Double-clic ou touche `c` |
| 32 | Clic sur un lien : edition | `isEdgeEditOpen`, avertissement | adapte | Selection d'un lien, mise en evidence des deux extremites, edition dans l'onglet Modifier |
| 33 | Masquer un noeud | `hiddenNodes` | repris | Avec compteur et bouton « tout reafficher » |
| 34 | Recherche de noeuds | `searchQuery` | repris | Champ visible, compteur de resultats, message quand rien ne correspond |
| 35 | Filtre par type de lien | `relationshipFilters` | repris | Cases a cocher alimentees par la legende |
| 36 | Afficher les groupes / seulement les personnalises | `showGroups`, `showCustomOnly` | adapte | Devient « filtrer par groupe » et « filtrer par type de lien » |
| 37 | Statistiques (connexions, visibles, caches, liens, zoom) | carte « Your Network » | repris | Meme information, en une seule barre de statut lisible |
| 38 | Aide des gestes a l'ecran | carte « Your Network » | repris | Aide contextuelle depliable, raccourcis listes |
| 39 | Mode navigation / mode deplacement manuel | `manualPositionMode` | repris | Bascule nommee, icone et infobulle |
| 49 | Selectionner une personne sans viser un pixel | absent | ajout | Liste des personnes dans le panneau de details : c'est le chemin clavier et lecteur d'ecran |

### 2.4 Donnees et sorties

| # | Fonctionnalite VG | Source | Statut | Commentaire |
| --- | --- | --- | --- | --- |
| 40 | Export PNG | `handleExportImage` | repris | Plus JPEG, plus previsualisation de ce qui sera exporte |
| 41 | Import JSON | absent (Supabase) | ajout | Plus YAML et CSV, avec messages d'erreur par ligne |
| 42 | Lecture en tableau | absent | ajout | Accessibilite : les donnees restent lisibles sans canvas |
| 43 | Lecture en arbre | absent | ajout | Hierarchie quand elle existe |
| 44 | Legende a l'ecran et a la fin | carte « Map Legend » | repris | Legende dessinee **et** version HTML, avec les interactions |
| 45 | Liens vers profils et groupes | `/profile/[id]`, `/groups/[id]` | ecarte | Ces surfaces n'existent pas dans NFW |
| 46 | Avatars, nombre de membres | `Avatar`, `member_count` | ecarte | Aucune photo, aucun compteur social |
| 47 | Acces reserve aux abonnes | `checkSubscriptionStatus` | ecarte | Une demonstration du studio se montre, elle ne se verrouille pas |
| 48 | Persistance en base | Supabase, 8 tables | ecarte | Aucune base : le document vit dans l'onglet et dans le fichier exporte |

**Total : 49 fonctionnalites, dont 29 reprises telles quelles, 7 adaptees, 5 ajoutees et
8 ecartees** (comptage refait ligne par ligne le 2026-11-26 ; la premiere redaction
annoncait 10 ecartees, ce qui etait faux).

---

## 3. Ce que le visualiseur refuse de faire

Ce sont des regles de conception, pas des intentions. Chacune se verifie dans le code.

1. **Aucune note sur les personnes.** Pas de centralite, pas de « personne la plus
   connectee », pas de classement. Un graphe social qui note des gens fabrique une
   hierarchie que personne n'a demandee.
2. **Aucun vocabulaire impose.** Pas de taxonomie ami, partenaire, famille : la personne
   nomme ses liens. Une liste par defaut serait lue comme un modele a suivre.
3. **Aucune deduction.** Ce qui est dessine est ce qui est declare. Pas de lien suggere,
   pas de « vous connaissez peut-etre ».
4. **Aucune sortie de donnees.** Le fichier est lu dans le navigateur, le document reste
   en memoire de l'onglet, rien n'est envoye, rien n'est mesure. La page le dit a
   l'endroit ou la personne depose son fichier, pas dans une politique.
5. **Aucune capture d'attention.** La rotation automatique est eteinte par defaut et
   refusee sous `prefers-reduced-motion` ; aucune animation ne demarre seule.
6. **Aucune donnee personnelle dans l'exemple.** L'exemple livre est fictif, et
   l'import rappelle que des noms de personnes reelles sont des donnees personnelles.

---

## 4. Architecture

### 4.1 Couches, et pourquoi

```
app/cartographie/page.tsx          serveur : metadonnees seulement
components/cartographie/
  cartographie-client.tsx          orchestrateur : etat, onglets, import, export
  map-view.tsx                     toile + interactions + recouvrements
  map-panels.tsx                   recherche, reglages, filtres, details, legende, aide
  table-tree-views.tsx             tableau et arbre
  editor-panels.tsx                edition du document brut
lib/cartographie/
  schema.ts                        document, valeurs par defaut, incoherences
  parse.ts                         JSON / YAML / CSV, import et export
  layout.ts                        forces 2D et 3D, arbre, projection (pur)
  view.ts                          filtres, statistiques, test de survol (pur)
  render.ts                        dessin canvas (pur a la toile pres)
  export.ts                        PNG / JPEG hors ecran, fichiers
```

Regle de dependance, dans un seul sens : `schema <- parse <- layout <- view <- render`, et
les composants consomment la couche `lib` sans jamais y dessiner. Consequences concretes :

- **aucun etat de document dans `render.ts`** : il recoit un document resolu et des
  positions, donc il ne peut pas diverger de l'export ou du tableau ;
- **aucune dependance ajoutee** : ni d3, ni three.js. La projection et la simulation
  tiennent en 300 lignes testables, contre des centaines de kilooctets pour un site public
  dont la page d'accueil pese deja ce qu'elle pese ;
- **determinisme** : la simulation prend une graine fixe. Deux rendus d'un meme document
  donnent la meme image, sinon l'export n'a pas de valeur et un test visuel ne veut rien dire ;
- **respect de l'architecture NFW** : page serveur pour les metadonnees, tout l'interactif
  dans un composant client unique, aucun route handler, aucune base, aucun secret.

### 4.2 Pourquoi pas un paquet partage avec Velvet Galaxy

VG lit huit tables et suppose une session : son visualiseur n'est pas un composant
reutilisable, c'est une surface applicative. Extraire un paquet commun entre deux depots
distincts serait une decision d'architecture separee (ADR), a prendre le jour ou les deux
cotes voudront la meme mecanique. En attendant, ce qui voyage est le **cahier des
charges** (ce document), pas le code.

---

## 5. Interface, ergonomie, mobile

### 5.1 Regles tenues

- **Une seule zone de defilement par cadre** : la toile ne defile pas (on la deplace et
  on la zoome), la colonne de panneaux defile a l'interieur d'elle-meme, et la feuille
  basse mobile aussi. La PAGE, elle, defile comme n'importe quelle page de contenu du
  site : elle porte un titre, une explication et une carte, et sur un telephone la carte
  commence apres une hauteur d'ecran de contexte. C'est assume plutot que pretendu :
  l'alternative serait de supprimer le texte qui explique l'outil.
- **Les controles restent visibles** : la barre d'outils et la barre de statut sont fixes,
  la carte est au centre. On ne fait jamais defiler pour atteindre un bouton utile.
- **Mobile d'abord** : a moins de 640 px, les panneaux deviennent une feuille basse a
  onglets (Reglages, Filtres, Legende, Details) ouverte par un bouton unique ; les cibles
  tactiles font au moins 36 px ; aucune information n'est reservee au survol.
- **Aucune attente muette** : chaque action dit son etat. L'import annonce le nombre de
  personnes lues, l'export annonce le fichier ecrit, un filtre qui ne correspond a rien le
  dit au lieu d'afficher une toile vide, et un reglage qui n'a pas encore fini de
  recalculer la disposition affiche « Recalcul de la disposition... » (la valeur est
  differee, le curseur suit le doigt, l'indicateur dit que le reste suit).
- **Deux chemins partout** : chaque action a un bouton **et** un raccourci, et les
  raccourcis sont listes dans l'aide (`?`). La selection d'une personne a meme trois
  chemins : clic sur la toile, double clic, et liste dans le panneau de details (le seul
  qui existe sans canvas, donc celui du clavier et du lecteur d'ecran).
- **Etats visibles** : tout controle montre son etat (`aria-pressed`, fond, coche) et son
  infobulle ; un bouton inerte n'existe pas.
- **Contraste et formes** : la distinction entre groupes ne repose pas sur la seule
  couleur, d'ou les quatre formes de noeud et les cinq styles de trait.

### 5.2 Raccourcis

`+` / `-` zoom, `0` recadrer, `f` recherche, `v` changer de vue, `l` legende,
`h` masquer la personne selectionnee, `c` centrer, `Echap` fermer un panneau, `?` aide.

---

## 6. Donnees et confidentialite

| Question | Reponse tenue par le code |
| --- | --- |
| Ou va le fichier importe ? | nulle part : `File.text()` puis analyse en memoire |
| Le document est-il conserve ? | non, sauf si la personne exporte ; fermer l'onglet le perd, et c'est dit |
| Y a-t-il une mesure d'usage ? | non : aucune balise, aucun evenement, aucun identifiant |
| Que dire des personnes reelles ? | un rappel dans la zone d'import : des noms de personnes sont des donnees personnelles |

Le choix de **ne pas** persister est deliberé : un stockage local silencieux dans un
navigateur partage laisserait des noms de personnes a la disposition de la session
suivante.

---

## 7. Tests et verifications

| Ce qui est verifie | Moyen |
| --- | --- |
| Resolution du document (defauts, doublons, liens orphelins) | `tests/unit/cartographie-schema.test.ts` |
| Import et export des trois formats | `tests/unit/cartographie-parse.test.ts` |
| Determinisme des mises en page et projection | `tests/unit/cartographie-layout.test.ts` |
| Filtres, statistiques, test de survol, voisinage | `tests/unit/cartographie-view.test.ts` |
| Le rendu ecrit bien etiquettes et legende, et sait se taire | `tests/unit/cartographie-layout.test.ts` (toile enregistreuse) |
| Compilation, lint, tests, build de production | `tsc --noEmit`, `eslint`, `vitest run`, `next build` |
| La page se charge, la recherche filtre, le tableau porte les memes liens, l'export produit un fichier, une personne se selectionne sans canvas, le masquage se voit au compteur, rien ne deborde a 320 px, les panneaux s'ouvrent et se ferment | `e2e/cartographie.spec.ts` (Playwright, 6 cas) |
| La zone cliquable est exactement la tache dessinee | `tests/unit/cartographie-view.test.ts` (`nodeRadiusFor` partage) |
| Un glissement de souris retombe sous le curseur, meme vue tournee | `tests/unit/cartographie-layout.test.ts` (`screenDeltaToWorld`) |
| Les bornes des curseurs viennent du registre, et les valeurs par defaut tiennent dedans | `tests/unit/cartographie-settings.test.ts` |
| Le cadrage recentre le document, donc l'export ne coupe aucun noeud | `tests/unit/cartographie-layout.test.ts` (`fitView`) |
| L'impression cache la navigation et les commandes, et garde la carte | `e2e/cartographie.spec.ts` (media `print`, styles calcules) |
| Le registre des limites correspond exactement a la documentation, et le budget d'iterations respecte la mesure | `tests/unit/cartographie-limits.test.ts` |
| Aucune etiquette posee n'en chevauche une autre, et le taux pose ne descend pas sous le cliquet | `tests/unit/cartographie-labels-measure.test.ts` |
| Le tri par distance est deterministe et departage par nom | `tests/unit/cartographie-distances.test.ts` |
| Un lien se cree sans viser la toile, et il existe dans les donnees | `e2e/cartographie.spec.ts` |
| La personne selectionnee se deplace au clavier, et le deplacement est annonce | `e2e/cartographie.spec.ts` |
| Le rendu s'ajuste a la toile : un document de huit personnes ne sort pas a 35 % illisible sur un ecran de 1 280 px | normalisation de l'etendue dans `forceLayout` + zoom d'ajustement derive dans `map-view.tsx` |

---

## 8. Limites chiffrees et strategies au-dela

Chaque limite a **une** valeur, dans `lib/cartographie/limits.ts`, et sa raison
chiffree. Le tableau ci-dessous est verifie mecaniquement : `tests/unit/cartographie-limits.test.ts`
echoue si une valeur du code ne correspond pas a la ligne correspondante ici, et si une
strategie annoncee disparait du document.

Mesures du 2026-11-26 (Node 26, cette station, liens = 3 par personne) :

| Personnes | 25 | 50 | 100 | 200 | 500 | 800 |
| --- | --- | --- | --- | --- | --- | --- |
| Mise en page 2D | 4 ms | 13 ms | 26 ms | 60 ms | 315 ms | 677 ms |
| Mise en page 3D | 8 ms | 4 ms | 17 ms | 59 ms | 363 ms | 714 ms |
| Analyse du fichier | 4 ms | <1 ms | 1 ms | 1 ms | 2 ms | 1 ms |

**Lecture.** L'analyse n'est jamais le probleme : c'est la simulation de forces, en
`n^2/2` paires par iteration. Les plafonds se deduisent donc du temps par recalcul, pas
d'une impression. Une limite basse existe aussi : en dessous, le reglage n'a plus d'effet
perceptible, et un curseur qui ne fait rien est un controle mort.

| Identifiant | Valeur | Unite | Pourquoi cette valeur | Strategie au-dela |
| --- | --- | --- | --- | --- |
| `people.hard` | 1200 | personnes | mesure du 2026-12-01 : 413 ms par recalcul a 1 200, 1 244 ms a 2 000, donc un recalcul depasse la seconde au-dela | Strategie 3 : refus argumente, avec le chiffre et le remede |
| `groups.matrix` | 40 | groupes | **mesure du 2026-12-01** (`tests/unit/carto-modes-cost.test.ts`) : le cout de la matrice ne depend pas du nombre de personnes mais du carre des groupes declares (8 groupes = 64 cellules, 24 = 576, 40 = 1 600, 300 = 90 000). Au-dela, la vue agrege les groupes les plus petits sous « autres » | Strategie 6 : la matrice reste lisible, elle ne devient pas un mur de cellules |
| `people.trend` | 500 | personnes | au-dela de 500, aucun nom ne se retrouve et aucune structure ne se percoit : le detail serait faux, pas seulement lent | Strategie 6 (mode Tendances) : le detail devient indisponible, le mode de structure devient le defaut |
| `people.soft` | 200 | personnes | mesure : 60 ms par recalcul, derniere valeur ou un reglage reste instantane a l'oeil | Strategie 1 : plafond d'affichage annonce |
| `people.aggregate` | 60 | personnes | au-dela de 60 noeuds, les etiquettes se chevauchent sur une toile de 900 x 560 | Strategie 2 : regroupement propose, accordeon pour le detail |
| `relations.hard` | 2000 | liens | quatre liens par personne au plafond dur | Strategie 3 : refus argumente |
| `relations.soft` | 600 | liens | trois liens par personne a la limite douce | Strategie 4 : compression des liens paralleles |
| `display.min` | 10 | noeuds | en dessous, le plafond cache le document au lieu de l'allegers | borne basse du curseur |
| `display.default` | 200 | noeuds | 60 ms par recalcul, carte lisible sur un portable | valeur initiale du plafond |
| `display.max` | 500 | noeuds | le plafond dur, pour la meme raison que `people.hard` | borne haute du curseur |
| `layout.iterations` | 320 | iterations | au-dela, la simulation ne deplace plus rien de visible | borne haute du budget |
| `layout.iterations.min` | 80 | iterations | en dessous, la disposition reste un cercle | borne basse du budget |
| `layout.budget` | 20 | millions de paires | 500 personnes x 160 iterations = 20 M de paires, environ 160 ms | Strategie 5 : budget constant |
| `zoom.min` | 0.15 | facteur | a 15 %, un noeud de 22 px mesure 3 px : on ne lit plus rien | borne basse du zoom |
| `zoom.max` | 6 | facteur | au-dela, le trait est plus epais que la distance entre deux noeuds | borne haute du zoom |
| `nodeSize.min` | 6 | px | 6 px de diametre reste une cible de 3,5 px de rayon, atteignable au doigt | borne basse du curseur |
| `nodeSize.max` | 28 | px | au-dela, deux noeuds voisins se touchent et les noms se chevauchent | borne haute du curseur |
| `edgeThickness.min` | 1 | px | sous 1 px, un trait n'est plus dessine de facon fiable apres projection | borne basse du curseur |
| `edgeThickness.max` | 8 | px | au-dela, un lien ressemble a un faisceau et masque ce qu'il croise | borne haute du curseur |
| `spacing.min` | 80 | px | en dessous, les noeuds se superposent : l'espacement n'a plus d'effet | borne basse du curseur |
| `spacing.max` | 320 | px | au-dela, la carte se disperse et le cadrage automatique annule le reglage | borne haute du curseur |
| `legend.max` | 120 | entrees | 20 px par entree : 120 entrees remplissent une toile de 560 px | borne haute de la legende |
| `import.bytes` | 8388608 | octets | un document au plafond dur pese environ 100 Ko | Strategie 3 : refus avant analyse |
| `import.rows` | 2000 | lignes CSV | une ligne CSV est un lien : la limite est celle des liens | Strategie 3 : refus avant analyse |
| `name.max` | 200 | caracteres | au-dela, une etiquette plus longue que la toile ne peut pas etre dessinee sans troncature trompeuse | troncature au rendu |
| `notes.max` | 4000 | caracteres | les notes ne sont pas dessinees : la limite protege le fichier exporte | borne de saisie |
| `query.max` | 120 | caracteres | une recherche plus longue que n'importe quel nom ne peut rien trouver | borne de saisie |
| `tree.depth` | 12 | niveaux | 12 niveaux depassent la hauteur d'un ecran, et la limite coupe une boucle | Strategie 2 : le tableau porte la liste complete |
| `export.width` | 2000 | px | au-dela, le PNG depasse plusieurs megaoctets sans gagner a l'impression | dimension fixe |
| `export.height` | 1250 | px | format 16:10, celui des captures et des diapositives du studio | dimension fixe |

### Strategie 1. Plafond d'affichage annonce

**Ce qu'elle fait.** Elle dessine au plus `display.max` personnes, les plus liees
d'abord (ordre deterministe : degre, puis nom, puis identifiant) et annonce dans la barre
de statut que des personnes ne sont pas dessinees.

**Quand.** En permanence ; c'est la premiere barriere avant toute autre.

**Ce qu'elle coute.** Un tri `O(n log n)` : 4,8 ms mesures a 500 personnes.

**Ce qu'elle ne fait pas.** Elle ne cache pas la coupe. Nuance verifiee le
2026-11-30 : Velvet Galaxy **annonce** son plafond (curseur « Maximum Nodes »,
10 a 200, sous-titre « Limit the number of connections displayed ») ; ses defauts
sont ailleurs, et ils sont ecrits dans `docs/technical/affichage-et-limites.md` :
la limite s'applique aussi aux liens, aucun ordre ne precede le `.limit()`, et le
total n'est pas connu, donc l'interface ne peut pas dire « 50 sur 800 ».

### Strategie 2. Regroupement par groupe, puis accordeon

**Ce qu'elle fait.** Un noeud par groupe, portant le nombre de personnes et de liens
internes. Cliquer un noeud de groupe **deplie** ce groupe (les personnes du groupe sont
affichees seules, sans regroupement), et un bouton ramene a la vue regroupee.

**Quand.** Propose au-dela de `people.aggregate`, jamais impose : regrouper change ce
qu'on voit, donc la decision revient au lecteur.

**Ce qu'elle coute.** Un parcours des personnes et des liens, lineaire.

**Ce qu'elle ne fait pas.** Elle n'agrege pas par proximite (pas de k-means, pas de
detection de communaute) : le regroupement suit les groupes **declares**, parce qu'un
groupe invente par un algorithme serait une interpretation presentee comme un fait.

### Strategie 3. Refus argumente des documents hors plafond

**Ce qu'elle fait.** Un fichier de plus de 8 Mo, de plus de 500 personnes ou de plus de
2000 liens est refuse **avant l'analyse**, avec un message qui nomme le remede :
decouper, ou regrouper par groupe.

**Quand.** A l'import et a l'ajout dans l'editeur (le bouton se desactive et dit pourquoi).

**Ce qu'elle coute.** Rien : c'est une comparaison.

**Ce qu'elle ne fait pas.** Elle ne tronque pas en silence. Un document partiel dessine
sans avertissement serait un mensonge sur ce que contient le fichier.

### Strategie 4. Compression des liens paralleles

**Ce qu'elle fait.** Plusieurs liens entre les memes deux personnes sont dessines une
seule fois, avec leur nombre (`x3`) ; la direction devient double quand les deux sens
existent. Le tableau continue de lister chaque lien.

**Quand.** Toujours, au-dela de `relations.soft` comme en dessous : trois traits
superposes sont deja illisibles sur huit personnes.

**Ce qu'elle coute.** Une passe `O(m)`.

**Ce qu'elle ne fait pas.** Elle ne fusionne pas les types de lien differents dans la
legende : leurs couleurs restent celles de la legende, seul le trait est partage.

### Strategie 6. Mode d'objectif, pas mode degrade

**Ce qu'elle fait.** Au-dela de `people.trend` (500 personnes), l'import ouvre le
document en **mode Tendances** : repartition par groupe, composition des liens, part
des liens croises, personne la plus liee, isolement. Les vues de detail (graphe,
galaxie) deviennent **indisponibles** avec leur raison, parce qu'elles seraient
fausses et non pas seulement lentes.

**Quand.** Toujours : `people.trend` decide de la disponibilite du detail, jamais
de l'acces au document. Un document de 600 personnes s'ouvre, il s'ouvre autrement.

**Ce qu'elle coute.** Rien de mesurable : le mode Tendances dessine un noeud par
groupe declare, donc son cout ne depend plus du nombre de personnes.

**Ce qu'elle ne fait pas.** Elle n'invente pas de flux ni d'evolution : ces modes
demandent une donnee (direction, etat anterieur) que les documents ne portent pas
toujours, et ils sont suivis dans le plan, avec leur critere d'entree.

### Strategie 5. Budget d'iterations constant, et calcul differe

**Ce qu'elle fait.** Le nombre d'iterations de la simulation est calcule a partir d'un
budget de paires (`layout.budget`) : 320 iterations sur un petit document, 160 a 500
personnes, jamais moins de 80. L'espacement est applique en valeur differee (`useDeferredValue`) :
le curseur suit le doigt, la disposition se recalcule quand le geste se calme.

**Quand.** En permanence, et a chaque geste sur les reglages.

**Ce qu'elle coute.** Une disposition un peu moins detachee sur les gros documents, ce
qui est visible dans la mesure : 500 personnes a 160 iterations restent lisibles.

**Ce qu'elle ne fait pas.** Elle ne remplace pas une grille spatiale : au-dela de 500
personnes, la simulation resterait `O(n^2)`. Voir la section 9.

## 9. Ce que ce document ne resout pas

- **La disposition automatique parfaite** : une simulation de forces donne une image
  lisible, pas une image juste. Le placement manuel existe pour cette raison.
- **Les documents tres grands** : au-dela de 500 personnes, la toile demanderait une
  grille spatiale (Barnes-Hut) et une indexation des liens ; le plafond dur est donc un
  refus, pas une performance. C'est un choix : une carte de 5000 personnes ne se lit pas,
  elle se filtre.
- **L'edition des liens par glisser** entre deux noeuds : l'ajout passe par le formulaire.
- **L'accessibilite complete de la toile** : la vue tableau et la liste de selection
  donnent les memes donnees et les memes actions sans canvas, mais une description
  textuelle automatique de la disposition n'existe pas, et deplacer un noeud demande un
  pointeur.
- **La collision d'etiquettes** : un nom qui chevaucherait une etiquette deja posee
  n'est pas dessine (la personne selectionnee garde toujours le sien). Le remede est donc
  l'effacement, pas un deplacement : une etiquette decalee peut pointer vers le mauvais
  noeud.

# Visualisation 3D : cartographie et laboratoire

Date : 2026-11-30.

## Ce qui est livre

| Surface | Composant | Ce qu'elle fait |
|---|---|---|
| `/cartographie`, vue Galaxie 3D | `components/cartographie/graph-3d.tsx` | Scene WebGL, orbite libre, zoom, pan, selection, etiquettes, fond etoile |
| `/souche`, onglet Laboratoire | `components/souche/evolution-lab.tsx` | Parametres, run, blobs 3D, graphes de variables |
| Scene 3D des individus | `components/souche/evolution-stage.tsx` | `InstancedMesh` de blobs, taille et couleur selon le phenotype |
| Fond commun | `components/viz3d/starfield.tsx` | Etoiles deterministes, partagees par les deux scenes |

Le choix de la pile est dans `docs/technical/adr-3d-r3f.md`.

## Cartographie relationnelle

La vue Galaxie 3D remplace le canvas 2D pour le mode galaxie. Les positions
restent celles de `lib/cartographie/layout.ts` : le moteur de disposition, la
projection et les tests ne changent pas.

- `OrbitControls` : glisser pour tourner, molette pour zoomer, clic droit pour
  deplacer.
- Les noeuds gardent leur forme, leur couleur et leur etiquette.
- Les liens gardent leur couleur, leur epaisseur et leur style pointille.
- Le clic sur un noeud met a jour le panneau de details.
- Le clic dans le vide deselectionne.
- Le fond etoile est deterministe : deux rendus du meme document donnent le
  meme ciel.

Le graphe 2D, l'arbre et le tableau restent disponibles. En vue **galaxie**,
l'export PNG/JPEG lit le canvas WebGL de la scene (`preserveDrawingBuffer`,
`capture()` exposee par `Graph3D`) : l'image correspond a ce qui est affiche,
rotations et profondeur comprises. Dans les autres vues, l'export passe toujours
par le rendu hors ecran 2D, qui produit la projection de la meme disposition.

## Laboratoire d'evolution

Le laboratoire ne cree pas un second moteur : il utilise `lib/souche/engine`,
le moteur diploide deja teste (loci, alleles, phenotype additif, selection,
migration, derive, homogamie, Fst, heterozygosite).

### Traits et environnements de depart

| Reglage | Valeur de depart | Pourquoi |
|---|---|---|
| `loci` | 8 | Assez de loci pour lire une variance, assez peu pour garder les graphiques lisibles |
| `effectSize` | 0,25 | Un phenotype qui bouge sans saturer |
| `mutationRate` | 0,001 | La derive reste visible sans noyer la selection |
| `selectionWidth` | 1,5 | Une cloche de fitness qui selectionne sans etrangler |
| `optimum` | 6 | Un optimum eloigne du phenotype moyen, donc une direction claire |
| `assortativeMating` | 0 | Panmixie au depart, l'homogamie s'ajoute pour la disruption |
| `demes` | 1 | Selection simple ; 8 pour un cline, 2 pour la disruption |
| `migrationRate` | 0 | Isole le mecanisme ; 0,02 pour un cline |

### Presets

Les presets viennent de `PRESETS` : derive seule, selection directionnelle,
cline et migration, selection disruptive et homogamie. Chacun isole un
mecanisme.

### Graphes

`chartsForRun` fournit : phenotype moyen, variance, heterozygosite attendue et
observee, frequences alleliques, distribution des phenotypes, nuage de points.
Une rangee de boutons permet de choisir les variables affichees. Le choix est
local a la session ; il n'est pas encore sauvegarde.

### Grande population : changer d'affichage, pas refuser

La limite ne doit pas empecher de simuler. Trois modes, choisis dans la barre
au-dessus de la scene, et **toujours annonces** :

| Mode | Ce qu'il dessine | Ce qu'il permet | Disponibilite |
| --- | --- | --- | --- |
| Tous | un blob par individu | lire la forme de la population | **retire au-dela de 2 000 personnes** : un blob par personne y mentirait sur ce qu'il dessine |
| Echantillon | 500 blobs tires par pas deterministe, donc reproductibles | garder une image stable quand tout ne tient pas | toute taille |
| Par sous-population | un blob par sous-population, taille selon l'effectif, teinte selon le phenotype moyen | voir un cline ou une divergence sans dessiner 7 200 spheres | toute taille |
| Densite | un point par individu, taille fixe, teinte unique, aucune identite | voir ou est la masse | toute taille (borne a 8 000 points, puis declare) |

La regle tenue : une limite **retire** le mode incompatible au lieu de l'approxime, et
les modes qui travaillent a cette echelle restent. Le selecteur montre l'option
desactivee avec sa raison, et un basculement impose est annonce.

Un selecteur de sous-population restreint la scene a une seule (le zoom sur une
zone), et un bouton « Avancer de 10 » parcourt un long document sans attendre le
pas a pas. La decision vit dans `lib/souche/stage-display.ts`, pure et testee
(`tests/unit/souche-stage-display.test.ts`).

### Rendu des individus

Les blobs sont des spheres instanciees. Leur position est decorative :
- le `deme` place le groupe sur un cercle ;
- un hash deterministe de l'identifiant repartit les individus autour du groupe ;
- la taille et la couleur suivent le phenotype.

Cette disposition ne simule pas une ecologie spatiale. Elle rend la population
lisible et permet de voir un phenotype changer de couleur et de taille.

### Mecanismes exposes (passe du 2026-11-30)

Le bloc replie « Mecanismes avances » porte les reglages que le moteur acceptait
deja sans qu'on puisse les atteindre : dominance de l'heterozygote, derive et
oscillation de l'optimum (amplitude, periode), espace en grille (colonnes,
portee, colonne-barriere), carte de liaison (taux de recombinaison) et epistasis
entre deux locus. Chaque champ porte son infobulle.

Deux pieges ont ete traites explicitement :

- `advancedFrom` **lit le preset courant**. Quatre presets declarent un de ces
  mecanismes (mouvant : derive ; espace : grille ; speciation : epistasis ;
  liaison : chromosomes) ; sans cette lecture, un clic sur « Appliquer » les
  aurait effaces en silence et le preset n'aurait plus montre ce qu'il demontre.
- Une grille exige au moins deux sous-populations. Cocher « Espace en grille »
  porte donc `demes` a 2 : sinon le moteur ignore `space` et le reglage serait un
  leurre (le formulaire l'aurait affiche sans effet).

Le nuage de points croise deux variables de l'historique choisies par deux
listes, et la scene 3D s'exporte en PNG (bouton « Image PNG », capture du canvas,
message « Image enregistree »).

## Limites connues

- La simulation tourne sur le fil principal. **Mesures du 2026-11-30** (cette
  station) : 0,65 ms par generation a 300 individus (selection), 4,19 ms en
  regime de cline, et 14,23 ms au pire cas que le formulaire autorise
  (12 sous-populations de 600 individus, 7 200 personnes). Sous le budget de
  16 ms, un Web Worker n'apporterait rien aujourd'hui ; le seuil est ecrit :
  au-dela de 16 ms par pas, ou si le formulaire laisse depasser ce pire cas, il
  faudra un worker.
- Le stage 3D ne dessine pas plus de 2 000 blobs, mais **la limite ne refuse
  rien** : elle change l'affichage (voir ci-dessous).
- **Budget de calcul** : `individus x sous-populations <= 4 000`
  (`lib/souche/budget.ts`). Au-delà, le laboratoire ne refuse pas : il force
  l'affichage agrégé (la liste de mode se verrouille et dit pourquoi) et ralentit
  la cadence de 120 à 400 ms, en écrivant la raison et la sortie. Le pire cas du
  formulaire (12 x 600 = 7 200) est donc **explorable** au lieu d'être interdit.
  Le seuil est mesuré par `tests/unit/souche-step-time.test.ts` : 14,59 ms en
  isolation, échec au-delà de 32 ms (deux fois le budget de 16 ms, marge de bruit
  documentée).
- Le laboratoire n'edite pas un optimum par sous-population (seul l'optimum de la
  premiere est saisissable) ni un tableau de dominance par locus.

## Verification

| Controle | Resultat |
|---|---|
| `node_modules/.bin/tsc --noEmit` | vert |
| `pnpm build` | vert |
| Playwright, `/cartographie` Galaxie 3D | canvas WebGL visible, etiquette « Claire » presente, orbite change le rendu, export PNG telecharge |
| Playwright, `/souche` Laboratoire | canvas visible, 10 champs de base, 13 quand le bloc avance est replie (les champs existent dans le DOM mais sont caches), 14 avec la liaison, 17 avec l'epistasis, 20 avec la grille, export PNG de la scene, generation qui avance |
| Mobile 320 px | `scrollWidth = 320` sur les deux surfaces |
| Chunk 3D | 7,96 Mo brut, 2,69 Mo gzip, charge a la demande (imports cibles de drei : 8,0 Mo et 2,82 Mo gzip avant) |

## Prochaines etapes

1. Web Worker : seulement quand une mesure depasse 16 ms par pas (voir Limites).
2. Reduire le poids du chunk : remplacer `Html` par des sprites quand le nombre
   d'etiquettes grandit, et passer les liens denses en `InstancedMesh`.
3. Editer les optimums par sous-population (aujourd'hui un seul champ) et la
   dominance par locus.

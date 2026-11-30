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

Le graphe 2D, l'arbre et le tableau restent disponibles. L'export PNG/JPEG
continue de passer par le rendu 2D : il produit la projection de la meme
disposition, pas une capture de la scene WebGL.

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

### Rendu des individus

Les blobs sont des spheres instanciees. Leur position est decorative :
- le `deme` place le groupe sur un cercle ;
- un hash deterministe de l'identifiant repartit les individus autour du groupe ;
- la taille et la couleur suivent le phenotype.

Cette disposition ne simule pas une ecologie spatiale. Elle rend la population
lisible et permet de voir un phenotype changer de couleur et de taille.

## Limites connues

- Le laboratoire n'expose pas encore `dominance`, `linkage`, `epistasis`,
  `space`, `optimumDrift`, `optimumAmplitude` ni `optimumPeriod`.
- La simulation tourne sur le fil principal. Pour plusieurs milliers
  d'individus, il faudra un Web Worker.
- L'export de la scene 3D n'est pas branche ; l'export existant reste 2D.
- Le nuage de points est celui du moteur ; le choix des deux axes n'est pas
  encore configurable.

## Verification

| Controle | Resultat |
|---|---|
| `node_modules/.bin/tsc --noEmit` | vert |
| `pnpm build` | vert |
| Playwright, `/cartographie` Galaxie 3D | canvas WebGL visible, etiquette « Claire » presente, orbite change le rendu |
| Playwright, `/souche` Laboratoire | canvas visible, 10 champs, generation avance de 18 a 24 |
| Mobile 320 px | `scrollWidth = 320` sur les deux surfaces |
| Chunk 3D | 8,0 Mo brut, 2,82 Mo gzip, charge a la demande |

## Prochaines etapes

1. Exposer dominance, linkage et epistasis dans le formulaire.
2. Choisir les deux axes du nuage de points.
3. Deplacer la simulation dans un Web Worker.
4. Brancher l'export de la scene WebGL.
5. Reduire le chunk par des imports cibles de drei.

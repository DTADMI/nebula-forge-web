# ADR : rendu 3D avec React Three Fiber

Date : 2026-11-30.
Statut : accepté.

## Contexte

La cartographie relationnelle dessinait une projection 3D maison sur un canvas
2D. La projection etait correcte (rotation X/Y, perspective, tri par profondeur),
mais la navigation restait peu decouvrable et la profondeur se lisait mal. Le
laboratoire d'evolution n'avait aucune vue 3D.

Le poids de la page n'est plus un veto : il doit etre mesure et charge a la
demande, pas refuse par principe.

## Decision

Adopter `@react-three/fiber` 9.8.2, `@react-three/drei` 10.7.9 et `three` 0.187.0.

Les versions sont compatibles avec React 19.3.0 :

| Paquet | Version | Contrainte |
|---|---|---|
| `@react-three/fiber` | 9.8.2 | React `>=19 <19.4` |
| `@react-three/drei` | 10.7.9 | React `^19`, fiber `^9` |
| `three` | 0.187.0 | `>=0.159` |

Les composants 3D sont charges avec `next/dynamic` et `ssr: false` :
`graph-3d.tsx` pour la cartographie, `evolution-stage.tsx` pour le laboratoire.

## Alternatives examinees

| Option | Pour | Contre | Verdict |
|---|---|---|---|
| three.js nu | controle total, pas de reconciler | nettoyage, boucle et evenements a ecrire et tester | ecarte |
| R3F + drei | cycle de vie, `OrbitControls`, `Html`, `Line`, `Instances` | poids, dependance | **retenu** |
| Babylon.js | moteur complet | plus lourd, oriente jeu | ecarte |
| WebGPU | performance | support et complexite | plus tard |
| Canvas 2D ameliore | pas de dependance | ne repond pas a la vraie navigation 3D | repli |

## Consequences

- Le chunk 3D mesure **7,96 Mo brut, 2,69 Mo gzip** au build du 2026-11-30
  (8,0 Mo et 2,82 Mo gzip avant le passage aux imports cibles de drei :
  `@react-three/drei/core/OrbitControls`, `@react-three/drei/core/Line`,
  `@react-three/drei/web/Html`). Il est charge a la demande, pas au first load.
- La cartographie conserve le canvas 2D pour la vue graphe et l'export ; la
  galaxie utilise la scene WebGL.
- Les tests Playwright lancent Chromium avec SwiftShader pour WebGL.
- Le laboratoire et la cartographie partagent `components/viz3d/starfield.tsx`.

## Optimisations possibles

- Importer `OrbitControls`, `Html` et `Line` par sous-chemin pour reduire le
  barrel de drei. **Fait** le 2026-11-30 : 2,69 Mo gzip contre 2,82 Mo.
- Remplacer `Html` par des sprites si le nombre de labels devient grand.
- Passer certains rendus a `InstancedMesh` pour les graphes denses.

# Démonstration de Souche (`/souche`)

## Ce que la page montre

Cinq mécanismes d'évolution, un à la fois : **Le Semis** (une colonie animée de graines ailées),
**sélection et dérive** (avec sept scénarios
sélectionnables : dérive, sélection directionnelle, cline, disruptive, optimum mobile,
barrière et isolement, liaison génétique, spéciation), **nourriture et capacité de charge**,
**écologie** (proies et prédateurs, portrait de phase) et **contagion**. Chaque panneau a ses
commandes (lecture, pas à pas, réinitialisation) et son état annoncé, et chaque graphique
porte ses axes, sa légende et sa note.

Deux réglages qui ne sont pas cosmétiques : l'écologie démarre après 600 pas (30 unités de
temps) et avance de 20 pas par clic — sinon la première image ne montre qu'une ligne droite
et le cycle, qui est le fait à observer, resterait invisible.

## Le Semis : le run qui se regarde

Le Semis est la seule surface animée de la page. Des graines ailées (des **semis**) naissent par
bourgeonnement, voient les graines de lumière dans un rayon qui dépend de leurs yeux, se déplacent
vers elles, mangent, se reproduisent et meurent. Quatre traits sont hérités avec une mutation
gaussienne : l'envergure, l'aile (vitesse), les yeux (perception) et la teinte. La teinte est
**neutre** : elle ne change pas la survie, donc sa dérive se voit sans être sélectionnée.

Le rendu est un canvas 2D. La 3D a été écartée : elle ajouterait WebGL et une dépendance pour un
gain que ce sujet ne demande pas, alors qu'un canvas 2D tient soixante images par seconde sur un
téléphone. La profondeur est simulée par l'échelle, l'ombre et le flou. Les contrôles sont visibles en
permanence (lecture, pas à pas, réinitialisation, milieu, graines, mutation), l'état est aussi écrit
sous l'image pour les lecteurs d'écran, et la boucle s'arrête quand le système demande de réduire les
mouvements.

**Le même visualiseur vit aussi dans le produit** : `souche/src/visual/colony.ts` et `souche/src/app/views/ColonyView.tsx` portent la vue « Le Semis » du dépôt `souche`, avec ses tests (`tests/colony.test.ts`) et ses vérifications navigateur (`e2e/colony.spec.ts`). Les deux copies suivent le même modèle visuel ; le noyau scientifique reste `lib/souche/engine`, couvert par la garde de dérive.

**Ce que ce modèle n'est pas** : une génétique des populations. Les traits sont quantitatifs, comme
dans le module de nourriture, et `lib/souche/colony.ts` le déclare. C'est un modèle visuel qui suit les
mêmes règles d'énergie, pas un second moteur scientifique. Il n'est pas copié du dépôt `souche`, donc
la garde de dérive ne le couvre pas : ses tests vivent dans `tests/unit/colony.test.ts`.

## Ce que la page n'est pas

Le produit complet vit dans son dépôt (`souche`) : quatre modules, éditeur de
configuration, export CSV, six scénarios, garde de performance et vingt-quatre tests
navigateur. Ici, on montre **la démarche du studio** sans entretenir une seconde interface :
pas d'éditeur, pas d'export, pas de partage. Le lien vers le produit est la sortie.

## La copie, et sa garde

Le moteur est copié dans `lib/souche/` :

- `engine/` : les modules (génétique, nourriture, jeux, contagion) ;
- `geometry.ts` : les échelles et la projection, pures et testées ;
- `localize.ts` : la traduction des libellés par identifiant stable ;
- `labels.ts` : les libellés extraits du dépôt de Souche (FR et EN) ;
- `colony.ts` : le modèle visuel du Semis, écrit ici et non copié ;
- `MANIFEST.json` : l'empreinte de la **source** au moment de la copie.

La garde `scripts/check-souche-drift.mjs` attrape **deux** dérives, pas une :

| Dérive | Ce que la garde voit |
| --- | --- |
| La copie a été modifiée à la main | empreinte de la copie ≠ manifeste |
| La source a avancé sans recopie | empreinte de la source ≠ manifeste |

Elle s'auto-teste sur cinq cas (copie intacte, copie éditée, source avancée, source absente
du poste, fichier en trop) et tourne dans le hook pre-commit. Pour recopier :
`node scripts/check-souche-drift.mjs --update`, puis committer la copie.

**Ce que la garde ne couvre pas**, et ce qui la remplace : `labels.ts` n'est pas une copie
mais une **extraction** des libellés. C'est `tests/unit/souche-labels.test.ts` qui fait foi :
il échoue si un graphique produit par le moteur n'a pas de libellé dans les deux langues.

## Vérifications

```bash
pnpm typecheck
pnpm test                    # dont tests/unit/souche-labels.test.ts et tests/unit/colony.test.ts
pnpm check:souche-drift      # garde de dérive + autotest
pnpm test:e2e e2e/souche.spec.ts
```

Cinq vérifications navigateur, sur les cinq projets Playwright du dépôt : chargement et état
annoncé, les trois mécanismes changent vraiment les graphiques, le pas à pas avance l'état,
aucun débordement à 320 px, version anglaise réellement anglaise.

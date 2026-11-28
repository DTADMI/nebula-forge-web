# Démonstration de Souche (`/souche`)

## Ce que la page montre

Quatre mécanismes d'évolution, un à la fois : **sélection et dérive** (avec sept scénarios
sélectionnables : dérive, sélection directionnelle, cline, disruptive, optimum mobile,
barrière et isolement, liaison génétique, spéciation), **nourriture et capacité de charge**,
**écologie** (proies et prédateurs, portrait de phase) et **contagion**. Chaque panneau a ses
commandes (lecture, pas à pas, réinitialisation) et son état annoncé, et chaque graphique
porte ses axes, sa légende et sa note.

Deux réglages qui ne sont pas cosmétiques : l'écologie démarre après 600 pas (30 unités de
temps) et avance de 20 pas par clic — sinon la première image ne montre qu'une ligne droite
et le cycle, qui est le fait à observer, resterait invisible.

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
pnpm test                    # dont tests/unit/souche-labels.test.ts
pnpm check:souche-drift      # garde de dérive + autotest
pnpm test:e2e e2e/souche.spec.ts
```

Cinq vérifications navigateur, sur les cinq projets Playwright du dépôt : chargement et état
annoncé, les trois mécanismes changent vraiment les graphiques, le pas à pas avance l'état,
aucun débordement à 320 px, version anglaise réellement anglaise.

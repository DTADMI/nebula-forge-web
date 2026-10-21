# Vercel - rétention des déploiements et tarification du stockage (toute l'équipe)

**Propriétaire** : Nebula Forge · **Dernière mise à jour** : 2026-10-11

## Ce qui a été signalé

Vercel a annoncé, le 9 octobre 2026, le déploiement de la facturation du
**stockage des déploiements** pour les équipes Pro existantes (courriel
« Review your team's deployment retention before October 23 »).

Mesures annoncées :

- les réglages de rétention **supérieurs à 30 jours** seront ramenés à **30 jours**
  le **23 octobre 2026**, pour les déploiements Pre-Production, Production,
  Canceled et Errored ; les réglages plus courts ne bougent pas ;
- **aucune facturation du stockage** pour l'équipe à ce stade ;
- pour **conserver** les réglages actuels, il faut utiliser le bouton **d'opt-out**
  dans les réglages de rétention de l'équipe **avant le 23 octobre** ; confirmer ce
  choix **déclenche** la facturation **Deployment Storage** et **Functions
  Storage** le 23 octobre pour **tous les projets** de l'équipe, à **0,10 $/GB-mois**
  chacune avant crédit éventuel ;
- les anciens déploiements peuvent devenir indisponibles pour l'inspection et le
  **rollback** selon la politique de rétention.

La décision est **à l'échelle de l'équipe** : elle vaut pour tous les projets
Vercel de Nebula Forge, pas seulement pour le site web.

## Périmètre : les projets NF déployés sur Vercel

Huit projets portent un `vercel.json` et sont déployés sur le même compte
d'équipe :

| Projet | Type | Dépendances notables |
| --- | --- | --- |
| `nebula-forge-web` | Next.js statique | contenu en Markdown |
| `quest-hunt-web` | Next.js + Supabase | crons, migrations, RLS |
| `ascent-legacy` | Next.js + Supabase | crons, données généalogiques |
| `velvet-galaxy` | Next.js + Supabase + Stripe | marketplace, médias |
| `libra-keeper` | Next.js | crons (courriels, jetons) |
| `story-forge` | Next.js + Prisma | base de données |
| `gamehub` | Next.js + WebGPU | assets de jeux |
| `collectometal` | Next.js | build `build:vercel` |

**Tous** ont `git.deploymentEnabled: false` : les déploiements ne sont pas
déclenchés automatiquement par un push git ; ils sont pilotés manuellement ou par
CI.

## Décision

**Accepter la réduction à 30 jours pour toute l'équipe. Aucune action requise
(ne pas faire d'opt-out).**

Justification :

- **La source de vérité est git, pour tous les projets.** Le rollback utile se
  fait par `git revert`/redéploiement, pas en restaurant un ancien déploiement
  Vercel. Une fenêtre de rétention longue ne protège donc rien d'utile.
- **Les applications à base de données** (`quest-hunt-web`, `ascent-legacy`,
  `velvet-galaxy`, `story-forge`, `libra-keeper`) ont, elles, un rollback
  **code + migrations** : restaurer un ancien bundle Vercel sans restaurer la
  base est dangereux. La rétention Vercel n'est donc pas le bon levier de
  retour arrière, quel que soit son réglage.
- **30 jours suffisent largement** pour inspecter un déploiement récent, ses
  logs de build et un rollback d'urgence immédiat.
- **L'opt-out coûte de l'argent** (Deployment Storage + Functions Storage à
  0,10 $/GB-mois chacune, pour **tous** les projets de l'équipe) **sans bénéfice
  identifié**.
- Les **crons** (QH, libra, AL) s'exécutent sur le déploiement de production
  courant : la purge des anciens déploiements ne les affecte pas.

## Ce qui reste à faire (manuel / tableau de bord)

- **Rien avant le 23 octobre 2026.** Ne pas confirmer l'opt-out.
- Après le 23 octobre : vérifier que la rétention est bien passée à 30 jours dans
  les réglages de l'équipe, et que les anciens déploiements attendus ont été
  purgés.
- Surveiller les pages **Deployments Storage Usage** et **Functions Storage
  Usage** ; un second avis de Vercel est attendu avant le début de la facturation.

## Constat annexe : `ignoreCommand` de `nebula-forge-web` (à revoir avant réactivation)

Sept projets utilisent le script partagé `scripts/vercel-ignore-build.mjs`, qui est
**correct** : il sort avec le code **0** pour ignorer le build (changement purement
documentaire en preview) et **1** pour le poursuivre, ce qui correspond à la
documentation Vercel.

En revanche, `nebula-forge-web` porte une commande **inline** dans `vercel.json` :

```json
"ignoreCommand": "git diff --quiet HEAD HEAD^ -- . ':(exclude).github' ':(exclude).githooks' ':(exclude)docs' ':(exclude)*.md' && exit 1 || exit 0"
```

Deux défauts, **inertes aujourd'hui** puisque `git.deploymentEnabled` vaut `false`,
mais à corriger **avant** une réactivation des déploiements git :

1. **Logique d'échec inversée.** Vercel poursuit le build sur code **1** et l'ignore
   sur code **0**. Or la commande sort avec **1 quand il n'y a aucun changement
   pertinent** (build lancé) et **0 quand il y a un changement** (build ignoré) :
   c'est l'inverse. Forme correcte : `... && exit 0 || exit 1`.
2. **Exclusion `*.md` trop large.** Le pathspec exclut **tous** les `.md`, y
   compris `content/blog/*.md`, qui **sont** le contenu du site. Une modification
   d'article serait classée « changement non pertinent ». Si l'intention est de
   sauter les builds purement documentaires, exclure `docs/**` et la documentation,
   mais **garder** `content/**`.

Recommandation : aligner `nebula-forge-web` sur le script partagé
`scripts/vercel-ignore-build.mjs` (copier, comme le veut la règle NF de
duplication plutôt que de dépendance partagée), ce qui supprime les deux défauts
d'un coup.

### Résolu le 2026-10-20

Le constat a été appliqué : `nebula-forge-web/vercel.json` utilise désormais
`node scripts/vercel-ignore-build.mjs`, copié depuis `quest-hunt-web`. Les trois
cas ont été vérifiés par les codes de sortie : production poursuit le build (1),
preview sur un commit purement documentaire l'ignore (0), preview sur un
changement de contenu le poursuit (1). Voir
`docs/technical/vercel-weekly-usage-2026-10-20.md`.

## Références

- Vercel, *Static Configuration with vercel.json*, section `ignoreCommand`
  (« exits with code 1, the build will continue. When the command exits with 0,
  the build is ignored »).
- Vercel, *Git Configuration*, `git.deploymentEnabled`.
- `.agents/skills/vercel-supabase-ops/SKILL.md` - procédure d'exploitation Vercel.
- `scripts/vercel-ignore-build.mjs` (implémentation partagée, correcte).

# Vercel - rétention des déploiements et tarification du stockage

**Propriétaire** : Nebula Forge Web · **Dernière mise à jour** : 2026-10-11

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

## Décision

**Accepter la réduction à 30 jours. Aucune action requise (ne pas faire d'opt-out).**

Justification :

- **Nebula Forge Web est un site statique** (Next.js pré-rendu). Son contenu vit
  dans `content/blog/*.md` et `lib/*` ; la **source de vérité est git**, et le
  **rollback se fait par git**, pas par un redéploiement Vercel d'une ancienne
  version. Une fenêtre de rétention longue ne protège donc rien d'utile.
- **Aucune inspection passée n'est nécessaire** : le diagnostic se fait sur le
  commit, la CI et les tests locaux.
- **L'opt-out coûte de l'argent** (Deployment Storage + Functions Storage à
  0,10 $/GB-mois chacune, pour tous les projets de l'équipe) **sans bénéfice
  identifié** pour un site statique.
- Les mêmes projets NF sont tous pilotés par git ; aucun ne dépend d'un rollback
  par déploiement Vercel.

## Ce qui reste à faire (manuel / tableau de bord)

- **Rien avant le 23 octobre 2026.** Ne pas confirmer l'opt-out.
- Après le 23 octobre : vérifier que la rétention est bien passée à 30 jours dans
  les réglages de l'équipe, et que les anciens déploiements attendus ont bien été
  purgés.
- Surveiller les pages **Deployments Storage Usage** et **Functions Storage
  Usage** ; un second avis de Vercel est attendu avant le début de la facturation.

## Constat annexe (à revoir avant de réactiver les déploiements git)

Le fichier `vercel.json` porte aujourd'hui :

```json
"git": { "deploymentEnabled": false },
"ignoreCommand": "git diff --quiet HEAD HEAD^ -- . ':(exclude).github' ':(exclude).githooks' ':(exclude)docs' ':(exclude)*.md' && exit 1 || exit 0"
```

Deux points à revoir **si** les déploiements git sont un jour réactivés (ils sont
désactivés aujourd'hui, donc le `ignoreCommand` est inerte) :

1. **Logique d'échec inversée.** La documentation Vercel est explicite :
   l'`ignoreCommand` ignore le build quand il sort avec le **code 0**, et le
   poursuit avec le **code 1**. Or la commande actuelle sort avec **1 quand il n'y
   a aucun changement pertinent** (build lancé) et **0 quand il y a un changement**
   (build ignoré) : c'est l'inverse de l'intention. La forme correcte serait
   `... && exit 0 || exit 1`.
2. **Exclusion `*.md` trop large.** Le pathspec exclut **tous** les `.md`, y
   compris `content/blog/*.md`, qui **sont** le contenu du site. Une modification
   d'article serait donc classée « changement non pertinent ». Si l'intention est
   de sauter les builds purement documentaires, il faut exclure `docs/**` et la
   documentation, mais **garder** `content/**`.

Ces deux points ne changent rien tant que `git.deploymentEnabled` reste à `false` ;
ils sont signalés ici pour ne pas être oubliés lors d'une réactivation.

## Références

- Vercel, *Static Configuration with vercel.json*, section `ignoreCommand`
  (« exits with code 1, the build will continue. When the command exits with 0,
  the build is ignored »).
- Vercel, *Git Configuration*, `git.deploymentEnabled`.
- `.agents/skills/vercel-supabase-ops/SKILL.md` - procédure d'exploitation Vercel.

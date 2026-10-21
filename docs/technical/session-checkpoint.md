# Point de phase : blog NFW

**Dernière mise à jour** : 2026-10-19 · **Propriétaire** : Nebula Forge Web

Ce fichier garde l'état hors du contexte de l'agent aux frontières de phase
(NF-TURN-001). Il ne remplace pas les files générées, qui sont la source de
vérité.

## Files générées (source de vérité)

| File | Commande | État |
| --- | --- | --- |
| `blog-style-backlog.md` | `node scripts/audit-blog-voice.mjs --write` | **vide** (0 note sur 157) |
| `blog-verification-backlog.md` | `node scripts/check-blog-verification.mjs` | clos |
| `blog-posture-audit.md` | `node scripts/audit-blog-stance.mjs` | 111 notes à relire (sur 156) |

## Phases closes

- **Style (voix humaine)** : 92 notes réécrites FR+EN, file vidée. Cause racine du
  dernier faux positif corrigée dans `scripts/audit-blog-voice.mjs` (densité de
  gras et comptage de mots sur le même périmètre).
- **Registre de vérification** : clos.
- **Blogue QH** : repli bilingue clos.

## Phase ouverte : posture éditoriale

Cible : notes de **mécanisme général** où un contre-exemple réel existe (jamais
d'exemple décoratif). Chaque ajout est **cousu** dans le texte (NF-LANG-003), FR
et EN, sources en fin de texte. Vérifier les faits avant d'écrire.

Lots livrés : 60 (`de-marchandiser-services-imposes-etat` : iltizam ottoman,
Permanent Settlement ; `ecole-machine-*` : Nyerere, alphabétisation cubaine),
61 (`democratie-directe-*` : Porto Alegre/Kerala ; `bibliotheque-*` : Tombouctou,
sac de 1591, exode de 2012-2013).

## Postes en attente

- **Couverture des liens de sources** : 595/1 501 (39,6 %), 906 entrées sans lien.
  Résolveurs automatiques saturés (Crossref, Europe PMC, Open Library, Wikipédia) :
  le reste se fait à la main, par lots de 3 à 15 liens (Crossref par titre, pages
  officielles par `fetch_content`, presse par `degoog`, ouvrages par Open Library).
- **Liens sortants 403** (26 URL anti-robot) et **crosstabs de firmes** :
  revérification manuelle en navigateur.

## Pièges connus

- **`lib/blog-posts.generated.ts`** embarque le corps des notes : le commiter
  avec chaque édition de contenu. La CI le détecte (garde de fraîcheur dans
  `check-blog-content.mjs`), mais commiter le lot sans lui fait échouer la CI.
- Ne pas toucher `docs/technical/encoding-reference.md` (session tierce).
- Le motif d'audit anti-impérialiste est lexical : « coloniale » ne matche pas,
  « colonisation » oui. Vérifier que le marqueur visé apparaît littéralement.
- Les bornes de l'audit de posture sont Unicode depuis le 2026-10-19
  (`(?<![\p{L}\p{N}])…(?![\p{L}\p{N}])`, drapeau `u`). Avant, `\b` (ASCII)
  rendait morts les mots-clés à lettre accentuée en début ou en fin de mot
  (« propriété », « salarié », « souveraineté », « Éthiopie »). Ne pas
  réintroduire `\b` dans ces motifs.
- **Changements de mode fantômes (2026-10-21)** : une session concurrente a passé
  des centaines de fichiers en 100755. `git status --porcelain | awk '{print $2}'`
  renvoie alors **tous** ces chemins, et `nf-commit` les stage : le commit
  n'embarque plus que des `mode change 100644 => 100755`, sans contenu. Détection :
  `git diff --summary | grep -c 'mode change'` avant de commiter. Prévention :
  `git config core.fileMode false` dans le dépôt. **Piège jumeau, même jour** :
  construire la liste de chemins par `awk '$1=="M"'` rate les fichiers dont le
  statut est `MM` (staged **et** modifié), notamment `lib/blog-posts.generated.ts`
  après un `build:blog` rejoué : le commit part alors sans le fichier généré et la
  garde de fraîcheur de la CI échoue. Toujours extraire les chemins par
  `git status --porcelain | cut -c4-`, jamais par un test d'égalité sur le premier
  champ.
- **Garde de push désormais installée aussi dans nfw** : `.githooks/pre-push` et
  `scripts/nf-push-guard.sh`. Autoriser avec `bash ../scripts/nf-authorize-push.sh
  -m "<raison>"` exécuté **depuis nfw** (écrit le jeton de nfw, journalisé dans
  `.git/nf-push-audit.log`). Une autorisation = un push.

# Passes de qualité du blog NFW (2026-10-10)

**Propriétaire** : Nebula Forge Web
**Dernière mise à jour** : 2026-10-10
**Périmètre** : 132 notes françaises et leurs 132 contreparties anglaises (`content/blog/*.md`).

Ce document trace les trois passes demandées : **sourçage et véracité**, **niveau
d'approfondissement**, **adéquation aux règles et standards NFW**. Chaque passe
sépare ce qui est **vérifié mécaniquement** (script, garde, mesure) de ce qui
reste une **tâche éditoriale** (relecture, exemple comparatif, scène vécue).

## Passe 1 - Sourçage et véracité

### Ce qui est vérifié mécaniquement

| Contrôle | Outil | Résultat |
| --- | --- | --- |
| Présence d'un pied `Sources` dans chaque note FR et EN | `pnpm check:blog` (`check-blog-content.mjs`) | 132/132 |
| Nombre de sources suffisant (>= 3) | `audit-blog-standards.mjs` | 0 écart dur |
| Part des entrées de sources qui portent un lien | `audit-blog-source-links.mjs --write` | 39/913 (4,3 %) |
| Vivacité de **chaque** lien sortant (FR + EN) | `audit-blog-outbound-links.mjs` (nouveau) | 71/73 (97,3 %), 0 cassé |

Le nouvel audit `audit-blog-outbound-links.mjs` ouvre une fois chaque URL citée,
distingue `ok` / `blocked` (401, 403, 406, 429 : protection anti-robots) / `broken`
/ `error`, et écrit `docs/technical/blog-outbound-links-audit.md`. Il est
**advisory** : un réseau instable ne doit pas bloquer un commit de contenu. Le
mode `--strict` ne fait échouer que sur un lien réellement `broken`.

### Corrections appliquées

- **Nouvelle note** `si-tu-nes-pas-content-va-ailleurs` : les **22 entrées** de
  sources sont désormais liées, en FR et EN (13 à 22 pour le corpus entier).
- `futurmtl.ca` (mort, HTTP 000) remplacé par `https://futurmontreal.com/` dans
  `elections-municipales-montreal-2025-programmes` (FR et EN).
- Le domaine correct du Réseau canadien contre la haine est `antihate.ca`
  (et non `canadianantihate.ca`).
- `Maclean's` renvoie 403 aux robots : lien remplacé par la copie Wayback
  (200), qui reste atteignable par le lecteur.
- L'article MDPI sur la loi 21 est cité par son **DOI** (`10.3390/rel17020184`),
  identifiant stable qui ne dépend pas de la protection anti-robots.

### Ce qui reste une tâche éditoriale

La vivacité d'un lien ne prouve pas la **véracité de l'affirmation** qu'il
appuie. La règle NF-BLOG-003 / NF-RIGOR-002 demande d'ouvrir la source primaire.
Le registre `docs/technical/blog-verification-backlog.md` reste la référence :
toute affirmation non ouverte y est inscrite avant publication. La passe du
2026-10-10 n'ajoute aucune affirmation en attente ; elle signale deux sources
protégées contre les robots (UNHCR, Maclean's) dont le contenu a été confirmé par
recherche, et recommande une ouverture manuelle lors d'une prochaine relecture.

## Passe 2 - Niveau d'approfondissement

### Ce qui est vérifié mécaniquement

`node scripts/audit-blog-standards.mjs` évalue les six seuils de profondeur :

- au moins un bloc `Approfondir` / `Go deeper` par note ;
- au moins un encadré « Pour aller plus loin » ;
- au moins trois entrées de sources ;
- un lien vers un simulateur pour les notes de politique ;
- plancher narratif : FR >= 400 mots, EN >= 300 mots.

**Résultat : 132 notes évaluées, 0 écart dur.** Les 15 notes de culture / média /
annonce restent légitimement sans lien simulateur (l'audit ne l'exige pas pour
ces catégories). Les blocs de profondeur sont présents partout.

### Carte du polissage narratif

`docs/technical/blog-refonte-tracker.md` (régénéré) classe les notes par signaux
de pathos (scène vécue, voix, limite assumée, métaphore) :

| Statut | Nb | Lot |
| --- | --- | --- |
| complet | 68 | 3 |
| partiel | 42 | 2 |
| à travailler | 12 | 1 |
| exempt (sujet grave) | 10 | - |

Les 12 notes du lot 1 sont la file éditoriale prioritaire :
`chiffrage-programme-financement-montreal`,
`community-land-trust-fiducie-fonciere-communautaire-logement`,
`cout-non-gestion-problemes-sociaux`, `dictature-automobile-routes-transports-lobbys`,
`elections-municipales-montreal-2025-scrutin`, `finance-dette-monnaie-systeme-financier`,
`handicap-validisme-capitalisme`, `justice-reparatrice-prisons-alternatives-couts-prevention`,
`la-breche-paduteam-media-organisation-analyse-critique`,
`mythe-genie-creation-collective-merite-responsabilite`,
`programmes-gauche-comparaison-ce-quon-peut-reprendre`,
`recit-euro-centre-alexandre-vaincus-histoire`.

## Passe 3 - Adéquation aux règles et standards NFW

### Garde bloquante

`pnpm check:blog` exécute sept contrôles : contenu bilingue, pied de sources,
parité des titres H2, H2 non dupliqués, liens internes et glossaire, accents
français, dates de publication, terminologie « états-unien ». **132 notes : pass.**

### Audits advisory

| Audit | Indicateur | Taux |
| --- | --- | --- |
| `audit-blog-stance.mjs` | Débusquage réfutatif | 56,5 % (74/131) |
| | Vocabulaire matérialiste | 77,1 % (101/131) |
| | Vocabulaire anti-impérialiste / décolonial | 55,7 % (73/131) |
| | Exemple hors Occident | 38,9 % (51/131) |
| | Exemple historique large | 45,0 % (59/131) |
| `audit-blog-pathos.mjs` | Signaux pathos complets | 68 « complet », 42 « partiel », 12 « à travailler » |

Ces audits sont des **proxies lexicales** : ils détectent l'absence, pas la
qualité, et ne décernent pas de certificat. La lecture honnête :

- **solide** : la dimension matérialiste est présente dans près de huit notes sur
  dix ;
- **faible** : les exemples hors Occident (38,9 %) et historiques larges (45,0 %)
  restent le point bas, exactement ce que la consigne « aller au-delà des
  exemples du demandeur » vise à corriger ;
- **non-défaut** : une note sur une élection montréalaise n'a pas à citer Haïti.
  La règle est une orientation, pas une case à cocher.

## Backlog priorisé

1. **Lot éditorial 1 (12 notes)** - ajouter le plancher narratif manquant (scène,
   voix, limite assumée, métaphore), FR et EN, sans retirer de contenu.
2. **Lot éditorial 2 (42 notes)** - renforcer un signal de pathos.
3. **Exemples comparatifs** - prioriser les notes de mécanisme général (logement,
   école, communs, travail, dette) où un contre-exemple hors Occident sert
   l'argument ; ne jamais ajouter un exemple décoratif (anti-pattern).
4. **Couverture des liens de sources** - porter la part des entrées liées au-delà
   de 4,3 % en commençant par les notes les plus citées ; le rapport
   `blog-source-links-coverage.md` liste les 40 pires.

## Comment relancer

```bash
pnpm build:blog                                 # régénérer lib/blog-posts.generated.ts
pnpm check:blog                                 # garde bloquante (11 contrôles, dont le recouvrement entre notes)
pnpm audit:blog-standards                       # profondeur et structure
pnpm audit:blog-sources                         # couverture des liens de sources
pnpm audit:blog-links                           # vivacité des liens sortants
node scripts/audit-blog-stance.mjs              # posture éditoriale
node scripts/audit-blog-topic-overlap.mjs       # recouvrement entre notes (branché dans check:blog avec --fail)
node scripts/nfw-blog-refonte-tracker.mjs       # carte du polissage narratif
```

## Références

- `.agents/skills/blog-writing-style/SKILL.md` - règles NF-BLOG-001 à 007.
- `docs/technical/blog-standards-audit.md` - audit des standards.
- `docs/technical/blog-posture-audit.md` - audit de posture.
- `docs/technical/blog-source-links-coverage.md` - couverture des liens de sources.
- `docs/technical/blog-source-links-human-review.md` - liens bloques par un 403, a confirmer au navigateur.
- `scripts/audit-blog-topic-overlap.mjs` - recouvrement textuel entre deux notes (detection de doublon). **Branché dans `check:blog`** avec `--fail` au seuil 0,06 : les paires relues et acceptées sont déclarées dans `scripts/topic-overlap-allowlist.json` avec leur raison, et une entrée de cette liste qui ne correspond plus à aucune paire au-dessus du seuil fait **échouer** la garde (une exception qui dort est une exception qui ment).
- `docs/technical/blog-outbound-links-audit.md` - vivacité des liens sortants.
- `docs/technical/blog-verification-backlog.md` - registre de vérification.
- `docs/technical/blog-refonte-tracker.md` - suivi du polissage narratif.

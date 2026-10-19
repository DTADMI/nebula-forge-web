# Audit des standards des notes de blog NFW

Owner: Nebula Forge Web
Derniere mise a jour: 2026-10-10

Ce document trace la reevaluation complete des notes de blog contre les standards
editoriaux, au-dela de ce que le garde-fou bloquant (`pnpm check:blog`) verifie
deja.

## Deux niveaux de controle

| Niveau | Outil | Bloque un commit ? | Verifie |
| --- | --- | --- | --- |
| Structure | `pnpm check:blog` (7 controles) | oui | deux langues presentes, footer de sources, parite des titres, H2 non dupliques, liens internes et glossaire, accents, dates |
| Standards | `node scripts/audit-blog-standards.mjs --strict` (integre a `pnpm check:blog` depuis le 2026-10-19) | oui | bloc `Approfondir`, bloc « pour aller plus loin », nombre de sources, connexion au simulateur, plancher narratif (nombre de mots), maillage blog/glossaire |

Le garde-fou bloquant prouve qu'une note est **bien formee**. L'audit prouve
qu'elle suit les **standards editoriaux**. Les deux sont necessaires : un audit
qui ne bloque rien est un rapport, un garde-fou qui ne mesure que la forme laisse
passer une note sans profondeur.

## Resultat de la passe du 2026-10-07

- **107 notes** evaluees (5 brouillons ignores).
- **0 ecart dur** apres correction.
- **75 notes de politique** n'avaient aucun lien vers un simulateur : corrigees
  par `scripts/add-simulator-links.mjs` (bloc court, adapte a la route :
  `federal`, `municipal`, `electoral`), en FR et EN.
- **15 notes** de culture/media/annonce restent sans lien simulateur (verifie
  le 2026-10-11) : l'audit ne l'exige pas pour ces categories, et un simulateur
  de politique serait du remplissage (ce que le guide de style interdit). La
  liste est : `aimer-les-mechants-cynisme-redemption`,
  `art-transgressif-recuperation-extreme-droite`,
  `dollar-exposition-neologisme-terme-familier`,
  `ancetres-divinites-cranes-agence-heros-neutralite-morale`,
  `harry-potter-critique-hpmor-magicians-reponses`,
  `mythes-esthetiques-souffrance-art-beaute`,
  `paniques-morales-puritanisme-censure-sexualite`,
  `recit-euro-centre-alexandre-vaincus-histoire`,
  `stop-killing-games-jeux-video-preservation-lois`,
  `dark-patterns-democratie-directive-premiere`,
  `design-pro-social-anti-extraction-retention`,
  `semiologie-hud-attention-economie`, `capitalisme-sante-systeme-medical`,
  `repartition-taches-monopoles-professionnels-sante`,
  `annihilation-nuance-capitalisme-pensee-binaire`. Aucun ajout n'est justifie :
  l'exemption est volontaire, pas un oubli.

## Portee des regles : les sujets politiques, pas tout le blog

Deux regles du guide de style etaient formulees sans portee, donc lues comme
universelles : la **connexion au simulateur** et l'**ancrage montrealais**. Elles
ne s'appliquent qu'aux **sujets politiques** - ceux qui font partie du programme
politique ou l'enrichiraient - et Montreal n'en est qu'un exemple.

- L'audit `audit-blog-standards.mjs` scope deja le simulateur a `POLICY_CATEGORIES`
  (Economie politique, Democratie & Societe, Philosophie politique, Travail &
  Democratie, Justice & Societe, Urbanisme & Societe). Pour toute autre categorie,
  le lien simulateur est **facultatif** et doit etre justifie par un module qui
  s'applique reellement : un simulateur de politique dans une note de culture, de
  medias, de creation ou une annonce est du remplissage, ce que le guide interdit.
- L'ancrage local (patron 7) suit la meme portee : pertinent sur un sujet
  politique, decoratif ailleurs. Sur un sujet de culture, une scene montrealaise
  n'est justifiee que si elle **eclaire** le propos (par exemple une scene de
  cegep pour la litteratie mediatique), jamais comme ornement.
- Le texte des regles (AGENTS.md NF-BLOG-001, skill `blog-writing-style` racine
  et copie projet, `blog-communication-strategies.md`) a ete aligne sur cette
  portee le 2026-10-16.

Constat de la passe du 2026-10-16 sur 150 notes : **131 notes politiques**, toutes
avec un lien simulateur ; **19 notes non politiques**, dont **16 sans lien
simulateur** (conformes, exemptees) et **3 avec un lien** (verifie : le module
s'applique). Aucune correction d'article n'a ete requise.

## Pieges rencontres (et corriges)

- **Faux positif de comptage des sources** : un compteur qui ne lisait que les
  listes numerotees signalait « 0 source » sur des notes qui en avaient neuf,
  ecrites en une ligne separee par `·`. Le compteur gere desormais les listes
  numerotees, les puces et les separateurs `·` / `;`.
- **Notes d'index et d'annonce** : un programme qui delegue ses sources aux notes
  detaillees liees (`« indiquees dans les notes »`) et une annonce ne sont pas des
  notes peu sourcees. L'audit les exempte explicitement.
- **Insertion dans le frontmatter** : reconstruire `---<fm>---` perdait le saut de
  ligne avant le marqueur de fin et cassait le YAML. La correction preserve le
  prefixe exact et ne remplace que le corps.

## Passe du 2026-10-10

- **132 notes** evaluees, **0 ecart dur** (deep >= 1, more >= 1, sources >= 3,
  simulateur >= 1 pour la politique, FR >= 400 mots, EN >= 300 mots).
- Les blocs de profondeur sont presents dans **toutes** les notes.
- Le polissage narratif (lot 1 : 12 notes, lot 2 : 42 notes) reste un backlog
  editorial, suivi dans `blog-refonte-tracker.md`.
- Detail des trois passes : `blog-quality-passes.md`. Vivacite des liens
  sortants : `blog-outbound-links-audit.md` (71/73, 0 lien casse).

## Usage

```bash
pnpm audit:blog-standards            # rapport
pnpm audit:blog-standards --strict   # code 1 si un ecart dur subsiste
node scripts/add-simulator-links.mjs           # simulation d'ajout des liens
```

## Ce qui reste impossible a automatiser

Le plancher narratif (une scene vecue, une voix, une limite assumee, une
metaphore soutenue) et la qualite du raisonnement ne se mesurent pas par script.
L'audit reduit la surface a relire, il ne remplace pas une relecture editoriale.

## Mise a jour 2026-10-19 : l'audit devient bloquant

L'audit des standards n'est plus seulement un rapport. `--strict` est branche dans
`pnpm check:blog`, donc dans le crochet pre-commit et dans la CI Woodpecker : une
note sans bloc `Approfondir`/`Go deeper`, sans assez de sources, sans lien blogue
ni glossaire, ou sans simulateur quand la categorie est politique, **bloque
desormais le commit**.

Un second garde a ete ajoute le meme jour : `scripts/check-blog-em-dashes.mjs`
echoue sur tout U+2014 dans `content/blog` (la regle du tiret ASCII n'etait tenue
que par relecture).

Detail de la passe complete sur les 157 notes :
`docs/technical/blog-conformance-2026-10-18.md`.

# Passe de voix sur le blogue : recensement et corrections

**Date** : 2026-11-29.
**Périmètre** : 540 fichiers (`content/blog/*.md`, FR et EN), 270 notes.
**Outil** : `scripts/audit-blog-tics.mjs` (advisory, autotest 5/5).
**Garde bloquant** : `audit-blog-and-chains.mjs` (moyenne 19,0 %, baseline réécrite).

## Méthode

Le script compte 25 motifs de tics (emphase vide, formule de transition, métaphore
de paysage, antithèse mécanique) et conserve le contexte de chaque occurrence. Il
**ne corrige rien** : une réécriture automatique change le sens, et la première
tentative l'a prouvé (voir « Leçon »).

La passe a ensuite corrigé les occurrences **une par une**, en gardant les figures
légitimes. Les remplacements ont été vérifiés par `pnpm check:blog`, par la garde
« et + sujet » et par la compilation.

## Corrections appliquées

| Tic | Occurrences corrigées | Remplacement |
| --- | --- | --- |
| « Voici pourquoi » / « Here is why » (extraits) | 17 | annonce directe, ou « voici comment » |
| « il faut noter / préciser » | 4 | suppression, ou fait direct |
| « dans un monde où » | 2 | « quand », avec « et que » |
| « pierre angulaire » | 1 | « base » |
| « en somme » | 1 | « donc » |
| « en termes de » | 2 | « sous l'angle de », « en représentation » |
| « profondément / radicalement / fondamentalement » | 8 | suppression de l'adverbe |
| « fascinant » | 3 | « intéressant », « ce qui retient », « le piège est là » |
| « crucial » | 6 | suppression, ou « la différence : » |
| « véritable » (emphase vide) | 6 | suppression |
| « paysage » (métaphore) | 4 | « situation », « milieu », « cadre », « tableau » |
| « écosystème » (hors biologie) | 4 | « milieu médiatique », « ensemble de pratiques » |
| « regardons / voyons » (transition) | 6 | suppression, ou « les chiffres le disent » |
| « à l'ère du copyright » | 1 | « aujourd'hui régie par le copyright » |

## Cas conservés, et pourquoi

- **« à la fois » (55)** : figure correcte (« à la fois un produit et un moteur »).
  Le tic serait la répétition dans un même paragraphe, pas l'expression.
- **« levier » (81)** : légitime quand le sujet est financier (aide conditionnelle,
  budget, dette). Les cas hors finance ont été laissés quand le mot était exact.
- **« essentiel » (88)** : mot courant, souvent porteur d'un sens réel (« les
  travailleurs essentiels »). Le supprimer appauvrirait le texte.
- **« antithèse » (161)** : « ce n'est pas X, c'est Y » est une figure de définition.
  Elle devient un tic quand elle revient à chaque paragraphe, pas à chaque usage.
- **« au cœur de » (3)** : « le principe est au cœur de la démocratie » dit le centre ;
  « dans la démocratie » serait plus faible.
- **« incontournable » (8)** : surtout le titre et le slug
  `peage-administratif-services-incontournables-privatises`. Changer le slug
  casserait les liens.
- **Titres d'œuvres** : *L'Œuvre d'art à l'ère de sa reproductibilité technique* de
  Benjamin, et le titre de la note sur le secret médical. Un titre ne se réécrit pas.

## Leçon

La première tentative a appliqué des expressions régulières globales. Elle a changé
le titre de Benjamin en « depuis sa reproductibilité technique », transformé « au
cœur de la démocratie » en « dans la démocratie » et « en termes de représentation »
en « pour représentation ». Ces régressions ont été restaurées avant la passe
ciblée. **Une expression figée, un titre d'œuvre ou un titre de note ne se corrige
jamais par motif.** Le script recense ; la lecture corrige.

## État après la passe

- `pnpm check:blog` : vert (270 notes, 540 fichiers).
- Garde « et + sujet » : moyenne **19,0 %**, baseline réécrite, aucune note au-dessus.
- `tsc --noEmit`, tests, build : verts.
- Le script reste **advisory** : il ne bloque pas un commit, il donne la liste.

# Profondeur et maillage des notes de blog : approfondissements, glossaire, wiki

**Propriétaire** : Nebula Forge / darke.000 · **Dernière mise à jour** : 2026-10-03

## Objectif

Une note de blog NFW doit pouvoir être **courte a lire et profonde a explorer**.
Ce document arbitre les trois mecanismes possibles de profondeur - blocs
depliables dans la note, glossaire etendu, pages d'approfondissement / wiki - et
justifie le choix par les meilleures pratiques d'accessibilite, de psychologie
cognitive, d'economie de l'attention et de sociologie de la connaissance.

Le mecanisme retenu est **trois etages** : le recit autosuffisant, le depliage
en contexte, le maillage vers des pages de reference.

## Ce qu'etablissent les sources

| Constat | Source | Consequence pour notre design |
| --- | --- | --- |
| La memoire de travail traite peu d'elements a la fois ; la surcharge nuit a l'apprentissage du message central | Sweller (1988) ; Mayer & Moreno (2003) | Le corps narratif reste court et autonome ; la precision va ailleurs, en blocs optionnels |
| Les lecteurs ne lisent pas, ils scannent, et suivent l'odeur de l'information quand elle est forte | Nielsen (1997) ; Pirolli & Card (1999) | Les libelles de depliage et de liens doivent annoncer exactement ce qu'on y trouve |
| La divulgation progressive est efficace si le contenu replie n'est pas essentiel | Nielsen (2006) | L'argument central ne va JAMAIS dans un bloc replie |
| Le contenu replie est souvent ignore | NN/g, recherches sur les accordeons | Le depliage est un bonus, pas un pretexte pour raccourcir le texte obligatoire |
| La curiosite nait d'un ecart d'information ressenti | Loewenstein (1994) | Le libelle du bloc cree un manque precis (« ce que Villers-Cotterets a fait aux langues de France ») |
| La collaboration ouverte exige moderation, authentification et gouvernance | bonnes pratiques wiki (Lessig ; Ostrom sur les biens communs) | NFW reste statique, sans login : un wiki collaboratif ouvert y contredit les decisions du projet |
| La traduction du jargon est une condition de la comprehension | patron 10 (Sweller) | Le glossaire est le premier levier d'accessibilite |

## Arbitrage : trois etages, pas un wiki ouvert

### Etage 1 - Le recit autosuffisant (obligatoire)

Le corps de la note raconte, explique et conclut. Un lecteur qui ne deplie rien
et ne suit aucun lien a tout compris. C'est la regle du plancher narratif
(NF-BLOG-005). La note courte est possible, mais elle n'est jamais un resume sec.

### Etage 2 - Les blocs depliables en contexte (optionnel)

Pour chaque point qui merite plus de precision (dates, cas compare, mecanisme),
un bloc **Approfondir** natif `<details>` contient le supplement. Avantages :

- **accessible** : `<details>` / `<summary>` sont natifs, au clavier, annonces par
  les lecteurs d'ecran, sans JavaScript ;
- **indexable** : le contenu reste dans le DOM, donc lu par les moteurs et les
  lecteurs d'ecran ;
- **ethique** : le lecteur choisit la profondeur ; rien n'est cache pour gonfler
  un chiffre de lecture ;
- **coherent avec notre ligne** : pas de dark pattern, pas de contenu piege.

### Etage 3 - Le maillage vers les pages de reference

Deux destinations, deux roles distincts :

| Destination | Role | Format |
| --- | --- | --- |
| **Glossaire NFW** (`/glossaire`) | Definir un terme une fois, l'utiliser partout | Fiches courtes + definition longue, `seeAlso`, sources, ancres stables |
| **Approfondissements NFW** (pages editoriales) | Developper un theme transversal, evergreen | Page editoriale longue, sourcee, liee aux notes qui l'utilisent |
| **Wiki Ascent Legacy** (`https://www.ascentlegacy.ca/wiki`) | Reference sur la genealogie, l'histoire, les civilisations, les langues | Article source, cite et verifie, maintenu par AL |

**Pourquoi pas un wiki collaboratif ouvert sur NFW.** NFW est volontairement
**statique, sans authentification ni base de donnees** (`blog-content-management.md`).
Un wiki ouvert exigerait une moderation permanente, une gestion du vandalisme et
un systeme d'identite - exactement ce que le projet a rejete pour des raisons de
protection de la vie privee et de charge. De plus, un blog politiquement assume
est une cible de trolls. La bonne pratique pour un site editorial est **le
glossaire + les pages d'approfondissement editoriaux**, pas le wiki ouvert. La
collaboration communautaire vivra sur AL, dont le wiki a deja la gouvernance, la
moderation et les sources (contenu NF-CI).

## Grammaire Markdown retenue

Deux conventions, dans le corps Markdown, sans nouvelle dependance de rendu :

```markdown
> **Approfondir : La colonisation linguistique de la France**
>
> Contenu supplementaire, avec paragraphes et liens.

> **Pour aller plus loin**
>
> - [Glossaire : glottophobie](/glossaire#glottophobie)
> - [Wiki AL : langues de France](https://www.ascentlegacy.ca/wiki/...)
```

Le rendu transforme le premier en `<details><summary>Approfondir : ...</summary>`
et le second en encadre de liens `nav.blog-more`. Les deux conservent le contenu
dans le DOM (accessibilite et referencement) et fonctionnent sans JavaScript.

## Regles de redaction

1. Un bloc **Approfondir** porte un libelle precis, jamais « En savoir plus » seul.
2. Le bloc ne contient jamais une information dont depend la these ; il approfondit
   un point deja affirme dans le corps.
3. Trois blocs par note au maximum : au-dela, c'est une page d'approfondissement
   qu'il faut ecrire, et non une note plus lourde.
4. Chaque note termine ses sections par au plus un encadre **Pour aller plus loin**,
   avec des libelles qui annoncent la destination (odeur de l'information).
5. Un lien vers un terme existant du glossaire utilise son ancre stable.
6. On ne cree pas de page d'approfondissement pour un sujet deja traite par un
   article source d'AL : on lie l'article d'AL.

## Verification

- Aucun argument central dans un `<details>`.
- Les blocs sont accessibles au clavier et lisibles par un lecteur d'ecran.
- Les libelles tiennent a 320 px et ne sont jamais rognes.
- Un lien de glossaire mene a une ancre existante ; sinon `pnpm check:links`
  (a etendre) echoue.
- Les liens sortants vers AL sont verifies manuellement avant publication.

## Sources

- Nielsen, J., *How Users Read on the Web*, NN/g, 1997.
- Nielsen, J., *Progressive Disclosure*, NN/g, 2006.
- Pirolli, P. & Card, S., *Information Foraging*, Psychological Review, 1999.
- Sweller, J., *Cognitive Load During Problem Solving*, Cognitive Science, 1988.
- Mayer, R. & Moreno, R., *Nine Ways to Reduce Cognitive Load in Multimedia Learning*, 2003.
- Loewenstein, G., *The Psychology of Curiosity*, Psychological Bulletin, 1994.
- W3C, *HTML Living Standard* (`details`), et WAI-ARIA Authoring Practices.
- `nebula-forge-web/docs/technical/blog-reading-architecture.md`.
- `nebula-forge-web/docs/technical/blog-content-management.md`.

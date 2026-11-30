# Micro-conclusions : pourquoi le compteur ne baisse plus

Date : 2026-11-30.

## La mesure

`scripts/check-blog-micro.mjs` compte deux choses :

- les **paires larges** : une phrase de huit mots ou moins qui commence par un
  démonstratif et reprend un mot porteur de la phrase précédente ;
- les **reprises pures** : le même compte, sauf que la phrase courante n'apporte
  aucun mot porteur nouveau.

Le 2026-11-30, la baseline large est à **186 paires** sur 542 notes, et les
reprises pures sont à **10**.

## Le résultat de la passe

Deux phrases ont été corrigées parce qu'elles commentaient la précédente sans
rien ajouter :

| Note | Phrase retirée |
|---|---|
| `mythes-logement-abordable-montreal.en.md` | « These costs are real. » |
| `tontine-deux-institutions-un-mot.en.md` | « That is a real guarantee. » |

Les dix reprises pures restantes ne sont pas des micro-conclusions. Elles
appartiennent à des figures que le détecteur ne peut pas distinguer du tic :

| Note | Phrase | Motif |
|---|---|---|
| `economie-jeu-somme-nulle-capitalisme.md` | « Le top 10 % en détenait 53 %. » | statistique |
| `gauches-asie-centrale-caucase.en.md` | « This directed economy is not a left. » | antithèse |
| `gauches-oceaniennes-travaillisme-coutume.md` | « Le climat. » | titre d'énumération |
| `legende-colibri-critique-individualisme-action-collective.en.md` | « It demands one drop. » | image |
| `mythe-raretescarcity-penurie-artificielle-capitalisme.en.md` | « That justification is the scarcity myth. » | définition |
| `mythe-raretescarcity-penurie-artificielle-capitalisme.md` | « Cette justification, c'est le mythe de la rareté. » | définition |
| `mythe-raretescarcity-penurie-artificielle-capitalisme.md` | « L'eau existe. » | parallélisme |
| `mythes-logement-abordable-montreal.md` | « Ce n'est pas la propriété qu'elles rejettent. » | antithèse |
| `probleme-sondages-elections.en.md` | « This is **non-response bias**. » | définition |
| `race-non-existence-biologique-construction-sociale.md` | « C'est l'**essentialisme**. » | définition |

## Pourquoi le nombre ne baisse plus

Les 176 autres paires larges ajoutent au moins un mot porteur : ce sont des
antithèses, des parallélismes, des définitions ou des statistiques. Les compter
comme des tics pousserait à réécrire des phrases qui fonctionnent, et la passe
précédente a montré qu'une fusion mal placée fait monter le taux de `and` par
fichier.

Le plancher est donc atteint. Le garde reste utile comme **cliquet** : il refuse
une hausse, il n'impose pas une descente. La mesure des reprises pures sert
d'indicateur de qualité ; elle ne doit pas devenir un quota.

## Ce que le détecteur ne voit pas

Une micro-conclusion qui ajoute un mot nouveau (« That history is not the one we
think ») échappe au mode strict. Le mode large la voit, mais il voit aussi les
figures. La relecture humaine reste nécessaire pour les phrases de transition
qui introduisent une idée sans la nommer.

## Vérification

```sh
node scripts/check-blog-micro.mjs --self-test
node scripts/check-blog-micro.mjs
```

Sortie attendue : `autotest : 2/2`, puis `186 paires larges, 10 reprises pures,
aucune hausse`.

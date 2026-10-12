# Blog NFW : suggestions de lecture et navigation audio

**Propriétaire** : Nebula Forge Web · **Dernière mise à jour** : 2026-10-11

Réponses aux quatre questions d'UX sur les articles NFW, avec la recherche, la
recommandation, l'implémentation et les limites.

## 1. Des suggestions d'autres articles en fin d'article ?

**Oui. Trois, calculées au build, sur une base de contenu - jamais de popularité.**

### Pourquoi oui

Avant cette passe, la seule orientation de fin d'article était le bloc
**« Pour aller plus loin »**, écrit à la main dans le Markdown (`nav.blog-more`).
Un lecteur qui finit une note que personne n'a liée manuellement n'a donc aucune
sortie. Avec ~140 notes, le maillage manuel laisse des trous.

### Pourquoi trois

La recherche donne la même fourchette partout : **3 à 5 liens internes** par
article ([NN/g, *Related Content Boosts Pageviews*](https://www.nngroup.com/articles/related-content-pageviews/) ;
[Ahrefs, *Internal Links*](https://ahrefs.com/blog/internal-links/)). Au-delà, la
surcharge de choix s'installe - l'étude dite « des confitures » d'Iyengar et
Lepper (2000) montre qu'un grand nombre d'options réduit la décision. Trois tient
sur mobile sans repousser le lien de retour.

### Sur quelle base

Sur le **contenu de la note**, pas sur des vues : **NFW ne collecte aucune
donnée de lecteur**, donc un signal « les lecteurs qui lisent X lisent aussi Y »
n'existe pas et ne doit pas être inventé. Les signaux, par force décroissante :

| Signal | Poids | Pourquoi |
| --- | --- | --- |
| Lien explicite entre les deux notes (`/blog/<slug>`) | 4 | L'auteur a lui-même dit que les deux vont ensemble, dans un sens ou l'autre |
| Même catégorie | 3 | Thème éditorial partagé |
| Ancre de glossaire partagée (`/glossaire#<terme>`) | 2 | Concept partagé |
| Mot significatif partagé dans le titre | 1 | Sujet proche |

Le résultat est **déterministe** (départage par date puis slug), donc le build ne
change pas d'une exécution à l'autre.

### Implémentation

- `lib/blog-related.ts` : `getRelatedPosts(slug, posts, limit = 3)` (pur,
  testable) et `getAdjacentPosts(slug, posts)`.
- `app/blog/[slug]/page.tsx` calcule les deux au build et les passe au composant.
- `components/blog/blog-article.tsx` affiche un `nav` **« À lire ensuite »**
  (clé i18n `blog.readNext`).
- Test : `tests/unit/blog-related.test.ts` (exclusion de soi, limite,
  déterminisme, priorité au lien explicite, brouillons exclus, corpus réel).
- Rendu : cartes cliquables (titre + étiquette de catégorie), `data-testid="blog-related"`.
- E2E : `e2e/blog-related.spec.ts` (bloc de 3, liens précédent/suivant hors de
  soi-même, suivi d'un lien, et **aucun débordement à 320 px** - cartes et
  navigation mesurées dans le viewport).

**Limite assumée** : quand aucune note ne partage de signal, le bloc se remplit
avec les notes récentes (« à lire ensuite » au sens large). C'est déterministe,
mais ce n'est pas une similarité : on ne prétend pas le contraire.

## 2. Un sélecteur d'article dans le lecteur audio ?

**Non dans le lecteur. Oui sur la page : boutons précédent / suivant.**

### Pourquoi pas un sélecteur (liste déroulante ou file d'attente) dans le lecteur

- Le moteur de narration (`lib/audio/narration-core.js`) est **lié au texte d'un
  seul article** : ses mots, ses divisions, sa position mémorisée par slug. Une
  file d'attente demanderait de charger le texte d'une autre note, de gérer une
  position par note, et transformerait le lecteur en lecteur multimédia - un
  modèle que le site statique évite.
- Une **liste déroulante de ~140 titres** dans un lecteur compact est une
  mauvaise interface (hauteur, recherche, libellés tronqués) et un point de
  maintenance.
- La **lecture automatique** de l'article suivant est impossible sans geste de
  l'utilisateur (politique des navigateurs) et serait un dark pattern : le skill
  `audio-articles` l'interdit explicitement. Une file d'attente n'aurait donc
  quasiment aucun usage.

### Pourquoi des boutons précédent / suivant sur la page

C'est la navigation attendue d'un blog, elle est accessible (liens, focus,
lecteur d'écran, `aria-label`), elle fonctionne en mobile, et elle **s'accorde
avec l'audio** : quand le lecteur change de page, le lecteur audio de la nouvelle
note est prêt, avec sa propre position mémorisée. Implémenté en fin d'article
(`data-testid="blog-prev-article"` / `"blog-next-article"`, clé
`blog.articleNavigation`), dans l'ordre de publication de la liste.

**Verdict** : lecteur = un article ; page = navigation. Un « écouter l'article
suivant » peut être ajouté plus tard **comme lien qui navigue**, jamais comme
file d'attente dans le lecteur.

## 3. Clic sur le texte pour arrêter ou continuer, sans gêner la sélection ?

**Partiellement implémenté avant ; complété maintenant.**

### Ce qui existait

Un clic dans le corps de l'article déclenchait `engine.playFromWord(mot)` : la
lecture **repartait du mot cliqué**, y compris pendant la lecture. Il n'y avait
donc **aucun moyen d'arrêter en cliquant**, et un clic après une sélection
pouvait relancer la narration et faire perdre la sélection (utile au bouton
« Lire la sélection »).

### Ce qui est fait

`components/blog/blog-audio-player.tsx`, gestionnaire de clic :

- **lecture en cours + clic** -> **pause** (arrêt net) ;
- **pause ou arrêt + clic** -> **reprise à partir du mot cliqué** ;
- **sélection active non repliée** -> le clic est **ignoré** : la sélection de
  texte n'est jamais détournée, et « Lire la sélection » reste utilisable ;
- un clic sur un lien ou un bouton est ignoré.

L'indication i18n `clickToRead` est mise à jour dans les deux langues pour
décrire le comportement réel.

**E2E** : `e2e/blog-audio-click.spec.ts` (synthèse vocale stubée pour être
 déterministe) vérifie que le bouton bascule Lecture/Pause, qu'un clic dans le
 texte **met en pause** pendant la lecture, qu'un clic en pause **reprend au mot
 cliqué**, et qu'un clic hors du texte ne change rien. Vert sur chromium, webkit,
 firefox, mobile-chrome et mobile-safari.

**Correctif de recouvrement (2026-10-11)** : sur mobile, l'en-tête fixe (`h-16`)
recouvrait la première rangée de l'article, et le bouton de langue n'était pas
cliquable (le clic était intercepté par la barre). Le conteneur d'article passe de
`py-10` à `pt-20 pb-10 md:pt-24 md:pb-16`, ce qui dégage la barre. Vérifié par
`e2e/blog-reading-architecture.spec.ts` (tests de changement de langue, mobile
inclus).

### Pourquoi c'est le bon compromis

Un vrai « glisser pour sélectionner » n'émet pas d'événement `click` dans la
plupart des navigateurs, donc la sélection était déjà préservée dans le geste
courant ; le garde-fou couvre le cas résiduel du **clic simple à l'intérieur
d'une sélection existante**. Et la bascule lecture/pause est plus prévisible que
le saut silencieux : pour reprendre ailleurs pendant la lecture, on met en pause,
puis on clique le mot cible.

## Références

- NN/g, *Related Content Boosts Pageviews* (pourquoi des liens de contenu lié).
- Ahrefs, *Internal Links for SEO* (3-5 liens internes par article).
- Iyengar & Lepper, *When Choice is Demotivating* (2000) (surcharge de choix).
- `lib/blog-related.ts`, `tests/unit/blog-related.test.ts`,
  `components/blog/blog-article.tsx`, `app/blog/[slug]/page.tsx`.
- `components/blog/blog-audio-player.tsx`, `lib/audio/narration-core.js`.
- `.agents/skills/audio-articles/SKILL.md` (stratégie audio, contraintes).

---
id: semiologie-hud-attention
order: 10
title: Pourquoi un pictogramme au bon endroit est un acte politique
titleEn: Why a well-placed pictogram is a political act
excerpt: Chaque pixel d'une interface est une décision politique. Comment le
  capitalisme exploite la surcharge informationnelle et pourquoi nous avons des
  règles de sémiologie HUD.
excerptEn: Every pixel of an interface is a political decision. How capitalism
  exploits information overload, and why we have rules of HUD semiology.
category: Design & Société
date: 2026-09-17
status: published
slug: semiologie-hud-attention-economie
---

# Pourquoi un pictogramme au bon endroit est un acte politique - Sémiologie HUD et économie de l'attention

> **Propriétaire** : Nebula Forge Digital Studio · **Dernière mise à jour** : 10 septembre 2026
> **Catégorie** : Design & Société · **Temps de lecture** : 18 minutes

---

## Ce qu'on nous dit

> « L'interface, c'est juste une question d'esthétique. On met un bouton, une icône, une couleur - tant que ça marche, c'est bon. L'important c'est ce que l'app fait, pas comment elle le montre. »

## La réalité

**Chaque pixel d'une interface est une décision politique.** Où placer une information, comment la représenter, ce qu'on cache et ce qu'on montre - ces choix déterminent qui comprend, qui réussit, qui abandonne.

Les jeux le savent depuis longtemps. Dans *Dead Space*, la barre de vie n'est pas dans un coin de l'écran : elle est sur la combinaison du personnage. On ne lit pas une jauge, on regarde un corps. Dans *Alien*, le Nostromo affiche des écrans verts à peu près illisibles - et c'est exactement le propos : dans un vaisseau qui ne veut pas de vous, l'interface est un mur. Un pictogramme au bon endroit n'est pas un détail esthétique : c'est la différence entre comprendre et abandonner.

Chez QuestHunt, nous avons des règles de sémiologie HUD (documentées dans `hud-semiology-and-iconography.md` et `visual-noise-réduction.md`) qui régissent :

- **Position > Icône** : un joueur mémorise un emplacement plus vite qu'un pictogramme. Bouger un indicateur entre deux pages, c'est le rendre invisible.
- **Un concept, un endroit** : chaque métrique apparaît une seule fois à l'écran.
- **L'état communique le sens** : un bouton grisé dit « indisponible » sans texte.
- **Détails à la demande** : les explications sont derrière un tooltip, pas en permanence à l'écran.
- **Accessibilité = partie du système de signes** : chaque icône a un \`aria-label\` et un focus visible.

Cet article explique **pourquoi ces règles existent**, et comment l'économie de l'attention les rend **politiquement nécessaires.**

---

## Mythe 1 : « L'attention, c'est personnel. Si t'es distrait, c'est ta faute. »

### Les données

L'attention humaine est une ressource **finie**. Une méta-analyse (Frontiers in Psychology, 2023) sur la surcharge informationnelle conclut que l'exposition constante à trop d'informations cause : baisse de performance, anxiété, épuisement, et réduction de la satisfaction de vie.

Nature Human Behaviour (2024) a appelé à reconnaître **l'espace informationnel comme faisant partie de notre environnement** - au même titre que l'air et l'eau - et à le protéger comme tel.

> **Tu n'es pas « distrait ». Tu es pollué. Et la pollution informationnelle est conçue, optimisée, et déployée contre toi par des entreprises qui gagnent de l'argent quand tu échoues à te concentrer.**

---

## Mythe 2 : « Plus d'information = meilleure interface. Il faut tout montrer. »

### Le principe de Progressive Disclosure

Nielsen Norman Group a documenté depuis 20 ans que **montrer toute l'information disponible réduit la compréhension.** Les utilisateurs ne lisent pas - ils scannent. Chaque élément superflu dilue l'attention disponible pour les éléments essentiels.

Chez QuestHunt, nous avons appliqué ce principe en **7 rounds de réduction de bruit visuel** :

| Round | Ce qu'on a enlevé | Impact |
|---|---|---|
| R1 | Texte redondant (ex : récompense affichée 2 fois) | -40 % de clutter visuel |
| R2 | 6 jauges Waystone -> 1 badge + tooltip | 500px -> 80px de largeur |
| R3 | Texte explicatif -> icônes + tooltip | 300px -> 80px |
| R4 | Tutoriel permanent -> first-encounter only | Disparaît après 1er usage |
| R5 | Feedback audio-visuel (7 SFX) | Remplace texte par son+lumière |
| R6 | Touch targets agrandis | Moins d'erreurs, moins de frustration |
| R7 | Indicateurs « vies » (Shield tokens) | Supprime texte, réduit hauteur |

> **Le minimalisme n'est pas une esthétique. C'est une économie de l'attention. Chaque élément enlevé rend l'utilisateur plus efficace - et moins fatigué.**

---

## Mythe 3 : « Une icône, c'est universel. N'importe qui comprend n'importe quel dessin. »

### La sémiologie des interfaces

Les icônes ne sont pas « universelles » - elles sont **culturellement apprises.** Une loupe signifie « recherche » parce qu'on nous l'a enseigné, pas parce que c'est inné. Dans une culture sans loupes optiques, ce symbole ne veut rien dire.

Et la couleur est aussi un langage appris, parfois inversé d'une culture à l'autre. En Chine, le rouge signifie la joie, la fête et la chance : c'est la couleur du mariage et des enveloppes qu'on offre. Le blanc, lui, est la couleur du deuil. Un concepteur qui habille une célébration de blanc, ou une alerte de rouge, exporte donc ses conventions sans le dire. Ce n'est pas une anecdote exotique : c'est la preuve que la sémiologie d'une interface n'est jamais neutre, elle est située, et elle voyage.

La règle QH « Position > Icône » est fondée sur la psychologie cognitive : **le cerveau humain mémorise les emplacements spatiaux plus vite et plus durablement que les symboles visuels.** C'est pourquoi :

- Sur votre téléphone, vous trouvez une app par sa position - pas par son icône
- Dans une voiture, vous trouvez le klaxon par position - pas en lisant un symbole
- Dans QH, les indicateurs HUD sont **stables** - l'effort de localisation disparaît après la première utilisation

> **Bouger un indicateur entre deux pages, c'est voler l'attention de l'utilisateur pour qu'il réapprenne ce qu'il savait déjà.**

---

## Mythe 4 : « La couleur et l'animation, c'est pour faire joli. »

### Le rôle fonctionnel de la couleur

Dans le HUD QH :

- **Vert** = gain (trésor gagné)
- **Rouge** = perte (pénalité, trésor dépensé)
- **Ambre** = avertissement (énergie basse)
- **Gris/désaturé** = indisponible (action impossible)

Ces choix ne sont pas esthétiques. Ils sont **sémiotiques.** La couleur communique un état sans texte, en une fraction de seconde - le temps que le cerveau met à traiter une information visuelle pré-attentive (50-100ms).

Les animations suivent la même logique : un « shake » rouge signale une erreur sans lire « Réponse incorrecte ». Un « sparkle » vert signale un succès sans lire « Bravo ». Le joueur **sait** avant de **lire.**

> **Dans un monde idéal, une interface ne devrait pas avoir besoin de texte. Les signes visuels - placement, couleur, forme, animation - devraient suffire. Le texte est l'exception, pas la règle.**


---

## Comment le capitalisme exploite la surcharge informationnelle

L'article de référence « From Attention Economy to Cognitive Lock-ins » (Big Data & Society, 2024) explique le mécanisme :

### 1. L'attention comme ressource à extraire

Le modèle d'affaires de la publicité en ligne repose sur une équation simple :

**Revenus = Temps passé sur la plateforme x Prix du marché publicitaire**

Pour maximiser les revenus, il faut maximiser le temps passé. Et pour maximiser le temps passé, il faut **capturer l'attention** - par tous les moyens nécessaires.

### 2. La course aux armements attentionnelle

Chaque plateforme ajoute des notifications, des badges rouges, des sons, des vibrations, des résumés automatiques, des suggestions personnalisées - toutes conçues pour **interrompre l'utilisateur et le ramener sur la plateforme.**

Résultat : une « course aux armements attentionnelle » où chaque interface devient plus agressive pour simplement **maintenir** sa part d'attention.

### 3. L'inégalité face à la distraction

L'étude « Digital Distraction, Attention Regulation, and Inequality » (Philosophy & Technology, 2024) démontre que **la capacité à résister à la distraction numérique est inégalement répartie.**

Les personnes avec plus de capital économique et éducatif ont plus de ressources pour :
- Acheter des outils de blocage de pub / distraction
- Aménager leur environnement numérique (modes focus, etc.)
- Déléguer des tâches cognitives (assistants, etc.)

**La surcharge informationnelle est un impôt régressif sur l'attention. Les plus démunis paient le plus.**

### 4. Le « cognitive lock-in »

L'article de 2024 décrit un phénomène plus dangereux que la simple distraction : le **cognitive lock-in** - un état où l'utilisateur n'est plus capable de quitter une plateforme parce que sa charge cognitive est trop élevée pour initier un changement.

> **L'objectif final de l'économie de l'attention n'est pas de te distraire. C'est de te verrouiller. Tu n'as plus l'énergie cognitive de partir - alors tu restes, tu scrolles, tu regardes une pub de plus. Et le cycle continue.**

---

## Pourquoi QuestHunt a des règles de sémiologie HUD

Notre HUD n'est pas conçu pour maximiser le temps passé. Il est conçu pour **minimiser l'effort cognitif nécessaire pour jouer.**

| Règle | Effet | Anti-pattern capitaliste évité |
|---|---|---|
| Position stable | Pas de réapprentissage | Placement aléatoire des options pour forcer l'exploration |
| Icon-first + tooltip | Reconnaissance rapide, exploration optionnelle | Texte permanent qui occupe l'espace visuel |
| Progressive disclosure | Pas de surcharge, focus sur la tâche | Tout afficher pour maximiser « l'engagement » |
| No duplication | Confiance dans l'interface | Redondance intentionnelle pour créer de la confusion |
| État visible sans lecture | Feedback instantané | Cacher l'état pour forcer l'utilisateur à chercher |
| Mobile-first 320px | Accessible sur tous les appareils | Optimiser pour desktop = exclure les utilisateurs mobiles (majorité mondiale) |
| Touch targets 36x36px | Pas de miss-tap, pas de frustration | Petits boutons = erreurs = engagement forcé (corriger son erreur) |

---

## Conséquences sociétales de la sémiologie extractive

Quand les interfaces sont conçues pour extraire plutôt que pour informer :

### 1. Fatigue décisionnelle chronique

Chaque décision forcée (« Accepter les cookies ? », « Activer les notifications ? », « Noter l'app ? ») coûte de l'énergie cognitive. Après 50 micro-décisions imposées dans une journée, la capacité à prendre de vraies décisions importantes est épuisée.

### 2. Illettrisme fonctionnel induit

Quand chaque interface ment (un bouton qui dit « Non merci » mais qui en fait dit « Oui mais plus tard »), les utilisateurs développent une méfiance généralisée envers le texte. Ils ne lisent plus - ils cliquent au hasard. Cette incapacité acquise à lire les interfaces se généralise à la lecture tout court.

### 3. Inaccessibilité structurelle

L'absence de \`aria-label\`, de focus visible, de contraste suffisant, de structure sémantique - ce n'est pas de la négligence. C'est le résultat direct d'un processus de design qui optimise pour l'utilisateur « moyen » (jeune, voyant, équipé d'un smartphone récent) et ignore délibérément les autres.

---

## Connexions au simulateur

| Module | Lien avec la sémiologie et l'attention |
|---|---|
| **Nationalisation** | Un service public numérique n'a pas besoin de « capturer l'attention » - il a besoin d'être fonctionnel. Son HUD peut être minimal parce qu'il n'a pas de pub à vendre. |
| **CSGU** | Le salaire à vie permet aux designers de refuser les missions qui exigent des interfaces extractives. |
| **Dépolitisation** | Les GAFAM dépensent des milliards en lobbying pour maintenir leur droit à manipuler l'attention. |
| **Médias / Démocratie** | Une interface d'information publique sans algorithme de rétention = une démocratie qui fonctionne. |

---

> **Approfondir : l'économie de l'attention**
>
> Herbert Simon l'avait vu dès **1971** : « une abondance d'information crée une **pauvreté d'attention** ». L'économie de l'attention en a fait un modèle d'affaires : on ne vend pas un service, on vend **votre temps de cerveau**. Tim Wu (*The Attention Merchants*, 2016) en a écrit l'histoire ; Shoshana Zuboff (*L'Âge du capitalisme de surveillance*, 2019) en a nommé la version contemporaine - la **cueillette** de nos comportements. La conséquence est stratégique : un média qui vit de l'attention n'a aucun intérêt à vous **calmer**, mais à vous **retenir**.
>
> - Herbert Simon, 1971 (économie de l'attention) ; Tim Wu, *The Attention Merchants*, 2016 ; Shoshana Zuboff, *L'Âge du capitalisme de surveillance*, 2019.

> **Approfondir : lire l'interface comme un texte**
>
> Une interface est un **discours**. Roland Barthes (*Mythologies*, 1957) a montré que les objets les plus banals **transportent une idéologie** - ils naturalisent un rapport de pouvoir. Theo van Leeuwen et Gunther Kress (*Reading Images*, 1996) ont appliqué cette grammaire au visuel : un bouton, un contraste, un espace vide en disent long sur **qui commande**. C'est exactement l'objet de la **sémiologie extractive** : décoder ce que le design veut faire **faire**, pas seulement ce qu'il dit.
>
> - Roland Barthes, *Mythologies*, 1957 ; Gunther Kress et Theo van Leeuwen, *Reading Images*, 1996.

## Ce que la gauche devrait faire

1. **Reconnaître l'attention comme un bien commun à protéger.** Comme l'air, l'eau, le silence. Réguler les « émissions attentionnelles » comme on régule les émissions polluantes.

2. **Imposer des standards de sémiologie pour les services publics numériques.** Toute interface financée par l'État doit respecter des règles de clarté, stabilité, et non-manipulation.

3. **Interdire les notifications non-sollicitées par défaut.** Le consentement doit être opt-in, pas opt-out forcé.

4. **Enseigner la sémiologie numérique dès l'école primaire.** Comprendre comment une interface manipule l'attention est une compétence civique aussi fondamentale que lire ou compter.

---

> **Pour aller plus loin**
>
> - [Glossaire NFW : littératie médiatique](/glossaire#media-literacy), [concentration des médias](/glossaire#media-concentration) et [IA éthique](/glossaire#ethical-ai).
> - [Nebula Forge : le design pro-social anti-extraction](/blog/design-pro-social-anti-extraction-retention), [les dark patterns](/blog/dark-patterns-democratie-directive-premiere) et [la minorité bruyante en ligne](/blog/minorite-bruyante-en-ligne-ia).

## Conclusion

La sémiologie d'une interface n'est jamais neutre. Chaque choix - où placer un bouton, quelle couleur lui donner, comment indiquer un état - est un choix politique.

Dans un système capitaliste, ces choix sont dictés par **la maximisation de l'engagement** - ce qui produit des interfaces bruyantes, instables, extractives.

Dans un système socialiste, ils seraient dictés par **la minimisation de l'effort cognitif** - ce qui produit des interfaces calmes, stables, respectueuses.

> **Un pictogramme au bon endroit, qui ne bouge pas, qui dit exactement ce qu'il doit dire sans mentir, sans distraire, sans piéger - c'est un petit miracle politique. Et c'est pour ça que nous le documentons, le codifions, et le défendons.**

---

**Sources** :

1. Nature Human Behaviour (2024). *Protect Our Environment from Information Overload.* DOI: 10.1038/s41562-024-01833-8
2. Frontiers in Psychology (2023). *Dealing with Information Overload: A Comprehensive Review.* PMC 10322198 ([DOI 10.3389/fpsyg.2023.1122200](https://doi.org/10.3389/fpsyg.2023.1122200))
3. Big Data & Society (2024). *From Attention Economy to Cognitive Lock-ins.* DOI: 10.1177/20539517241275878
4. Philosophy & Technology (2024). *Digital Distraction, Attention Regulation, and Inequality.* DOI: 10.1007/s13347-024-00698-z
5. Nielsen, J. *Progressive Disclosure.* Nielsen Norman Group.
6. WCAG 2.2 - Success Criterion 2.5.8 Target Size (Minimum). W3C.
7. Fagerholt & Lorentzon (2009). *Beyond the HUD - User Interfaces for Increased Player Immersion.* Chalmers University.
8. QuestHunt. *HUD Semiology & Iconography* + *Visual Noise Reduction* docs (2026).
9. QuestHunt. *IHM Evaluation Report* (2026).
10. RadicalxChange. *The Plural Stack: Rebuilding Digital Foundations from Protocol Up.*
11. Sémiologie de la couleur : symbolique chinoise du rouge (joie, mariage) et du blanc (deuil).

---

*Document évolutif.*

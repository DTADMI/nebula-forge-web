---
id: sondages-synthetiques-ia-opinion
order: 255
title: "Les sondages synthétiques : quand on demande l'opinion à un modèle"
titleEn: "Synthetic polls: when you ask a model for opinion"
excerpt: "Des modèles de langage conditionnés sur un profil démographique produisent des réponses qui ressemblent à celles d'un sondage. La promesse est immense, et le risque aussi : fabriquer de l'opinion sans électeurs, et confondre la fidélité d'un modèle avec la validité d'une mesure."
excerptEn: "Language models conditioned on a demographic profile produce answers that look like survey responses. The promise is immense, and so is the risk: manufacturing opinion without voters, and confusing a model's fidelity with the validity of a measurement."
category: Démocratie & Société
date: 2026-11-26
status: published
slug: sondages-synthetiques-ia-opinion
---

Il est possible de produire un sondage sans interroger personne. On donne à un modèle de langage un profil (« femme, 45 ans, employée, banlieue, vote à gauche »), on lui pose une question d'intention de vote, et il répond. En répétant l'opération sur des milliers de profils, on obtient une distribution qui ressemble à celle d'un sondage classique.

La technique porte un nom : le **silicon sampling**, proposé en 2023 par Lisa Argyle et ses collègues dans *Political Analysis*. Elle promet de réduire le coût, la durée et les refus de réponse. Elle pose aussi une question que la profession commence à peine à traiter : **qu'est-ce qu'un sondage qui n'interroge personne ?**

Ce texte décrit la technique, ce qu'elle montre, ce qu'elle ne montre pas, et ce qu'elle risque de fabriquer. Il complète [Le problème des sondages](/blog/probleme-sondages-elections) et le [catalogue des vices](/blog/catalogue-vices-sondages), qui traitent du sondage classique.

## 1. La promesse : interroger un modèle au lieu d'un électeur

L'idée est simple. Un modèle de langage a été entraîné sur des milliards de textes, dont des débats politiques, des articles, des forums. Il a donc appris des associations entre des profils et des opinions. Si on lui demande de répondre « comme une femme de 45 ans employée », il produira une réponse plausible pour ce profil.

En répétant la question sur des milliers de profils, on obtient une **distribution synthétique**. Elle peut être produite en quelques heures, sans terrain, sans relance, sans refus. Pour un institut, c'est une économie considérable. Pour un chercheur, c'est une manière de tester des hypothèses à grande échelle.

La promesse est donc double : **moins cher** et **plus rapide**. Elle est aussi politique : un sondage synthétique peut être produit par un acteur qui n'a pas les moyens d'un institut, et publié comme s'il en avait la légitimité.

## 2. Comment ça marche : le conditionnement

Le silicon sampling ne demande pas au modèle de « penser » à la place d'un électeur. Il lui donne un **profil** et une **question**, et il lui demande une réponse.

Le profil peut contenir l'âge, le sexe, le diplôme, la profession, la région, l'orientation politique, la religion, le revenu. Le modèle produit alors une réponse, et l'agrégation des réponses donne une distribution.

La qualité dépend de trois choses : la **fidélité algorithmique** (le modèle reproduit-il les associations observées dans les données humaines ?), la **couverture** des profils (les profils utilisés ressemblent-ils à la population ?), et la **stabilité** (le modèle donne-t-il la même réponse à la même question ?).

## 3. Ce que l'étude d'Argyle montre

L'étude de 2023 compare les réponses d'un modèle de langage conditionné sur des profils démographiques avec les réponses de vrais enquêtés. Elle montre que le modèle reproduit **certaines** distributions, notamment sur des questions politiques et sociales, et qu'il peut être « biaisé » dans un sens ou dans l'autre selon le conditionnement.

Les auteurs parlent de **fidélité algorithmique** : le modèle reproduit les associations entre profils et opinions présentes dans ses données d'entraînement. Ce n'est pas la même chose que la validité : un modèle peut reproduire une association fausse, ou une association vraie dans un contexte qui n'est plus le sien.

L'étude est importante parce qu'elle ouvre une méthode, et parce qu'elle est honnête sur ses limites. Elle ne dit pas que le modèle remplace le sondage ; elle dit qu'il peut **simuler** certains aspects, à condition de vérifier.

## 4. Ce que ça ne montre pas

Trois limites sont décisives.

**La représentativité.** Un modèle de langage est entraîné sur des textes, et les textes disponibles ne représentent pas la population. Ils sur-représentent les personnes éduquées, connectées, qui écrivent. Un profil « ouvrier de 60 ans » est donc une **construction** du modèle, pas une observation.

**La causalité.** Un modèle reproduit des corrélations, pas des comportements. Il peut dire qu'un profil vote à gauche, mais il ne dit pas pourquoi, ni ce qui le ferait changer. Or un sondage sert souvent à comprendre un **mouvement**, pas seulement une photo.

**La stabilité.** Les modèles changent, les versions changent, les prompts changent. Une distribution synthétique n'est pas reproductible de la même manière qu'un sondage, parce que le modèle n'est pas un instrument fixe.

## 5. Les risques : fabriquer de l'opinion

Le risque principal n'est pas technique, il est politique. Un sondage synthétique peut être présenté comme un sondage réel, et produire une **opinion qui n'existe pas**.

Trois scénarios sont possibles.

**Le sondage-maquette.** Un acteur produit un sondage synthétique, le publie avec une marge d'erreur, et l'utilise pour peser sur un débat. Le public ne sait pas que personne n'a été interrogé.

**La circularité.** Un média reprend un sondage synthétique, un autre média le cite, et le chiffre devient une réalité médiatique. C'est le même mécanisme que pour un sondage classique, mais sans les coûts qui limitent la production.

**La disparition du répondant.** Si les instituts remplacent une partie de leurs enquêtes par des modèles, la voix des personnes réelles disparaît de la mesure, et avec elle la possibilité de découvrir une opinion inattendue.

## 6. Ce que la profession en dit

Les instituts sont prudents. Certains testent des modèles pour des usages internes (pré-tests de questionnaires, génération d'hypothèses), et refusent de les présenter comme des sondages. D'autres vendent des « sondages IA » à des clients, sans toujours dire ce qu'ils mesurent.

Les associations professionnelles n'ont pas encore de norme spécifique. L'AAPOR a une initiative de transparence, et l'ESOMAR un code, mais ils ont été écrits pour des enquêtes auprès de personnes. Un sondage synthétique n'entre dans aucune des deux catégories.

**Le vide normatif est le vrai problème.** Une technique peut être utile et dangereuse ; ce qui décide, c'est la règle qui l'encadre. Aujourd'hui, il n'y a pas de règle.

## 7. Tableau comparatif

| Aspect | Sondage classique | Sondage synthétique |
| --- | --- | --- |
| Répondants | Personnes réelles | Profils simulés |
| Coût | Élevé | Faible |
| Délai | Jours ou semaines | Heures |
| Refus | Nombreux | Aucun |
| Représentativité | Construite et vérifiable | Construite et invérifiable |
| Traçabilité | Échantillon, méthode, notice | Modèle, version, prompt |
| Régulation | Loi, Commission, AAPOR | Aucune norme spécifique |

## 8. Ce que ce texte ne résout pas

Ce texte ne dit pas que les sondages synthétiques sont inutiles. Ils peuvent servir à tester des questionnaires, à générer des hypothèses, à simuler des scénarios que personne ne peut financer. Il ne dit pas non plus qu'ils sont toujours faux : sur certaines questions, ils reproduisent des distributions connues.

Il laisse une question ouverte, et elle est plus intéressante que la réponse. Pourquoi une société qui se méfie des sondages classiques accepterait-elle des sondages qui n'interrogent personne ? La réponse n'est pas dans la technique. Elle est dans le coût : un chiffre produit sans terrain est un chiffre qui peut être produit par n'importe qui, et c'est précisément ce qui le rend séduisant.

## Explorez dans le simulateur

Un modèle qui simule l'opinion n'est pas un modèle qui simule une politique. Le [simulateur fédéral](/simulateur-federal) permet de tester ce qu'un impôt ou une dépense changerait aux revenus, et le [simulateur municipal](/simulateur-municipal) reprend la question à l'échelle d'une ville. La note sur [le problème des sondages](/blog/probleme-sondages-elections) décrit le sondage classique, et le [catalogue des vices](/blog/catalogue-vices-sondages) donne la liste de contrôle.

> **Approfondir** : [Le problème des sondages](/blog/probleme-sondages-elections) pour la méthode classique, et [L'industrie du sondage](/blog/industrie-sondage-propriete-clients-conflits) pour la chaîne de production.

> **Pour aller plus loin** :
>
> - [Le problème des sondages](/blog/probleme-sondages-elections)
> - [Le catalogue des vices de sondage](/blog/catalogue-vices-sondages)
> - [L'industrie du sondage](/blog/industrie-sondage-propriete-clients-conflits)
> - [Le glossaire : littératie médiatique](/glossaire#media-literacy)
> - [Le simulateur fédéral](/simulateur-federal)

**Sources** : Lisa P. Argyle et al., « [Out of One, Many: Using Language Models to Simulate Human Samples](https://www.cambridge.org/core/journals/political-analysis/article/out-of-one-many-using-language-models-to-simulate-human-samples/035D7C8A55B237942FB6DBAD7CAA4E49) », *Political Analysis*, 2023 ([arXiv](https://arxiv.org/abs/2209.06899)) · AAPOR, « Transparency Initiative » · ESOMAR/ICC, code international · Loi n° 77-808 du 19 juillet 1977 ([Legifrance](https://www.legifrance.gouv.fr/loda/id/JORFTEXT000000522846)) · Asher, *Polling and the Public*, 2016 · Bon Pote, « [La vérité derrière les sondages](https://www.youtube.com/watch?v=RXmOVYeoGz4) », 2026.

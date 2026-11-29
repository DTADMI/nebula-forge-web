---
id: vote-electronique-confiance
order: 266
title: "Vote électronique : ce que la machine promet, ce que la confiance exige"
titleEn: "Electronic voting: what the machine promises, what trust requires"
excerpt: "Le vote électronique promet rapidité, accessibilité et participation. Il déplace surtout la confiance : du dépouillement public vers un logiciel privé. Ce que les expériences brésilienne, indienne, estonienne et états-unienne montrent, et ce qu'un audit vérifiable exige."
excerptEn: "Electronic voting promises speed, accessibility and participation. Above all it moves trust: from a public count to private software. What the Brazilian, Indian, Estonian and US experiences show, and what a verifiable audit requires."
category: Démocratie & Société
date: 2026-11-29
status: published
slug: vote-electronique-confiance
---

Le vote est un processus de **confiance**. On ne croit pas le résultat parce qu'un chiffre est annoncé ; on le croit parce qu'on peut le vérifier. Le vote électronique ne supprime pas cette exigence : il la déplace, du dépouillement public vers un logiciel privé.

Ce texte décrit ce que les machines promettent, ce qu'elles font réellement, et ce qu'un système vérifiable exige. Il ne prétend pas que le vote papier est parfait ; il montre que le remplacement du papier par un logiciel change la nature de la preuve.

## Le vote n'est pas qu'un bulletin

Un scrutin est une chaîne : inscription, identification, émission du bulletin, dépouillement, proclamation, contentieux. La confiance repose sur des **contrôles croisés** : les listes électorales, les bulletins, les procès-verbaux, les observateurs, les recours.

Le papier n'est pas magique. Il peut être bourré, perdu, mal compté. Mais il a une propriété décisive : il laisse une **trace physique** que des personnes peuvent compter, recompter et contester. Le vote électronique remplace cette trace par un enregistrement numérique, dont la vérification dépend de ceux qui ont conçu le système.

## Ce que le vote électronique promet

Les arguments sont réels. Le comptage est plus rapide, les résultats arrivent plus tôt, les files d'attente diminuent, les bulletins nuls sont réduits, l'accessibilité progresse pour les personnes handicapées, et la participation peut augmenter.

Les machines peuvent aussi réduire certains fraudes : bourrage d'urnes, bulletins multiples, erreurs de transcription. Dans un pays immense, le dépouillement manuel est lent et coûteux ; l'électronique peut sembler une évidence.

Le problème n'est pas la promesse. C'est la **charge de la preuve**. Un système électronique doit démontrer qu'il est correct, pas seulement affirmer qu'il l'est.

## Ce que les machines font, et ce qu'elles ne font pas

Une machine à voter enregistre un choix, puis le compte. Elle ne **vérifie** pas que le choix enregistré correspond au choix exprimé, sauf si elle produit une trace vérifiable.

Trois modèles existent.

**Le modèle de l'enregistrement électronique direct (DRE)** : l'électeur appuie sur un écran, la machine enregistre le vote, et il n'y a pas de bulletin papier. La vérification dépend du logiciel.

**Le modèle à trace papier (VVPAT)** : la machine imprime un reçu que l'électeur peut vérifier avant de le déposer. La trace permet un recomptage, mais seulement si elle est réellement conservée et recomptée.

**Le modèle du bulletin papier compté par machine** : l'électeur remplit un bulletin papier, et un scanner le compte. Le papier reste la source de vérité, et la machine accélère le comptage. C'est le modèle recommandé par plusieurs rapports, dont *Securing the Vote* (National Academies, 2018).

La différence est politique, pas technique. Dans le premier modèle, la preuve est dans le code ; dans le troisième, elle est dans le papier.

## Les risques : audit, chaîne de confiance, reproductibilité

Un système électronique concentre les risques.

**Le logiciel est invisible.** Un électeur ne peut pas lire le code, et un juge ne peut pas vérifier le comportement d'une machine sans expertise. Un logiciel propriétaire ajoute une couche de secret qui rend la contestation difficile.

**La chaîne de confiance est longue.** Fabricant, assembleur, installateur, agent électoral, technicien : chaque étape peut introduire une faille. Une seule machine compromise peut modifier un résultat sans laisser de trace.

**L'audit est difficile.** Sans trace papier, un audit ne peut pas recompter. Avec une trace papier, il faut tirer un échantillon aléatoire, comparer avec le résultat annoncé, et recommencer si l'écart dépasse un seuil. C'est ce qu'on appelle un **audit à risque limité** (risk-limiting audit, RLA).

**La reproductibilité est faible.** Deux machines du même modèle peuvent se comporter différemment selon la version du logiciel, la configuration ou la calibration. Un test qui passe une fois ne prouve pas que la machine est fiable.

**Les attaques sont documentées.** En 2006, une équipe de Princeton a montré qu'une machine Diebold AccuVote-TS pouvait être compromise par un logiciel malveillant. Le rapport n'a pas prouvé que l'élection avait été volée ; il a prouvé que la machine ne permettait pas de l'exclure.

## Les expériences : Brésil, Inde, Estonie, États-Unis

Le **Brésil** utilise des urnes électroniques depuis 1996, et le vote est entièrement électronique depuis 2000. Le système est rapide, et il a réduit certaines fraudes. Il est aussi critiqué pour l'absence de trace papier vérifiable par l'électeur, et pour la concentration du contrôle entre les mains du Tribunal supérieur électoral.

L'**Inde** utilise des machines à voter électroniques (EVM) depuis les années 1980, généralisées en 2004. Les machines sont simples, robustes, et adaptées à un pays immense. Les critiques portent sur la vérifiabilité, la traçabilité et la confiance des partis perdants.

L'**Estonie** a introduit le vote par internet en 2005. Le pays a construit une infrastructure d'identité numérique, et le vote en ligne est devenu une pratique courante. Le système est audité, mais il dépend d'une chaîne de confiance centralisée, et il ne permet pas à l'électeur de vérifier que son vote a été compté comme exprimé.

Les **États-Unis** ont connu les deux extrêmes : des machines sans trace papier, et des comtés qui ont adopté le bulletin papier scanné. Le Help America Vote Act (2002) a financé le remplacement des machines, et les rapports successifs ont recommandé le papier, les audits et la vérification.

La **Suisse** a expérimenté le vote électronique dans plusieurs cantons, puis a suspendu certains systèmes après des audits. La **Nouvelle-Galles du Sud** a utilisé iVote pour les élections locales, et le système a connu des défaillances documentées.

## Le vote en ligne : encore plus difficile

Le vote par internet ajoute des risques : le logiciel de l'électeur, le réseau, le serveur, l'authentification, la coercition.

Un ordinateur personnel peut être infecté par un logiciel qui modifie le vote avant son envoi. Le serveur peut être attaqué. L'authentification peut être usurpée. Et le vote à distance peut être exercé sous pression, dans un contexte où l'isoloir n'existe plus.

L'Estonie a répondu par une infrastructure d'identité forte et des audits. D'autres pays ont reculé. Le consensus technique est prudent : le vote en ligne peut convenir à des populations spécifiques (expatriés, personnes handicapées), mais il ne remplace pas le vote en personne sans garanties très fortes.

## Ce que les études mesurent

Les études sur le vote électronique mesurent quatre choses : la **fiabilité** (taux d'erreur, pannes), la **sécurité** (vulnérabilités, attaques), la **vérifiabilité** (trace papier, audit, preuve) et la **confiance** (perception des électeurs, acceptation des résultats).

Les travaux sur les audits à risque limité montrent qu'un échantillon aléatoire de bulletins peut détecter une fraude avec une probabilité connue. Les travaux sur la vérifiabilité de bout en bout (end-to-end verifiable) montrent qu'un système peut produire une preuve cryptographique que l'électeur peut vérifier. Les travaux sur la « software independence » (Rivest et Wack, 2006) montrent qu'un système doit rester auditable même si son logiciel est faux.

La littérature sur la confiance montre que la perception compte autant que la technique : un système parfaitement sûr mais incompréhensible peut être rejeté, et un système faillible mais transparent peut être accepté.

## Des pistes qui existent

Des cas documentés montrent qu'un vote électronique peut être plus sûr.

Le **bulletin papier scanné** conserve une trace physique, et permet un recomptage. Les **audits à risque limité** permettent de vérifier le résultat sans recompter tous les bulletins. Les **systèmes vérifiables de bout en bout** produisent des preuves cryptographiques que des observateurs peuvent contrôler. Les **tests d'intrusion** et les **programmes de divulgation** obligent les fabricants à corriger leurs failles. Les **audits citoyens** et les **observatoires** rendent la vérification publique.

Ces pistes ne sont pas des solutions miracles. Elles demandent des ressources, des compétences et une volonté politique. Elles montrent néanmoins qu'un système électronique peut être **auditable**, et que la confiance peut se construire sur des preuves plutôt que sur des promesses.

## Ce que ce texte ne résout pas

Ce texte ne fournit pas un classement des systèmes : les contextes diffèrent, et un système adapté à un pays ne l'est pas à un autre. Il ne prouve pas qu'une machine particulière a été compromise : il montre que la vérification est possible ou non. Il ne couvre pas tous les modes de scrutin : le vote postal, le vote par procuration et le vote anticipé ont leurs propres risques. Il ne dit pas quelle réforme adopter : la réponse dépend du système électoral, des ressources et de la confiance.

> **Approfondir : pourquoi le papier reste la référence**
>
> Un bulletin papier n'est pas sûr parce qu'il est en papier. Il est sûr parce qu'il peut être **recompté** par des personnes qui ne se font pas confiance. C'est la propriété qui manque aux machines sans trace : elles peuvent être correctes, mais personne ne peut le vérifier sans croire le fabricant. Un système vérifiable ne remplace pas cette propriété ; il la reproduit par d'autres moyens, et il doit le prouver.
>
> - Sur ce mécanisme : [les règles du jeu](/blog/regles-du-jeu-ordre-social-naturalise-mondes-possibles).

> **Pour aller plus loin**
>
> - [Gauche, droite, centre](/blog/gauche-droite-centre-histoire-usages) - les mots du conflit politique.
> - [Les partielles du 7 décembre](/blog/partielles-decembre-2026-centre-cout-gauche-scenarios) - ce qu'un vote change.
> - [Le guide de vote](/blog/guide-vote-partielles-federales-decembre-2026) - lire un scrutin.
> - [Le glossaire : impérialisme](/glossaire#imperialism) et [colonialisme](/glossaire#colonialism).

## Explorer dans le simulateur

Le vote électronique ne change pas seulement le comptage : il change la **participation**. Une machine accessible peut réduire les obstacles, et un système opaque peut décourager. Le [simulateur électoral](/simulateur-electoral) permet de comparer ce qu'un mode de scrutin produit sur la représentation, et ce qu'une baisse de participation produit sur les mêmes sièges.

Le coût d'un système est aussi un choix : machines, audits, formation, maintenance. Le [simulateur fédéral](/simulateur-federal) montre ce qu'un investissement dans l'accessibilité du vote produit sur la participation, et ce qu'une coupe produit sur les mêmes indicateurs.

**Sources** : National Academies of Sciences, Engineering, and Medicine, *Securing the Vote: Protecting American Democracy*, 2018, [rapport](https://nap.nationalacademies.org/catalog/25120/securing-the-vote-protecting-american-democracy) · Ariel Feldman, J. Alex Halderman et Edward Felten, « Security Analysis of the Diebold AccuVote-TS Voting Machine », 2006 · Ronald Rivest et John Wack, « On the Notion of Software Independence in Voting Systems », 2006 · Josh Benaloh, « Verifiable Secret-Ballot Elections », 1987 · Ben Adida, « Helios: Web-based Open-Audit Voting », 2008 · David Chaum et al., « Scantegrity II: End-to-End Verifiability for Optical Scan Election Systems », 2008 · Mark Lindeman et Philip Stark, « A Gentle Introduction to Risk-Limiting Audits », *IEEE Security & Privacy*, 2012 · Tribunal supérieur électoral du Brésil, [système électronique](https://www.tse.jus.br/) · Commission électorale de l'Inde, [machines à voter électroniques](https://www.eci.gov.in/) · Estonie, [i-Voting](https://www.valimised.ee/) · Help America Vote Act, 2002 · Verified Voting, [base de données des équipements](https://verifiedvoting.org/) · Brennan Center for Justice, [rapports sur l'administration électorale](https://www.brennancenter.org/).

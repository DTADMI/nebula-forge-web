# Ajax (modèle local 9B) : analyse et leçons pour Pi Studio

**Propriétaire** : Nebula Forge Studio · **Dernière mise à jour** : 2026-10-06

## Pourquoi ce document

**Ajax** est un modèle local de 9 milliards de paramètres, construit par Felix
Kjellberg (PewDiePie) pour son espace de travail auto-hébergé **Odysseus**. Le
studio s'y intéresse parce que **Pi Studio est précisément un agent de bureau
local** : la question « un petit modèle local peut-il piloter un agent à outils
(search, courriel, calendrier, fichiers) ? » est notre question.

Ce document sépare les **faits confirmés** des **déclarations**, décrit le
fonctionnement annoncé, et tire des leçons utilisables - sans recopier la
méthode telle quelle.

## Faits confirmés vs déclarations

| Élément | Statut |
| --- | --- |
| Base **Qwen3.5-9B**, ~9 Md de paramètres, licence **Apache 2.0** | confirmé (dépôt Qwen) |
| Contexte natif ~262 000 tokens, encodeur vision | confirmé (carte de modèle) |
| **Odysseus** : espace de travail (interface, mémoire, fichiers, recherche, courriel, calendrier, agents, service de modèles), licence **AGPL-3.0-or-later** | confirmé (dépôt) |
| Axe : un modèle **1B-14B** pour matériel modeste, usage d'outils fiable | déclaré par l'auteur |
| Entraînement par **GRPO** sur les tâches réussies d'Odysseus + données synthétiques | déclaré par l'auteur |
| **Ablation des refus** avec l'outil **Heretic** (ablation directionnelle) | déclaré par l'auteur |
| **Deux bannissements** du compte OpenAI pendant le développement (dont un pour « distillation ») | **non confirmé** par OpenAI ; déclaré par l'auteur |
| Les conditions d'OpenAI **interdisent** l'extraction automatisée des sorties pour développer un modèle concurrent | confirmé (contrat) |
| Licence des **poids affinés d'Ajax**, dépôt public, formats, benchmarks | **non annoncés** au 2 octobre 2026 |

Conclusion : les **briques** (Qwen 3.5, GRPO, abliteration, vLLM) sont réelles et
documentées ; l'**assemblage** Ajax reste à vérifier. Ne pas traiter la recette
annoncée comme un résultat prouvé.

## Comment ça fonctionne (techniquement)

1. **Étudiant / professeur.** On part d'un modèle **déjà entraîné** (Qwen3.5-9B)
   et on l'**affine** sur des traces d'usage. C'est de la distillation au sens
   large (apprendre d'un comportement, pas de zéro).
2. **Boucle de données.** Collecter des **traces** d'agent réussies (documents,
   courriel, notes, calendrier, recherche, appels d'outils), les transformer en
   exemples, et - quand il n'y en a pas assez - en **générer**.
3. **Renforcement (GRPO).** Optimiser le modèle sur un **signal de réussite**
   (tâche accomplie) plutôt que sur une simple imitation.
4. **Ablation des refus.** Identifier les **directions** internes associées au
   refus et modifier certains poids pour réduire les blocages, en espérant limiter
   la perte de capacités. Attention : ce n'est pas « retirer toute sécurité », et
   l'effet secondaire (« brain damage ») est reconnu par son auteur.
5. **Déploiement local.** vLLM (BF16 ~22 Go de VRAM, FP8 ~11 Go) ou llama.cpp /
   GGUF (Q4). Le **cache KV**, le contexte long et les outils **augmentent** la
   mémoire : « ça tient » n'est pas « ça tourne confortablement au contexte voulu ».

## Ce qu'on peut en tirer (pour Pi Studio)

- **Un 9B local suffit pour un agent à outils** : c'est un **objectif crédible**
  pour le mode local de Pi Studio, pas une utopie.
- **La boucle de traces est le vrai actif** : collecter nos propres traces
  d'agent (avec consentement) vaut mieux que courir après des benchmarks.
- **GRPO sur signal de réussite** : piste sérieuse pour améliorer l'usage d'outils
  sans données étiquetées massives.
- **Quantification obligatoire** : viser FP8/Q4 et documenter les besoins mémoire
  **au contexte réel**, pas au minimum théorique.
- **La licence se vérifie** : base Apache 2.0 ≠ poids affinés ouverts. Toute
  publication de notre côté doit **déclarer** licence, formats et conditions.
- **La souveraineté est le bon cadre** : un agent local réduit la dépendance à un
  fournisseur et protège la vie privée - deux priorités du studio.

## Ce qu'il ne faut PAS en tirer

- **« Sans censure = meilleur »** : l'ablation des refus est un **choix**, pas une
  vertu. Le studio applique « Ne jamais faire le mal » : contrôle utilisateur oui,
  suppression des garde-fous non.
- **Extraire les sorties d'un service propriétaire** pour entraîner un concurrent :
  c'est **contraire aux conditions** (OpenAI) et juridiquement flou. Notre voie est
  le **libre** (Apache/MIT/CC) et nos propres données.
- **Copier une recette non vérifiée** : pas de benchmarks publics, pas de release.
  On s'inspire des **briques**, on valide par nos propres mesures.

## Liste de contrôle Pi Studio

1. Cible de taille : **7-14B**, quantifié, avec un banc d'essai d'outils maison.
2. Mesurer la **mémoire au contexte cible** (pas au minimum).
3. Collecter des **traces d'agent consenties** ; documenter la provenance.
4. Essayer **GRPO** (ou SFT) sur signal de réussite, comparer.
5. Refus : **laisser le choix à l'utilisateur** dans un cadre explicite ; jamais
   retirer la sécurité par défaut.
6. Déclarer **licence et provenance** des modèles et des données.
7. Sécurité d'exploitation : service modèle en **interne**, jetons protégés,
   outils d'agent restreints (leçon du dépôt Odysseus).

## Voir aussi

- Article NFW : `distillation-ia-hypocrisie-capitaliste-imperialiste`.
- Sources : Popular AI (Ajax, 2026) ; AI Weekly (2026) ; Qwen3.5-9B (Apache 2.0) ;
  Odysseus (AGPL-3.0-or-later) ; CNBC et Reuters (affaires de distillation, 2026).

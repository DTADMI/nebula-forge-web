# Mémo - tâches à exécuter au navigateur (RAF blog)

**Propriétaire** : Nebula Forge Web · **Dernière mise à jour** : 2026-10-07

Ce mémo liste les **seules** tâches du RAF blog qui exigent un navigateur interactif. Tout le reste (contenu, parité, votes fédéraux, crosstabs CES) est automatisé.

Prérequis, une seule fois :

```bash
cd /data/git/nebula-forge/nebula-forge-web
pnpm exec playwright install chromium
```

---

## 1. Votes de l'Assemblée nationale du Québec (registre)

**Pourquoi manuel** : page ASP.NET WebForms ; le HTML brut ne contient pas la liste (postback + overlay cookies).

**Commande** :

```bash
node scripts/political-data/collect-quebec-votes.mjs --headed --debug
```

**Ce qu'il faut faire dans la fenêtre qui s'ouvre** :

1. Le script sélectionne déjà la session et retire le bandeau cookies.
2. Si la grille `#grilleResultats` affiche des **documents** (Journal des débats, feuilleton) plutôt que des **votes**, c'est que le **type de document** n'est pas le bon : dans la page, repérer le filtre **« Type de document »** de gauche, choisir la valeur qui liste les scrutins, et noter sa `value`.
3. Relancer avec ce filtre :

```bash
node scripts/political-data/collect-quebec-votes.mjs --headed --type "<valeur>" \
  > docs/technical/political-data-quebec-votes.md
```

**Vérifier** : la sortie contient des lignes avec une date de séance et un intitulé de vote pour la session **1611** (43e législature, 1re session, là où se trouvent loi 21, loi 96, loi 15).

**Si le filtre reste introuvable** : ouvrir `https://www.assnat.qc.ca/fr/travaux-parlementaires/registre-des-votes/index.html` manuellement, choisir la session, et relever l'URL d'un vote (modèle `…/registre-des-votes/{id}/index.html`) ; à défaut, les résultats de vote figurent dans le **Journal des débats** de chaque séance.

---

## 2. Procès-verbaux du conseil municipal de Montréal

**Pourquoi manuel** : page entièrement rendue en JavaScript.

**Commande** :

```bash
node scripts/political-data/collect-quebec-votes.mjs --montreal --headed \
  > docs/technical/political-data-montreal-proces-verbaux.md
```

**Vérifier** : la section « Procès-verbaux (liens détectés) » contient des liens `.pdf` ou des fiches de séance (si seuls 2 liens de navigation apparaissent, augmenter l'attente du script ou copier les liens à la main).

**Rappel de fond** : au conseil, une partie des votes est **à main levée** (non nominative). S'appuyer sur les **procès-verbaux** (résolutions, règlements) plutôt que sur un tableau nominatif.

---

## 3. Crosstabs des firmes de sondage (Léger, Pallas)

**Pourquoi manuel** : les pages agrégateurs sont rendues en JavaScript ou protégées (HTTP 403), et les crosstabs détaillés sont dans des **PDF**.

**URLs à ouvrir dans un navigateur** :

- `https://www.poliwave.com`
- `https://338canada.com/demopolls.htm`
- les pages « crosstabs » / « tableaux croisés » des maisons **Léger**, **Pallas**, **CROP**, **Nanos**.

**Ce qu'il faut extraire** : intentions de vote croisées par **âge**, **genre**, **région**, **langue**, **revenu** (Québec / Canada), avec la **date** du sondage et la **taille d'échantillon**.

**Vérifier / consigner** :

- Noter pour chaque chiffre : firme, date, échantillon, marge d'erreur.
- Comparer aux crosstabs CES 2025 déjà produits (`docs/technical/political-data-ces-2025-crosstabs.md`) : les écarts doivent s'expliquer (vote **déclaré** vs intentions, méthode, pondération).
- Ne publier un chiffre de firme que s'il est **lu dans le PDF source**, pas dans un résumé d'agrégateur (NF-RIGOR-002).

---

## 4. Après chaque collecte

```bash
cd /data/git/nebula-forge/nebula-forge-web
pnpm check:blog          # garde-fous, dont la parité FR/EN
```

Puis committer le ou les fichiers générés dans `docs/technical/`, et **relier** la donnée à la note concernée (section « Dépouillement ») plutôt que de la laisser isolée.

## Références

- `docs/technical/political-data-quebec-votes-plan.md` - mécanismes reversed et méthode.
- `docs/technical/political-data-sources.md` - inventaire complet des sources.
- `docs/technical/blog-verification-backlog.md` - registre de vérification (NF-BLOG-007).

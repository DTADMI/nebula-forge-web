# Gestion, rédaction et modération des notes de blog NFW

**Propriétaire** : darke.000 / Nebula Forge · **Dernière mise à jour** : 2026-09-17

Ce document trace l'ensemble des décisions et recommandations sur la gestion des
notes de blog de Nebula Forge Web (NFW). Il répond à deux questions : comment
gérer/rédiger/modérer les notes, et comment gérer l'engagement (likes,
commentaires) sans authentification.

## Statut global

| # | Recommandation | Phase | Statut |
| --- | --- | --- | --- |
| 1 | Migrer `lib/data.ts` vers des fichiers Markdown par note | 0 | ✅ Fait |
| 2 | Script de régénération + garde-fou de synchronisation | 0 | ✅ Fait |
| 3 | Statut `draft` / `published` + filtre au build | 0 | ✅ Fait |
| 4 | Fil RSS (alternative à la newsletter/commentaires) | 1 | ✅ Fait |
| 5 | Bouton de soutien financier volontaire | 1 | ✅ Fait |
| 6 | Outil d'authoring local-first (CMS desktop) | 2 | ✅ Fait (app web locale) |
| 7 | Likes publics | - | ❌ Rejeté |
| 8 | Commentaires sans authentification | - | ❌ Rejeté |
| 9 | Discussion via le fédiverse (Mastodon) | 2 | ⏳ Différé |

## 1. Gestion du contenu : les fichiers Markdown comme source de vérité

### Le problème résolu

Historiquement, les 76 notes vivaient dans un seul fichier `lib/data.ts` (1,4 Mo)
sous forme de template literals TypeScript. Cela rendait les diffs illisibles,
la revue difficile et la rédaction fragile (échappement des backticks, `${}`).

### La solution (Phase 0, implémentée)

- **Source de vérité** : `content/blog/<slug>.md` (corps FR + frontmatter YAML)
  et `content/blog/<slug>.en.md` (corps EN). Un fichier par note, un diff par note.
- **Frontmatter** : `id`, `order`, `title`, `titleEn`, `excerpt`, `excerptEn`,
  `category`, `date`, `status`, `slug`.
- **Génération** : `pnpm build:blog` (script `scripts/build-blog-data.mjs`)
  régénère `lib/blog-posts.generated.ts` à partir des Markdown. Le fichier
  généré est **commit** pour que `pnpm dev` et le build Vercel n'exigent aucun
  prérequis.
- **Garde-fou de synchronisation** : `pnpm check:blog` valide le Markdown et
  **échoue si `lib/blog-posts.generated.ts` est désynchronisé** de la source.

### Modération

Pas de dashboard : la modération reste **git**.

- Brouillon = `status: draft` dans le frontmatter (exclu de `getBlogPosts()`,
  donc du site, du sitemap et de la génération statique).
- Relecture = branche + pull/merge request.
- Publication = `status: published` + merge + push (déploiement Vercel).

## 2. Engagement sans authentification

NFW est un site **entièrement statique, sans login ni base de données**. Cette
contrainte est volontaire (voir `AGENTS.md`).

### Likes : rejetés

Un « like » sans identité est trivialement manipulable (pas de déduplication,
les bots gonflent le compteur). C'est une métrique de vanité sans valeur, qui
peut même discréditer le contenu. Pour mesurer l'intérêt, préférer de
l'analytics respectueux de la vie privée (Plausible ou GoatCounter auto-hébergé).

### Commentaires : rejetés pour l'instant

Sans authentification, les commentaires ouvrent la porte au spam, au
harcèlement, au discours haineux et à une charge de modération - d'autant que
le blog est politiquement assumé (marxiste, anti-impérialiste) et donc une
cible à trolls. Tout système tiers (Disqus) sacrifie la vie privée et impose
un verrou fournisseur, contraire au « Don't Do Evil ».

### Alternatives retenues

- **Fil RSS** : `app/feed.xml/route.ts` (`/feed.xml`), découverte auto via
  `alternates.types` dans `app/layout.tsx`. Distribution passive, sans login.
- **Contact direct** : le formulaire de contact et l'adresse courriel existants.
- **Newsletter** : `components/newsletter-form.tsx` existe déjà (Resend).
- **Fédiverse (Mastodon)** : le pied de page pointe déjà vers Mastodon. Une
  discussion décentralisée (réponses Mastodon affichées/linkées) est la piste
  si l'engagement conversationnel devient souhaité - sans DB ni login sur NFW.

## 3. Soutien financier volontaire (Liberapay)

**Décision : Liberapay** (dons récurrents, logiciel libre AGPL, à but non
lucratif, 0 % de commission). Ko-fi est reporté à une phase ultérieure pour les
dons ponctuels.

- **Page dédiée** : `/soutien` (titre, « pourquoi nous soutenir », bouton de don).
- **Bouton pied de page** : pointe vers `/soutien`.
- **Appel en fin d'article** : chaque note de blog se termine par un encart
  « Soutenir Nebula Forge » pointant vers `/soutien`.
- **Configuration** : `NEXT_PUBLIC_LIBERAPAY_USERNAME` (voir `.env.example`).
  Tant que le compte n'est pas créé, `/soutien` affiche une note « en cours de
  création » et renvoie vers le contact.
- **Module** : `lib/support.ts` (`getLiberapayDonateUrl`, `getLiberapayProfileUrl`).
- **Guide de création du compte** : voir `docs/technical/liberapay-account-setup.md`.

## 4. Phase 2 (implémentée) : outil d'authoring local-first

Un outil d'authoring **local** est implémenté comme une application web
localhost-only (aucun build Tauri requis, aucune dépendance nouvelle) :

```bash
pnpm author   # puis ouvrir http://127.0.0.1:8787
```

Fichier : `scripts/authoring-server.mjs`. Il offre :

1. la **liste des notes** (badge published/draft, date, nombre de mots) ;
2. l'**édition FR + EN côte à côte** avec un aperçu Markdown en direct ;
3. la **création de notes** (frontmatter : titre, catégorie, date, statut, extrait) ;
4. la **validation** (`build:blog` + `check:blog`) ;
5. la **publication** par `git add` + `git commit` (push optionnel).

Le serveur est lié à `127.0.0.1` uniquement (jamais exposé, jamais déployé).
Il réutilise la dépendance `yaml` déjà présente. Le contenu reste dans
`content/blog/*.md`, source de vérité.

### Évolution future (optionnelle)

Si un panneau intégré à **pi-studio** (agent desktop) devient souhaitable,
ce serveur peut être réutilisé tel quel : la logique (`authoring-server.mjs`)
se brancherait dans pi-studio sans changer le format de contenu.

## Références

- `AGENTS.md` (racine et NFW) : règles éditoriales NF-BLOG-001/002/003.
- `.agents/skills/blog-writing-style/SKILL.md` : procédure de rédaction.
- `docs/technical/blog-reading-architecture.md` : architecture de lecture.
- `docs/technical/blog-communication-strategies.md` : socle scientifique.

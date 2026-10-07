# Gestion, rédaction et modération des notes de blog NFW

**Propriétaire** : darke.000 / Nebula Forge · **Dernière mise à jour** : 2026-10-02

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
| 6b | Modération : recherche, filtres, git, suppression, publication par note | 2 | ✅ Fait (v2, 2026-09-21) |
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

### Phase 2bis : améliorations de modération (2026-09-21)

La première version listait toutes les notes sans filtre, ne proposait aucun
moyen de supprimer, affichait un aperçu dont le bouton n'existait pas, et
passait le message de commit à `execSync` (interprété par le shell). La
version 2 corrige et complète :

| # | Amélioration | Pourquoi |
| --- | --- | --- |
| 1 | Recherche (titre, slug, catégorie) + filtres Toutes / Brouillons / Publiées / Modifiées | Avec 70+ notes, un tri visuel de l'état de modération est indispensable |
| 2 | Indicateurs git : branche courante + badge « git » sur chaque note modifiée | Voir d'un coup d'œil ce qui reste à committer avant publication |
| 3 | Suppression d'une note (FR + EN) avec confirmation | Nettoyage des brouillons abandonnés sans passer par le terminal |
| 4 | Aperçu Markdown réellement activable (bouton) + colonne élargie | Le bouton `togglePreview()` existait mais aucun déclencheur dans l'interface |
| 5 | Publication par note (FR + EN + fichier généré), avertissement si d'autres notes sont modifiées | Évite d'embarquer des brouillons non relus dans un commit de publication |
| 6 | Garde-fou de modifications non enregistrées + `Ctrl/Cmd+S` | Empêche de perdre un article en changeant de note |
| 7 | `execFileSync` au lieu de `execSync` pour git | Un message de commit contenant `$(...)` ou des accents graves n'est plus interprété par le shell |
| 8 | Vérification de l'en-tête `Host` (127.0.0.1 / localhost) | Défense contre le DNS rebinding, en complément du bind loopback |
| 9 | `NF_AUTHOR_CONTENT_DIR` + export des helpers + `--help` | Rend le serveur testable sans toucher au contenu réel |

Tests : `tests/unit/authoring-server.test.ts` (parseFrontmatter, wordCount,
CRUD, ordre, suppression). Le serveur reste **localhost uniquement** et n'est
jamais déployé.

### Phase 2ter : création fiable, renommage et sécurité (2026-10-02)

Un audit du compagnon a révélé un **bug bloquant** : le champ slug était
`readonly` et vidé à la création, donc une nouvelle note ne pouvait jamais être
enregistrée. Le serveur ne protégeait pas non plus contre une écriture
concurrente (autre session d'agent, autre onglet, `git checkout`) ni contre une
requête intersite. Corrections et ajouts :

| # | Amélioration | Pourquoi |
| --- | --- | --- |
| 1 | Slug modifiable + généré automatiquement depuis le titre FR | Débloque la création de note ; permet aussi de **renommer** une note existante |
| 2 | Renommage du couple `<slug>.md` / `<slug>.en.md` (`previousSlug`) | Le backlog haute priorité « renommer le slug », sans écraser une note existante |
| 3 | Écriture atomique (fichier temporaire puis `rename`) + snapshot `.cache/authoring-backups/` | Un plantage ne laisse jamais un fichier tronqué (NF-SAFE-002) |
| 4 | Détection d'édition externe par hash SHA-256 (`baseFrHash` / `baseEnHash`, HTTP 409) | N'écrase plus une modification faite hors session (NF-GIT-002) |
| 5 | Garde d'`Origin` sur POST/DELETE (loopback uniquement) | Bloque une requête intersite vers le serveur local |
| 6 | Vérification du `Host` sur le **port réellement écouté** | Rend le garde-fou correct avec `NF_AUTHOR_PORT` et les tests sur port éphémère |
| 7 | Conservation des champs de frontmatter inconnus + panneau responsive à 900 px | Un ajout de champ n'est plus perdu ; l'interface reste utilisable en fenêtre étroite |
| 8 | Correction du garde-fou « modifications non enregistrées » | Ouvrir une note la marquait à tort comme modifiée |

Tests : `tests/unit/authoring-server.test.ts` couvre désormais l'**API HTTP**
(15 tests) : liste, création, renommage, suppression, refus intersite (403) et
conflit d'édition externe (409). Le serveur reste **localhost uniquement** et
n'est jamais déployé.

### Phase 2quater : workflow éditorial et publication preview/prod (2026-10-02)

L'outil couvre le cycle complet d'un CMS git-based (le standard du marché :
TinaCMS, Decap, Sveltia, Keystatic), avec **trois statuts** et **deux cibles de
publication** :

| Statut | Sur le site | Validé par `check:blog` |
| --- | --- | --- |
| `draft` | Exclu | Ignoré (brouillon) |
| `review` | Exclu | Oui (relu avant approbation) |
| `published` | Publié | Oui |

- **Preview** : commit local puis push sur une branche dédiée `preview/<slug>`
  (stable par note). L'hébergeur (Vercel) construit un deploy preview sans
  toucher à la production ; une seconde preview fast-forward la même branche.
- **Prod** : commit local puis `git push` sur la branche amont (production).
- **Diff** : `GET /api/diff?slug=` renvoie le diff git du couple FR + EN, pour
  relire avant de publier.
- **URL de preview** : définir `NFW_PREVIEW_URL_TEMPLATE` (avec `{branch}`) pour
  afficher directement l'URL, par exemple
  `https://nebula-forge-web-git-{branch}-darke.vercel.app`. Sinon l'outil affiche
  la branche et Vercel fournit l'URL dans son tableau de bord.
- **`NF_AUTHOR_GIT_ROOT`** : pointe les opérations git vers un autre dépôt
  (tests). Usage normal : non défini.

Tests : `tests/unit/authoring-server.test.ts` couvre l'API HTTP, les cibles de
publication (branche preview poussée dans un dépôt git temporaire, commit prod),
le diff et le statut `review`. `tests/unit/audit-blog-pathos.test.ts` protège
l'heuristique de registre du script d'audit.

### Phase 2quinquies : conformité visuelle NF et fin du RAF (2026-10-02)

Évaluation de l'interface contre les règles visuelles transverses
(`ux-compaction`, `visual-noise-reduction`, `responsive-data-display`,
`form-field-tooltips`, `ihm-multi-action`, NF-UX-001/002/003/005/007/008).
Manquements trouvés et corrigés :

| Règle | Manquement | Correction |
| --- | --- | --- |
| NF-UX-007 (listes) | 85 notes en défilement continu, ni pagination, ni sélecteur de taille, ni tri, ni état d'URL | Pagination + taille 6/12/24/tout, tri (ordre/date/titre/mots) + sens, retour en haut + focus, état dans l'URL |
| NF-UX-008 (couleurs) | Bleus/gris génériques, aucune distinction par statut/catégorie | Palette NF (royal-green/blue/purple/orange/auburn), couleur distincte par statut et par catégorie, survol par couleur |
| NF-UX-002 (compaction) | Toolbar à 7 boutons libellés qui déborde | Icône + libellé masqué < 1024 px, `aria-label` + `title`, cibles ≥ 38 px |
| NF-UX-005 / tooltips | Aucun tooltip de champ ou de bouton | `title` sur chaque champ, bouton et action, avec raccourci clavier |
| visual-noise-reduction | Barre d'actions secondaires toujours visible | Preview/Prod groupés, barre de lot contextuelle, divulgation progressive |
| `prefers-reduced-motion` | Aucune prise en compte | Transitions CSS annulées sous `prefers-reduced-motion` |
| ihm-multi-action | Une seule modalité, pas de lot | Sélection multiple + publication en lot, menu contextuel (clic droit), raccourcis Ctrl+S/N/E |

Fin du RAF (backlog) :

- **Recherche plein texte** dans le titre, le corps et la catégorie (`GET /api/notes?q=`, filtrage serveur).
- **Publication en lot** : sélection de plusieurs notes, puis Preview ou Prod sur la sélection (`publishGit({ slugs })`, branche `preview/batch`).
- **Insertion d'images** avec texte alternatif obligatoire (`POST /api/image` ; png/jpg/webp/gif/avif, SVG refusé, max 8 Mo) ; le Markdown est inséré au curseur.
- **Historique git par note** (`GET /api/history?slug=`).
- **Aperçu EN** (bascule FR/EN dans le panneau d'aperçu).

L'interface est passée dans un fichier dédié `scripts/authoring-editor.html`
(vrai HTML/CSS/JS, plus aucun échappement de template literal), servi tel quel
par le serveur.

Vérification : serveur local + Playwright à **320 / 768 / 1280 px** - aucun
contrôle rogné, aucun débordement significatif (1 px sous-pixel), pagination
1–6 -> 7–12, sélection multiple visible, aucune erreur console. Le test HTTP
vérifie aussi la palette, `prefers-reduced-motion`, la pagination,
`aria-multiselectable`, `aria-label` et `title`.

**Exception documentée (i18n)** : cet outil est un poste de travail local
mono-opérateur, jamais déployé ni exposé ; ses libellés restent en français et
ne passent pas par le système i18n du site, qui s'applique aux surfaces produit.
Le documenter évite une conformité fictive.

### Narration (NF-AUDIO-001)

Le lecteur de l'editeur est le **moteur partage** `lib/audio/narration-core.js`,
le meme que le lecteur public, injecte par `scripts/authoring-server.mjs`
(prefixes `export ` retires) :

- lecture **un segment a la fois** et machine a etats `idle | playing | paused`
  (l'ancien `speechSynthesis.speaking`/`paused` ne se reinitialise pas de facon
  fiable apres `pause()`/`cancel()`, le meme bogue que le blog) ;
- **surbrillance du mot lu** dans l'apercu (API CSS Custom Highlight, portage de
  `lib/audio/word-tracking.ts`, sans muter le DOM) ;
- **clic sur un mot** pour reprendre la lecture de la ;
- **raccourcis clavier** : Espace, ← →, ↑ ↓, F (suivi), L (focus), Debut, Echap ;
- **suivi du defilement** et **mode focus** (estompe le reste), commutables ;
- **minuteur de sommeil** (5/15/30 min), arret en fin de phrase ;
- **position memorisee par note** (`localStorage`) ;
- **arret automatique au changement de note** : `stopAudio()` est appele dans
  `openNote` et `newNote` avant que le slug ne change, donc la position de
  l'ancienne note est enregistree et la narration ne continue pas sur la nouvelle.

Non repris volontairement : le confort typographique (l'editeur n'est pas une
surface de lecture) et « lire la selection » (la selection sert a editer).

### Backlog (clos le 2026-10-02)

Tout le backlog initial est implémenté :

- **Export** : téléchargement Markdown (FR avec frontmatter, EN corps seul) via `GET /api/export`, et impression PDF par le navigateur (bouton Exporter, menu contextuel « Imprimer / PDF »).
- **Historique git complet** : `GET /api/history?slug=&full=1` ajoute `git log -p -3` (borné aux 3 derniers commits), en plus de l'historique court.
- **Aperçu côte à côte** : déjà une 3e colonne au-delà de 1024 px ; l'entrée de backlog était redondante.

Idées restantes, non engagées : recadrage d'images, verrouillage de note (édition exclusive), export EPUB du livre.

### Évolution future (optionnelle)

Si un panneau intégré à **pi-studio** (agent desktop) devient souhaitable,
ce serveur peut être réutilisé tel quel : la logique (`authoring-server.mjs`)
se brancherait dans pi-studio sans changer le format de contenu.

## Vérification des sources : brouillon ou réserve explicite (NF-BLOG-007)

Quand une recherche externe échoue, qu'une clé d'API manque, qu'une page est inaccessible (403, JavaScript, paywall) ou qu'un chiffre ne peut pas être ouvert à la source primaire, il n'y a que deux conduites acceptables :

1. **Mettre la note en brouillon** (`status: draft`) tant que les faits essentiels ne sont pas vérifiés ; ou
2. **Publier avec une réserve explicite** : un encadré `> **Vérification à compléter : …**` qui nomme les affirmations non vérifiées, la source secondaire utilisée et la source primaire visée.

Dans les deux cas, **créer une ligne dans `docs/technical/blog-verification-backlog.md`** (article, affirmation, source actuelle, comment vérifier, condition de clôture) et y revenir dès que la recherche redevient disponible. Une donnée non vérifiée n'est jamais présentée comme certaine (NF-RIGOR-002), et une absence de vérification est une **tâche**, pas une conclusion (NF-DATA-001).

## Références

- `AGENTS.md` (racine et NFW) : règles éditoriales NF-BLOG-001/002/003.
- `.agents/skills/blog-writing-style/SKILL.md` : procédure de rédaction.
- `docs/technical/blog-reading-architecture.md` : architecture de lecture.
- `docs/technical/blog-communication-strategies.md` : socle scientifique.

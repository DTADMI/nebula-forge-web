# Nebula Forge Digital Studio

Site vitrine de Nebula Forge Digital Studio : présentation du portefeuille de produits
(QuestHunt, Velvet Galaxy, Ascent Legacy, StoryForge, Gamehub, et les outils), des
articles, et de quelques démonstrations techniques jouables.

## Pile technique

Site **entièrement statique** : aucune base de données, aucune route d'API, aucun espace
d'administration. Le contenu change par un commit suivi d'un déploiement Vercel.

| Élément | Réalité |
| --- | --- |
| Framework | Next.js 16.3 (App Router) + React 19.3 |
| Style | Tailwind CSS v4.3 avec les jetons Nebula Forge |
| Données | **constantes TypeScript** (`lib/data.ts`, `lib/projects.ts`) |
| Courriel | Resend (formulaires contact et partenaires) |
| Analytique | Vercel Analytics + Speed Insights |
| Hébergement | Vercel, site statique |
| Gestionnaire de paquets | pnpm |
| Licence | AGPL-3.0-or-later |

## Démarrage

```bash
pnpm install
cp .env.example .env.local   # cle Resend, identifiants analytique : voir le fichier
pnpm dev
```

Aucune migration à lancer : il n'y a pas de base.

## Structure

- `app/` : routes App Router (aucune route d'API)
- `components/` : interface partagée
- `lib/` : logique pure, données statiques, noyaux testables (`lib/cartographie/`,
  `lib/souche/engine/`, `lib/souche/lab/`, `lib/simulator/`)
- `content/blog/` : **271 notes** en Markdown, chacune avec sa version anglaise (`*.en.md`), soit 542 fichiers. Aucune note sans traduction, aucune traduction orpheline : vérifié le 2026-12-01
- `e2e/` : spécifications Playwright (blog, pages, cartographie, souche)
- `docs/` : documentation technique et de méthode, index dans `docs/README.md`
- `public/` : icônes, manifeste PWA, service worker

## Vérifications

| Commande | Ce qu'elle vérifie |
| --- | --- |
| `pnpm typecheck` | TypeScript, sans émission |
| `pnpm test` | **659 tests** unitaires (79 fichiers) |
| `pnpm test:e2e` | Playwright : blog, pages, `/cartographie`, `/souche` |
| `pnpm check:blog` | la suite éditoriale complète (contenu, liens, dates, parité fr/en, sources) |
| `pnpm check:plan` | le plan d'action : chaque tâche porte son motif et son artefact |

Le hook de pre-commit exécute typecheck, tests, blog et plan : un commit ne passe pas si l'un
échoue. Il n'existe aucun mode « rapide » qui saute le typecheck.

## Pages publiques

`/`, `/about`, `/contact`, `/careers`, `/partners`, `/upcoming`, `/blog`, `/glossaire`,
`/projects`, `/sponsors`, `/soutenir`, `/code`, `/legal/*`

**Démonstrations techniques** : `/cartographie` (visualiseur relationnel), `/souche`
(moteur d'évolution, avec la démonstration du Semis et le laboratoire), `/simulateur-electoral`,
`/simulateur-federal`, `/simulateur-municipal`, `/simulator`.

## Drapeaux de fonctionnalité

**23 drapeaux** dans `lib/feature-flags.ts`. Ils contrôlent la visibilité des pages du
portefeuille et des pages optionnelles : ils ne conditionnent aucun accès, puisque le site
n'a ni compte ni abonnement. Un drapeau fermé retire une page de la navigation et de
`sitemap.xml` ; il ne cache pas un contenu payant.

## Documentation

- `docs/README.md` : index de la documentation
- `AGENTS.md` : règles d'agent et modèle d'exploitation
- `docs/technical/` : un document par sujet (cartographie, souche, blog, limites, RAF)

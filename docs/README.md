# Nebula Forge Web Documentation

## Overview

Company website (brochure site) for Nebula Forge Digital Studio, a multi-project commercialization portfolio. Fully static - no database, no API routes, no admin pages. Content changes via git commit -> Vercel deploy.

### Quick Reference

| Document | Description |
|---|---|
| `AGENTS.md` | Agent rules and operating model |
| `README.md` | Project getting-started guide |
| `lib/feature-flags.ts` | Drapeaux de fonctionnalite (23 flags, visibilite de pages seulement) |
| `lib/projects.ts` | Upcoming projects data |
| `lib/data.ts` | Blog posts and static content |
| `lib/simulator/engine.ts` | Economic redistribution simulator engine |
| `docs/technical/souche-demo.md` | Démonstration du moteur de Souche (`/souche`), copie et garde de dérive |
| `components/simulator/` | Simulator interactive UI |
| `tests/unit/lib/simulator-engine.test.ts` | Tests du simulateur (43 cas) |
| `docs/technical/cartographie-relationnelle.md` | Cahier des charges, architecture et limites du visualiseur relationnel (`/cartographie`) |
| `lib/cartographie/` | Noyau pur du visualiseur : schema, import JSON/YAML/CSV, mises en page, rendu canvas, filtres |
| `e2e/cartographie.spec.ts` | 5 cas Playwright : chargement, recherche, tableau, export, 320 px |

### Architecture

- **Framework**: Next.js 16 App Router + React 19
- **Hosting**: Vercel (static site)
- **Data**: Fully static - TypeScript constants
- **Email**: Resend - contact/partner form notifications
- **Analytics**: Vercel Analytics + Speed Insights
- **Monetization**: Google AdSense
- **Styling**: Tailwind CSS v4 with Nebula Forge design tokens
- **i18n**: React Context-based with FR default locale (Quebec French), ~270 keys

### Feature Flags

Feature flags are defined in `lib/feature-flags.ts`. Flags control visibility of portfolio projects and optional pages.

| Category | Count | Examples |
|---|---|---|
| Core | 9 | `home_page`, `about_page`, `contact_page`, `blog_page`, `dark_mode` |
| Project | 9 | `project_questhunt`, `project_storyforge`, `project_gamehub` |
| Experimental | 4 | `newsletter_signup`, `sponsors_page`, `simulator_page`, `i18n_extended_locales` |

### Pages

| Route | Type | Data Source |
|---|---|---|
| `/` | Home | Static data, feature flags |
| `/about` | Static | i18n translations |
| `/contact` | Form | Resend email |
| `/soutien` | Static | `lib/support.ts` + i18n (Liberapay donation) |
| `/careers` | Static (`force-static`) | i18n translations |
| `/partners` | Form | Resend email |
| `/upcoming` | Static | `lib/projects.ts` + feature flags |
| `/blog` | Dynamic | `lib/data.ts` (i18n locale detection) |
| `/blog/[slug]` | Dynamic + SSG | `lib/data.ts` + `generateStaticParams` |
| `/simulator` | Partial Prerender | `lib/simulator/engine.ts` + feature flag `simulator_page` |
| `/legal/terms` | Static (`force-static`) | Hardcoded legal text |
| `/legal/privacy` | Static (`force-static`) | Hardcoded legal text |
| `/legal/cookies` | Static (`force-static`) | Hardcoded legal text |

### Simulator

The economic redistribution simulator (`/simulator`) lets users explore wealth redistribution scenarios for Quebec and Canada using real 2026 data (Statistics Canada, PBO, Revenu Quebec, CRA).

- **Engine**: `lib/simulator/engine.ts` - 37 configurable parameters
- **UI**: `components/simulator/simulator-client.tsx` - progressive disclosure (overview/expert modes)
- **i18n**: 104 translation keys in EN and FR
- **Tests**: 43 unit tests in `tests/unit/lib/simulator-engine.test.ts`
- **Blog post**: `/blog/simulateur-redistribution-quebec-canada-2026`
- **Documentation**: `docs/simulator-analysis.md`

### Blog & Content Strategy

The NFW blog publishes editorial notes (economy, politics, health, housing, democracy) written with a **truthful and objective but explicitly not neutral** stance (Marxist, materialist, anti-imperialist, decolonial). Blog content lives in `content/blog/*.md` (one Markdown file per note, FR + `.en.md`), regenerated into `lib/blog-posts.generated.ts` by `pnpm build:blog`.

| Document | Purpose |
|---|---|
| `docs/technical/blog-communication-strategies.md` | Evidence-based communication patterns (10 patterns, cognitive psychology / neurobiology, with DOIs) |
| `docs/technical/blog-reading-architecture.md` | Novice-friendly visual structure, typography, responsive reading formats, and publication checklist |
| `docs/technical/blog-content-management.md` | Content management, moderation, engagement (no likes/comments), RSS, and support button decisions |
| `docs/technical/french-content-quality.md` | French accent and special-character rules: corruption classes, the `check:blog` guard, and repair procedure |
| `docs/technical/blog-posture-audit.md` | Editorial posture audit: debunk pattern, materialist/anti-imperialist/decolonial vocabulary, world-and-ages example diversity (`audit-blog-stance.mjs`) |
| `docs/technical/blog-conformance-2026-10-18.md` | Full-corpus conformance pass (fond and forme): guards run, gaps fixed, durable guards wired into `check:blog`, and open items |
| `.agents/skills/blog-writing-style/SKILL.md` | Operational skill for writing/revising/auditing blog posts |
| `AGENTS.md` (NF-BLOG-001/002) | Hard rules: every post uses >=1 pattern, hook, sources, FR+EN, no neutral-both-sides |

### Deployment

```bash
pnpm install
pnpm build
```

Content changes follow this workflow:
1. Edit or add `content/blog/<slug>.md` (+ `<slug>.en.md`)
2. Run `pnpm build:blog` then `pnpm check:blog` (regenerates + validates)
3. Commit and push to Forgejo (`git push forgejo main`)
4. Woodpecker CI (`.woodpecker.yml`) runs `pnpm check:blog` and `pnpm typecheck`, then deploys the prebuilt app to Vercel (production on `main`, preview otherwise). The GitHub workflows are disabled (`.github/workflows/*.disabled`).

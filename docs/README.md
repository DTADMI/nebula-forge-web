# Nebula Forge Web Documentation

## Overview

Company website (brochure site) for Nebula Forge Digital Studio, a multi-project commercialization portfolio. Fully static - no database, no API routes, no admin pages. Content changes via git commit -> Vercel deploy.

### Quick Reference

| Document | Description |
|---|---|
| `AGENTS.md` | Agent rules and operating model |
| `README.md` | Project getting-started guide |
| `libfile:///feature-flags.ts` | Feature flag system (22 flags) |
| `libfile:///projects.ts` | Upcoming projects data |
| `libfile:///data.ts` | Blog posts and static content |
| `libfile:///simulator/engine.ts` | Economic redistribution simulator engine |
| `componentsfile:///simulator/` | Simulator interactive UI |
| `testsfile:///unit/lib/simulator-engine.test.ts` | Simulator unit tests (43 cases) |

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

Feature flags are defined in `libfile:///feature-flags.ts`. Flags control visibility of portfolio projects and optional pages.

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
| `/careers` | Static (`force-static`) | i18n translations |
| `/partners` | Form | Resend email |
| `/upcoming` | Static | `libfile:///projects.ts` + feature flags |
| `/blog` | Dynamic | `libfile:///data.ts` (i18n locale detection) |
| `/blog/[slug]` | Dynamic + SSG | `libfile:///data.ts` + `generateStaticParams` |
| `/simulator` | Partial Prerender | `libfile:///simulator/engine.ts` + feature flag `simulator_page` |
| `/legal/terms` | Static (`force-static`) | Hardcoded legal text |
| `/legal/privacy` | Static (`force-static`) | Hardcoded legal text |
| `/legal/cookies` | Static (`force-static`) | Hardcoded legal text |

### Simulator

The economic redistribution simulator (`/simulator`) lets users explore wealth redistribution scenarios for Quebec and Canada using real 2026 data (Statistics Canada, PBO, Revenu Quebec, CRA).

- **Engine**: `libfile:///simulator/engine.ts` - 37 configurable parameters
- **UI**: `componentsfile:///simulator/simulator-client.tsx` - progressive disclosure (overview/expert modes)
- **i18n**: 104 translation keys in EN and FR
- **Tests**: 43 unit tests in `testsfile:///unit/lib/simulator-engine.test.ts`
- **Blog post**: `/blog/simulateur-redistribution-quebec-canada-2026`
- **Documentation**: `docsfile:///simulator-analysis.md`

### Deployment

```bash
pnpm install
pnpm build
```

Content changes follow this workflow:
1. Edit the relevant TypeScript file
2. Commit and push to GitHub
3. Vercel auto-deploys (`vercel-deploy.yml` workflow triggered on CI success)
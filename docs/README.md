# Nebula Forge Web Documentation

## Overview

Company website (brochure site) for Nebula Forge Digital Studio, a multi-project commercialization portfolio. Static-first, no database, no API routes, no admin pages.

### Quick Reference

| Document | Description |
|---|---|
| `AGENTS.md` | Agent rules and operating model |
| `README.md` | Project getting-started guide |
| `lib/feature-flags.ts` | Feature flag system reference |

### Architecture

- **Framework**: Next.js 16 App Router + React 19
- **Hosting**: Vercel (static brochure site)
- **Analytics**: Vercel Analytics + Speed Insights
- **Monetization**: Google AdSense
- **Styling**: Tailwind CSS v4 with Nebula Forge design tokens
- **i18n**: React Context-based with FR default locale (Quebec French)

### Feature Flags

Feature flags are defined in `lib/feature-flags.ts`. Flags control visibility of portfolio projects and optional pages on the homepage.

| Category | Count | Examples |
|---|---|---|
| Core | 8 | `home_page`, `about_page`, `contact_page`, `careers_page` |
| Project | 6 | `project_questhunt`, `project_storyforge`, `project_librakeeper` |
| Experimental | 2 | `newsletter_signup`, `sponsors_page` |

### Pages

| Route | Type | Flag |
|---|---|---|
| `/` | Home | none |
| `/about` | Static | none |
| `/contact` | Form | none |
| `/careers` | Info | `careers_page` |
| `/partners` | Form | `partners_page` |
| `/upcoming` | Listing | `upcoming_page` + per-project flags |
| `/blog` | Listing | `blog_page` |
| `/blog/[slug]` | Detail | none |
| `/legal/terms` | Static | none |
| `/legal/privacy` | Static | none |
| `/legal/cookies` | Static | none |

### Security

- CSP headers via `next.config.mjs` (Vercel + AdSense)
- TLS enforced via Vercel
- No database, no API routes, no admin surface

### Deployment

```bash
pnpm install --ignore-workspace
pnpm build
```

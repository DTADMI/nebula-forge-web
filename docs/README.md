# Nebula Forge Web Documentation

## Overview

Company website (brochure site) for Nebula Forge Digital Studio, a multi-project commercialization portfolio. Fully static — no database, no API routes, no admin pages. Content changes via git commit → Vercel deploy.

### Quick Reference

| Document | Description |
|---|---|
| `AGENTS.md` | Agent rules and operating model |
| `README.md` | Project getting-started guide |
| `lib/feature-flags.ts` | Feature flag system (19 flags) |
| `lib/projects.ts` | Upcoming projects data |
| `lib/data.ts` | Blog posts and static content |
| `lib/email.ts` | Resend email sending for contact/partner forms |

### Architecture

- **Framework**: Next.js 16 App Router + React 19
- **Hosting**: Vercel (static site)
- **Data**: Fully static — TypeScript constants
- **Email**: Resend — contact/partner form notifications
- **Analytics**: Vercel Analytics + Speed Insights
- **Monetization**: Google AdSense
- **Styling**: Tailwind CSS v4 with Nebula Forge design tokens
- **i18n**: React Context-based with FR default locale (Quebec French), ~170 keys

### Feature Flags

Feature flags are defined in `lib/feature-flags.ts`. Flags control visibility of portfolio projects and optional pages.

| Category | Count | Examples |
|---|---|---|
| Core | 9 | `home_page`, `about_page`, `contact_page`, `blog_page`, `dark_mode` |
| Project | 7 | `project_questhunt`, `project_storyforge`, `project_gamehub` |
| Experimental | 3 | `newsletter_signup`, `sponsors_page`, `i18n_extended_locales` |

### Pages

| Route | Type | Data Source |
|---|---|---|
| `/` | Home | Static data, feature flags |
| `/about` | Static | i18n translations |
| `/contact` | Form | Resend email |
| `/careers` | Static (`force-static`) | i18n translations |
| `/partners` | Form | Resend email |
| `/upcoming` | Static | `lib/projects.ts` + feature flags |
| `/blog` | Dynamic | `lib/data.ts` (i18n locale detection) |
| `/blog/[slug]` | Dynamic + SSG | `lib/data.ts` + `generateStaticParams` |
| `/legal/terms` | Static (`force-static`) | Hardcoded legal text |
| `/legal/privacy` | Static (`force-static`) | Hardcoded legal text |
| `/legal/cookies` | Static (`force-static`) | Hardcoded legal text |

### Security

- CSP headers via `next.config.mjs` (Vercel + AdSense)
- TLS enforced via Vercel
- No database — zero API attack surface
- Honeypot anti-spam on all forms
- Rate limiting on contact/partner server actions

### Data Flow

```
┌──────────────┐    ┌───────────────┐    ┌───────────────┐
│ lib/data.ts  │    │ lib/projects.ts│    │ lib/feature-  │
│ (blog posts) │    │ (products)     │    │ flags.ts      │
└──────┬───────┘    └───────┬───────┘    └───────┬───────┘
       │                    │                    │
       └────────────────────┼────────────────────┘
                            │
              ┌─────────────┼─────────────┐
              ▼             ▼             ▼
         /blog/*       /upcoming      / (home)
         (SSG+         (client)       (client)
          dynamic)

┌──────────────┐
│ lib/email.ts │────── Resend API ──────► nebula.forge.digital
│ (Resend)     │                          .studio@gmail.com
└──────────────┘
       ▲              ▲
       │              │
  /contact        /partners
  (form)          (form)
```

### Deployment

```bash
pnpm install
pnpm build
```

Content changes follow this workflow:
1. Edit the relevant TypeScript file (e.g., `lib/data.ts` for blog posts, `lib/projects.ts` for portfolio)
2. Commit and push to GitHub
3. Vercel auto-deploys the new build

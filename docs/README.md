# Nebula Forge Web Documentation

## Overview

Company website for Nebula Forge Digital Studio — a multi-project commercialization portfolio.

### Quick Reference

| Document | Description |
|---|---|
| `AGENTS.md` | Agent rules and operating model |
| `README.md` | Project getting-started guide |
| `lib/feature-flags.ts` | Feature flag system reference |
| `types/database.ts` | Database schema types |
| `supabase/001_initial_schema.sql` | Initial database migration |

### Architecture

- **Framework**: Next.js 16 App Router + React 19
- **Database**: Supabase (PostgreSQL + Auth)
- **Caching**: Upstash Redis (with in-memory fallback)
- **Hosting**: Vercel
- **Styling**: Tailwind CSS v4 with Nebula Forge design tokens

### Feature Flags

All features are gated behind feature flags in `lib/feature-flags.ts`. Toggle via `/admin/feature-flags`.

| Category | Count | Examples |
|---|---|---|
| Core | 8 | home_page, about_page, contact_page, careers_page |
| Project | 6 | project_questhunt, project_storyforge, project_librakeeper |
| Admin | 5 | admin_dashboard, admin_cms, admin_settings |
| Experimental | 2 | newsletter_signup, sponsors_page |

### Pages

| Route | Type | Flag |
|---|---|---|
| `/` | Home | — |
| `/about` | Static | — |
| `/contact` | Form | — |
| `/careers` | Info | `careers_page` |
| `/partners` | Form | `partners_page` |
| `/upcoming` | Dynamic | `upcoming_page` + per-project flags |
| `/blog` | Listing | `blog_page` |
| `/blog/[slug]` | Detail | — |
| `/legal/terms` | Static | — |
| `/legal/privacy` | Static | — |
| `/legal/cookies` | Static | — |
| `/admin` | Dashboard | `admin_dashboard` |

### Security

- CSP headers via `next.config.mjs`
- Admin route protection via middleware (Supabase session + role check)
- Rate limiting on `/api/*` and `/admin/*`
- Honeypot anti-spam on all forms
- TLS enforced via Vercel

### Deployment

```bash
pnpm install
pnpm build
# Deploy via Vercel Git integration or CLI
```

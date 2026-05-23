# Nebula Forge Web Documentation

## Overview

Company website for Nebula Forge Digital Studio, a multi-project commercialization portfolio.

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

All features are gated behind feature flags in `lib/feature-flags.ts`. Toggle them from `/admin/feature-flags`.

| Category | Count | Examples |
|---|---|---|
| Core | 8 | `home_page`, `about_page`, `contact_page`, `careers_page` |
| Project | 6 | `project_questhunt`, `project_storyforge`, `project_librakeeper` |
| Admin | 5 | `admin_dashboard`, `admin_cms`, `admin_settings` |
| Experimental | 2 | `newsletter_signup`, `sponsors_page` |

### Pages

| Route | Type | Flag |
|---|---|---|
| `/` | Home | none |
| `/about` | Static | none |
| `/contact` | Form | none |
| `/careers` | Info | `careers_page` |
| `/partners` | Form | `partners_page` |
| `/upcoming` | Dynamic | `upcoming_page` + per-project flags |
| `/blog` | Listing | `blog_page` |
| `/blog/[slug]` | Detail | none |
| `/legal/terms` | Static | none |
| `/legal/privacy` | Static | none |
| `/legal/cookies` | Static | none |
| `/admin` | Dashboard | `admin_dashboard` |

### Admin Guard Coverage

| Route | Guard Requirement | Status |
|---|---|---|
| `/admin` | Authenticated Supabase session + `profiles.role = admin` | Enforced |
| `/admin/feature-flags` | Authenticated Supabase session + `profiles.role = admin` | Enforced |
| `/admin/upcoming` | Authenticated Supabase session + `profiles.role = admin` | Enforced |
| `/admin/cms` | Authenticated Supabase session + `profiles.role = admin` | Enforced |
| `/admin/inquiries/contact` | Authenticated Supabase session + `profiles.role = admin` | Enforced |
| `/admin/inquiries/partners` | Authenticated Supabase session + `profiles.role = admin` | Enforced |
| `/admin/settings` | Authenticated Supabase session + `profiles.role = admin` | Enforced |
| `/admin/analytics` | Authenticated Supabase session + `profiles.role = admin` | Enforced |
| `/api/admin/*` | Authenticated Supabase session + `profiles.role = admin` | Enforced |
| `/api/settings` | Authenticated Supabase session + `profiles.role = admin` | Enforced |
| `POST /api/feature-flags` | Authenticated Supabase session + `profiles.role = admin` | Enforced |

### Admin Provisioning

| Step | Action |
|---|---|
| 1 | Create the auth user in the Supabase dashboard under Authentication |
| 2 | Run `select public.provision_admin_profile(p_email := 'admin@example.com');` in Supabase SQL editor, or pass `p_user_id` directly |
| 3 | The function upserts `public.profiles` with `role = 'admin'`; new auth users also get a default `profiles` row automatically via trigger |

### Security

- CSP headers via `next.config.mjs`
- Admin route protection via middleware and route-level server checks
- Rate limiting on `/api/*` and `/admin/*`
- Honeypot anti-spam on all forms
- TLS enforced via Vercel

### Deployment

```bash
pnpm install
pnpm build
```

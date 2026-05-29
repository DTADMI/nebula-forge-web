# Nebula Forge Web Documentation

## Overview

Company website (brochure site) for Nebula Forge Digital Studio, a multi-project commercialization portfolio. Supabase-backed CMS with hardcoded fallback for all content. Admin dashboard at `/admin`.

### Quick Reference

| Document | Description |
|---|---|
| `AGENTS.md` | Agent rules and operating model |
| `README.md` | Project getting-started guide |
| `lib/feature-flags.ts` | Feature flag system reference |
| `lib/data.ts` | CMS data fetching (Supabase with fallback) |
| `lib/email.ts` | Email notifications (Resend) |
| `supabase/001_initial_schema.sql` | Database schema and seed data |

### Architecture

- **Framework**: Next.js 16 App Router + React 19
- **Hosting**: Vercel (static + ISR)
- **Database**: Supabase (PostgreSQL) — CMS for projects, blog, contacts
- **Email**: Resend — contact/partner form notifications
- **Analytics**: Vercel Analytics + Speed Insights
- **Monetization**: Google AdSense
- **Styling**: Tailwind CSS v4 with Nebula Forge design tokens
- **i18n**: React Context-based with FR default locale (Quebec French), 154 keys

### Feature Flags

Feature flags are defined in `lib/feature-flags.ts`. Flags control visibility of portfolio projects and optional pages.

| Category | Count | Examples |
|---|---|---|
| Core | 9 | `home_page`, `about_page`, `contact_page`, `blog_page`, `dark_mode` |
| Project | 7 | `project_questhunt`, `project_storyforge`, `project_gamehub` |
| Experimental | 3 | `newsletter_signup`, `sponsors_page`, `i18n_extended_locales` |

### Pages

| Route | Type | Data Source | Flag |
|---|---|---|---|
| `/` | Home | Client, feature flags | `home_page` |
| `/about` | Static | i18n | none |
| `/contact` | Form | Email (Resend) | `contact_page` |
| `/careers` | Static | i18n | `careers_page` |
| `/partners` | Form | Email (Resend) | `partners_page` |
| `/upcoming` | Listing | Supabase + fallback | `upcoming_page` + per-project |
| `/blog` | ISR (1h) | Supabase + fallback | `blog_page` |
| `/blog/[slug]` | ISR (1h) | Supabase + fallback | none |
| `/legal/terms` | Static | i18n | none |
| `/legal/privacy` | Static | i18n | none |
| `/legal/cookies` | Static | i18n | none |
| `/admin` | Dashboard | Supabase | Supabase Auth |
| `/admin/login` | Login | Supabase Auth | none |
| `/admin/projects` | CMS | Supabase | Supabase Auth |
| `/admin/blog` | CMS | Supabase | Supabase Auth |
| `/admin/flags` | Viewer | In-memory | Supabase Auth |

### Security

- CSP headers via `next.config.mjs` (Vercel, AdSense, Supabase)
- Admin routes protected by Supabase Auth + role check via middleware
- No public signup — admin accounts provisioned via Supabase dashboard
- TLS enforced via Vercel
- Honeypot anti-spam on all forms
- Rate limiting on contact/partner server actions

### Data Flow

```
                     ┌─────────────┐
                     │   Supabase   │
                     │  (PostgreSQL) │
                     └──────┬──────┘
                            │
              ┌─────────────┼─────────────┐
              ▼             ▼             ▼
         projects      blog_posts    profiles
              │             │             │
              └──────┬──────┘             │
                     ▼                    ▼
              ┌─────────────┐    ┌──────────────┐
              │  lib/data.ts │    │  middleware   │
              │ (React.cache)│    │ (admin auth)  │
              └──────┬──────┘    └──────────────┘
                     │
         ┌───────────┼───────────┐
         ▼           ▼           ▼
    /upcoming     /blog      /blog/[slug]
    (client)    (server)     (server)
```

### Deployment

```bash
pnpm install
# Copy .env.example to .env.local and fill in keys
pnpm build
```

### Database Migrations

```bash
# Apply migration (requires psql connected to Supabase)
psql < supabase/001_initial_schema.sql

# Rollback
psql < supabase/001_initial_schema.rollback.sql
```

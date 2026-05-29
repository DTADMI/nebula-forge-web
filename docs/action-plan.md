# Nebula Forge Web — Action Plan

> Landing page and product portfolio site for Nebula Forge Digital Studio.

**Last Updated**: May 29, 2026

---

## Legend

| Icon | Meaning |
|------|---------|
| ✅ | Done |
| 🟡 | In Progress |
| 🔜 | Next |
| 🗂️ | Backlog |

---

## Objective

Present the Nebula Forge Digital Studio brand, showcase the product portfolio (QuestHunt, Velvet Galaxy, StoryForge, etc.), and serve as the primary public-facing company website. Built with Next.js 16, Tailwind CSS v4, Supabase, and i18n system.

```
nebula-forge-web/
├── app/              ← Next.js App Router pages
│   └── admin/        ← Admin dashboard, login, projects, blog, flags
├── components/       ← Layout, theme, home, admin components
├── lib/              ← Feature flags, i18n, projects, Supabase clients, data, email
├── supabase/         ← Database migrations
├── types/            ← TypeScript type definitions
├── tests/            ← Vitest unit tests
├── e2e/              ← Playwright e2e tests
└── docs/             ← Technical documentation
```

---

## Completed

### Foundation

- [x] Next.js 16 App Router with TypeScript, Tailwind CSS v4
- [x] Supabase (Auth, DB) for admin content management
- [x] i18n system (Context pattern, EN/FR, 154 keys)
- [x] Feature flags system (19 flags, `lib/feature-flags.ts`)
- [x] Admin dashboard with auth gating (no public signup)
- [x] Responsive mobile-first layout (320px+)
- [x] Dynamic metadata for SEO
- [x] PWA support and manifest
- [x] Vercel Analytics + Speed Insights
- [x] PPR (incremental Partial Prerendering)
- [x] Contact/partner form email notifications (Resend)
- [x] CMS-driven projects via Supabase with hardcoded fallback
- [x] CMS-driven blog posts via Supabase with hardcoded fallback
- [x] `generateStaticParams` for blog posts
- [x] `React.cache()` on data-fetching functions

### Pages

- [x] Landing page (home, portfolio showcase)
- [x] Projects page (upcoming products grid, CMS-backed)
- [x] About page
- [x] Contact page (email notification)
- [x] Careers page (hiring paused)
- [x] Partners page (email notification)
- [x] Blog listing (CMS-backed, i18n)
- [x] Blog detail (CMS-backed, i18n, react-markdown)
- [x] Legal pages (terms, privacy, cookies)
- [x] 404 / error pages
- [x] Admin login (hidden, direct URL only)
- [x] Admin dashboard (stats overview)
- [x] Admin projects management (visibility toggle)
- [x] Admin feature flags viewer
- [x] Admin blog posts list

### Testing

- [x] Vitest unit tests (components, i18n, feature flags)
- [x] Playwright e2e tests (home, projects, admin auth)
- [x] Pre-commit hooks (lint, typecheck, test, build)
- [x] CI workflow (GitHub Actions)

---

## In Progress

- 🟡 Portfolio project detail pages with live demo links
- 🟡 Blog post editor (create/edit in admin)

---

## Planned

- 🔜 Email newsletter integration
- 🔜 Vercel V0 theme builder integration
- 🔜 Product case study pages with metrics

---

## 2026-05-29 Implementation Status

### Architecture
- Context-based i18n system (matches cross-project pattern): `lib/i18n/config.ts`, `provider.tsx`, `server.ts`, `server-provider.tsx`, `translations/en.ts` + `fr.ts`
- Default locale: `fr` (Quebec French)
- i18n parity: EN=154, FR=154 keys (fully synced)
- Supabase-backed data layer with hardcoded fallback: `lib/data.ts`
- Email notifications via Resend: `lib/email.ts`
- Admin auth via Supabase Auth + middleware: `middleware.ts`
- Admin routes at `/admin/*`: dashboard, projects, blog, flags, login

### Fixes Applied
- Contact form now sends email via Resend to nebula.forge.digital.studio@gmail.com
- Partner form now sends email via Resend to nebula.forge.digital.studio@gmail.com
- Upcoming projects page fetches from Supabase (falls back to hardcoded defaults)
- Blog pages fetch from Supabase (fall back to hardcoded defaults)
- Blog pages use i18n translations (no hardcoded English)
- Contact and partner forms use i18n translations
- `types/` directory populated with shared type definitions
- Performance: PPR enabled, `React.cache()` on data fetchers, `generateStaticParams` for blog

### Features Implemented
- Public landing page with portfolio showcase
- Admin dashboard (login, projects, flags, blog management)
- Responsive mobile-first layout (320px+)
- Dynamic SEO metadata
- PWA support

### Tests Added
- Vitest unit tests for components, i18n, feature flags
- Playwright e2e tests for home, projects, admin auth
- CI lint, typecheck, test, build passes green

### Flags Enabled
- 17 of 19 feature flags active
- 2 experimental flags disabled: `newsletter_signup`, `sponsors_page`

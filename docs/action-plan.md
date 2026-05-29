# Nebula Forge Web — Action Plan

> Landing page and product portfolio site for Nebula Forge Digital Studio.

**Last Updated**: May 28, 2026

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
├── components/       ← Layout, theme, home, admin components
├── lib/              ← Feature flags, i18n, projects, Supabase clients
├── scripts/          ← Agent support and build scripts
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
- [x] i18n system (Context pattern, EN/FR, 146 keys)
- [x] Feature flags system (17 flags, `lib/feature-flags.ts`)
- [x] Admin dashboard with auth gating (no public signup)
- [x] Responsive mobile-first layout (320px+)
- [x] Dynamic metadata for SEO
- [x] PWA support and manifest
- [x] Vercel Analytics + Speed Insights

### Pages

- [x] Landing page (home, portfolio showcase)
- [x] Projects page (upcoming products grid)
- [x] About page
- [x] Contact page
- [x] 404 / error pages
- [x] Admin login (hidden, direct URL only)
- [x] Admin dashboard
- [x] Admin projects management
- [x] Admin feature flags management

### Testing

- [x] Vitest unit tests (components, i18n, feature flags)
- [x] Playwright e2e tests (home, projects, admin auth)
- [x] Pre-commit hooks (lint, typecheck, test, build)
- [x] CI workflow (GitHub Actions)

---

## In Progress

- 🟡 Portfolio project detail pages with live demo links
- 🟡 Blog section for studio news and product announcements

---

## Planned

- 🔜 Email newsletter integration
- 🔜 Vercel V0 theme builder integration
- 🔜 Product case study pages with metrics

---

## 2026-05-28 Implementation Status

### Architecture
- Context-based i18n system (matches cross-project pattern): `lib/i18n/config.ts`, `provider.tsx`, `server.ts`, `server-provider.tsx`, `translations/en.ts` + `fr.ts`
- Default locale: `fr` (Quebec French)
- i18n parity: EN=146, FR=146 keys (fully synced)

### Fixes Applied
- i18n system created with cross-project Context pattern
- Feature flag system established (17 flags)
- Admin gating via Supabase Auth + role check

### Features Implemented
- Public landing page with portfolio showcase
- Admin dashboard (login, projects, flags, content management)
- Responsive mobile-first layout (320px+)
- Dynamic SEO metadata
- PWA support

### Tests Added
- Vitest unit tests for components, i18n, feature flags
- Playwright e2e tests for home, projects, admin auth
- CI lint, typecheck, test, build passes green

### Flags Enabled
- All 17 feature flags active for portfolio management

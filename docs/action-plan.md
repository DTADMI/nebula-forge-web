# Nebula Forge Web - Action Plan

> Landing page and product portfolio site for Nebula Forge Digital Studio.

**Last Updated**: 2026-10-02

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

Present the Nebula Forge Digital Studio brand, showcase the product portfolio (QuestHunt, Velvet Galaxy, StoryForge, etc.), and serve as the primary public-facing company website. Built with Next.js 16, Tailwind CSS v4, and i18n system. Fully static - no database, no admin, no CMS.

```
nebula-forge-web/
├── app/              ← Next.js App Router pages
├── components/       ← Layout, theme, home components
├── lib/              ← Feature flags, i18n, projects, data, email, validators
├── types/            ← TypeScript type definitions (barrel from lib/)
├── tests/            ← Vitest unit tests
├── e2e/              ← Playwright e2e tests
└── docs/             ← Technical documentation
```

---

## Completed

### Foundation

- [x] Next.js 16 App Router with TypeScript, Tailwind CSS v4
- [x] i18n system (Context pattern, EN/FR, ~170 keys, full parity)
- [x] Feature flags system (19 flags, `lib/feature-flags.ts`)
- [x] Static-first architecture - no database, zero infrastructure costs
- [x] Responsive mobile-first layout (320px+)
- [x] Dynamic metadata for SEO
- [x] PWA support and manifest
- [x] Vercel Analytics + Speed Insights
- [x] Contact/partner form email notifications (Resend)
- [x] `generateStaticParams` for blog posts
- [x] EN/FR i18n on all public pages (zero hardcoded English)

### Pages

- [x] Landing page (home, portfolio showcase with 10 products)
- [x] Projects page (upcoming products grid from `lib/projects.ts`)
- [x] About page (i18n)
- [x] Contact page (Resend email notification, i18n)
- [x] Careers page (i18n, `force-static`)
- [x] Partners page (Resend email notification, i18n)
- [x] Blog listing (i18n, locale-aware date formatting)
- [x] Blog detail (i18n, react-markdown, `generateStaticParams`)
- [x] Legal pages (terms, privacy, cookies - i18n, `force-static`)
- [x] Sponsors page (i18n, tier system, feature-flag gated)
- [x] 404 / error pages (i18n on all segment error boundaries)
- [x] Loading spinners (i18n on all segment loading states)

### Testing

- [x] Vitest unit tests (components, i18n, feature flags - 35 tests)
- [x] Playwright e2e tests (home, projects, blog)
- [x] Pre-commit hooks (lint, typecheck, test, build)
- [x] CI workflow (GitHub Actions)

---

## In Progress

_(aucun chantier en cours)_

## Planned

_(aucune entrée planifiée)_

## Decisions

- **2026-10-02 - removing "Product case study pages with metrics".** The line first appeared
  as a placeholder (commit `fe5aa98`, 29 May 2026) and was promoted to "In Progress" during the
  static pivot (commit `651b1c6`, same day), replacing "Blog post editor (create/edit in admin)"
  which was dropped with the admin surface. It never named the metrics, their source, or an
  acceptance criterion. Frozen impact figures are not sourceable from this static repo and would
  go stale (EC-001, EC-017). Reintroduce only with a specification and a data source.
- **2026-10-02 - removing "Vercel V0 theme builder integration".** Introduced in the same
  placeholder action-plan (`fe5aa98`) and mentioned nowhere else in the repo: `git log -S`
  "Vercel V0" returns only that commit. It named no spec, no user problem and no artifact, so no
  agent could execute it without inventing the requirement. This was the second occurrence of
  EC-017, so the rule is now enforced mechanically: `scripts/check-action-plan.mjs` rejects any
  open plan item that does not reference an artifact (`docs/...`) or a link.

## Done after this plan was written

- ✅ Portfolio project detail pages (`app/projects/[slug]/page.tsx`) with `generateStaticParams`, `revalidate=3600`, EN/FR i18n (`projectDetail.*` keys), status/category/features/technologies display, and navigation from `/upcoming` cards
- ✅ Newsletter Resend integration (`app/actions/subscribe-newsletter.ts`, `lib/email.ts` `subscribeNewsletter` - the form was no longer a mock)
- ✅ Local authoring tool for blog notes (`pnpm author`, localhost only, never deployed - see `docs/technical/blog-content-management.md`). This is not a site CMS: the public site stays fully static with no database, no admin route and no API route.

---

## 2026-05-29 Implementation Status

### Architecture
- Context-based i18n system (cross-project pattern): `lib/i18n/`
- Default locale: `fr` (Quebec French)
- EN/FR full parity (~170 keys each)
- Fully static data: `lib/data.ts`, `lib/projects.ts`
- Email via Resend: `lib/email.ts`
- Feature flags: 19 total, 17 active, 2 experimental disabled

### Features
- [x] Public landing page with portfolio showcase (10 products including Glyph Weaver, QuestHunt Mobile, Collectometal, ClaimCompass)
- [x] Contact/partner forms → Resend email to nebula.forge.digital.studio@gmail.com
- [x] Responsive mobile-first layout (320px+)
- [x] Dynamic SEO metadata, PWA support
- [x] Segment-level error boundaries and loading states (all i18n)
- [x] Dynamic HTML lang attribute based on locale
- [x] Sitemap with blog post URLs and /careers
- [x] robots.txt disallows crawler access to non-existent paths
- [x] Sponsors page with tiers (platinum, gold, silver, community partner)
- [x] Newsletter signup component on home page (Resend-ready mock)
- [x] Legal pages fully i18n'd (terms, privacy, cookies - EN/FR)
- [x] Feature flags documentation (`docs/technical/feature-flags-testing.md`)
- [x] Three new projects added: QuestHunt Mobile, Collectometal, ClaimCompass

### Flags
- 21 of 21 feature flags active
- 0 experimental disabled

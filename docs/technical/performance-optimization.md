# Performance Optimization — Nebula Forge Web

## SSR Strategy

| Page | Strategy | Notes |
|------|----------|-------|
| `/` (Home) | Client | Client component, feature-flag filtered |
| `/about` | Client | Static content via i18n |
| `/contact` | Client | Form with server action (Resend email) |
| `/partners` | Client | Form with server action (Resend email) |
| `/careers` | `force-static` | Fully pre-rendered, static content via i18n |
| `/upcoming` | Client | Static data from `lib/data.ts` |
| `/blog` | Dynamic | i18n via `getServerTranslations` (locale detection) |
| `/blog/[slug]` | Dynamic + SSG | `generateStaticParams` for known slugs |
| `/legal/*` | `force-static` | Fully pre-rendered static pages |

## Caching Layers

### ISR (Incremental Static Regeneration)

This is a fully static site. No ISR `revalidate` exports — pages are either `force-static` (pre-rendered at build) or dynamic (server-rendered for i18n locale detection). Content changes require a redeploy via git push → Vercel.

### Static Params Generation

`app/blog/[slug]/page.tsx` exports `generateStaticParams` from `lib/data.ts` to pre-build all known blog post routes at build time.

## Bundle Optimization

- `optimizePackageImports`: `lucide-react`, `date-fns` — tree-shake icon and date imports
- `sharp` installed for production image optimization

## CSP & Security Headers

- CSP restricts scripts, styles, fonts, images, connect-src to known domains
- HSTS with preload, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy all set
- No database — zero API attack surface

## Cost Optimization

- **No infrastructure costs**: Zero database, zero third-party services beyond Resend (email) and Vercel (hosting)
- **Static build**: Most pages are pre-rendered at build time, no runtime database queries
- **Vercel preview builds**: Consider adding `ignoreCommand` to skip builds for docs-only changes

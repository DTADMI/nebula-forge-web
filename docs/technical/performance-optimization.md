<!-- CLUSTER-C CANONICAL: NF-root rules. Project-specific delta below. -->
> **Canonical rules/process**: `../../../docs/technical/performance-optimization.md` (NF root). This doc keeps project-specific values/catalog only.
# Performance Optimization - Nebula Forge Web

## SSR Strategy

NFW is a fully static site. No database, no server-side rendering for content pages. The only dynamic pages are blog routes (for i18n locale detection via `getServerTranslations`).

| Page | Strategy | Notes |
|------|----------|-------|
| `/` (Home) | Client | Static data, feature-flag filtered |
| `/about` | Client | Static content via i18n |
| `/contact` | Client | Form with server action (Resend email) |
| `/partners` | Client | Form with server action (Resend email) |
| `/careers` | `force-static` | Fully pre-rendered, i18n |
| `/upcoming` | Client | Static data from `lib/projects.ts` |
| `/blog` | Dynamic | i18n via `getServerTranslations` (locale detection) |
| `/blog/[slug]` | Dynamic + SSG | `generateStaticParams` for known slugs |
| `/legal/*` | `force-static` | Fully pre-rendered legal text |

## Static Params Generation

`app/blog/[slug]/page.tsx` exports `generateStaticParams` from `lib/data.ts` to pre-build all known blog post routes at build time.

## Bundle Optimization

- `optimizePackageImports`: `lucide-react`, `date-fns` - tree-shake icon and date imports
- `sharp` installed for production image optimization

## CSP & Security Headers

- CSP restricts scripts, styles, fonts, images, connect-src to known domains
- HSTS with preload, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy
- **No database - zero API attack surface beyond Resend email sending**

## Cost Optimization

- **Zero infrastructure costs**: No database, no third-party services beyond Resend (email) and Vercel (hosting)
- **Static build**: Most pages pre-rendered at build time; blog pages rendered on-demand with CDN caching
- **Preview builds**: Consider adding `ignoreCommand` in `vercel.json` to skip builds for docs-only and metadata-only changes

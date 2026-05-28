# AGENTS.md

## Purpose

- Keep repo-loaded agent instructions short, stable, and enforceable.
- Use this file for hard repo rules only.
- Put procedural workflows in skills, runtime automation in hooks, and external system access in MCP/plugins.
- Read root `AGENTS.md` at the repo root for cross-project governance rules.
- Don't Do Evil. Never Do Evil.

## Operating Model

| Layer | Location | Use It For | Do Not Put Here |
| --- | --- | --- | --- |
| Rules | `AGENTS.md` | Stable repo policy, safety constraints, required guardrails | Long step-by-step playbooks, external integration setup |
| Hooks | `.codex/hooks.json`, `.githooks/pre-commit` | Automated reminders and enforced validation entrypoints | Product rules that need human judgment |
| Skills | `.agents/skills/` | Repeatable workflows that require repo-specific procedure | Global policy, generic shell preferences |
| MCP / Plugins | `plugins/nebulaforge-integrations/`, `.agents/plugins/marketplace.json` | External system access and integration metadata | Repo policy or authoring standards |

## Quick Start

1. `docs/README.md` — Documentation index
2. `lib/feature-flags.ts` — Feature flag system and defaults
3. `lib/projects.ts` — Upcoming projects data
4. `types/database.ts` — Database schema types

## Repository Map

- `app/` Next.js App Router pages and API routes
- `components/` shared UI components (layout, theme, home, admin)
- `lib/` shared logic: feature flags, projects, supabase clients, utils
- `scripts/` agent support and build scripts
- `supabase/` database migrations and config
- `types/` TypeScript type definitions

## Hard Rules

### Search And Shell

- Use `rg` first and by default for repo search.
- Scope searches and avoid heavy folders: `node_modules`, `.next`, `.qodo`, `.idea`.
- Never use `Get-ChildItem -Recurse | Select-String` for repo content search.
- Use `pnpm`/`pnpx` rather than `npm`/`npx` for all package management and script execution.

### Performance

- Public content pages must export `revalidate` with a value appropriate to the content change rate.
- Dynamic routes serving public content should implement `generateStaticParams` for high-traffic entries.
- Use `React.cache()` to deduplicate expensive data-fetching functions called from multiple components in the same render tree.
- Enable Partial Prerendering (`experimental.ppr: 'incremental'`) and set stale times (`experimental.staleTimes`) in `next.config.mjs`.
- Configure `experimental.optimizePackageImports` for Radix UI, lucide-react, and date-fns.
- Pages with list data must paginate; never return unbounded result sets.
- Never remove `cache()` wrappers from shared data-fetching functions.
- Never downgrade a page from static/ISR to `force-dynamic` without documenting the reason.

### Change Safety

- Do not remove or overwrite user changes in a dirty worktree unless explicitly asked.
- Avoid editing generated output or `.next/`.
- Keep new features behind feature flags, controllable from the admin dashboard.
- All growth ideas and projects must be feature-flag gated.

### Product, UX, And Content

- Keep UI responsive and mobile-first; validate at `320px` minimum.
- Use the Nebula Forge color palette (royal-green, royal-blue, purple, royal-orange, auburn) as primary brand colors.
- The company website presents Nebula Forge Digital Studio and its product portfolio.
- QuestHunt is the flagship product; link to it prominently.

### Security And Privacy

- Do not log or expose secrets from `.env`, `.env.local`, or other environment files.
- Admin access is restricted to `/admin` routes protected by Supabase Auth + role check.
- No public signup/login — admin accounts are provisioned via Supabase dashboard only.
- Rate limiting is enforced via middleware on `/api/*` and `/admin/*` routes.
- All forms include honeypot anti-spam fields.

### Feature Flags

- Feature flags are defined in `lib/feature-flags.ts`.
- UI and API enforcement must be kept in sync.
- All projects on the upcoming page must be individually feature-flag gated.
- Use `isFeatureEnabled()` for all flag checks.

### Supabase

- Migrations live in `supabase/`.
- Every new table must enable RLS with explicit policies.
- Admin client uses `SUPABASE_SERVICE_ROLE_KEY`.
- Profiles table must have a `role` column for admin authorization.

## Project Architecture

- **Framework**: Next.js 16 (App Router) + React 19
- **Styling**: Tailwind CSS v4 with Nebula Forge design tokens
- **Database**: Supabase (PostgreSQL)
- **Caching**: Upstash Redis (optional, with in-memory fallback)
- **Hosting**: Vercel
- **Analytics**: Vercel Analytics + Speed Insights
- **Package Manager**: pnpm

## Admin Auth Design

The admin login flow is intentionally hidden from public navigation:
1. No login/signup button exists anywhere on the public site
2. The login page is only accessible by navigating directly to `/admin/login`
3. Middleware checks all `/admin/*` routes for valid Supabase session + admin role
4. Unauthenticated users are redirected to `/admin/login`
5. Non-admin users are signed out and redirected
6. Admin accounts are created only via Supabase dashboard


### Encoding & Special Character Handling

- French accented characters (e, e, e, o, c, etc.) are used throughout translations,
  and content. They must NOT be corrupted, replaced, or mangled.
- **JSONB text replacement**: Use `jsonb_set(content, '{text}', to_jsonb(replace(content->>'text', old, new)))`
  for plain-text replacements. Never use `regexp_replace(content::text, ...)` when the
  pattern contains Unicode characters â€” the JSONB `::text` cast escapes Unicode.
- **PowerShell piping**: Never pipe SQL containing accented characters directly to
  `docker exec -i psql`. Write to a temp UTF-8 file, copy to container, then execute
  with `-f` flag.
- **File encoding**: Use .NET methods for reliable UTF-8 without BOM:
  `[System.IO.File]::WriteAllText(path, content, [Text.Encoding]::UTF8)`.
- **Line endings**: SQL, shell script, and TypeScript files must use LF line endings.
  `.ps1` files use CRLF. See `.gitattributes` at the project root.
- **Verification**: Run `scripts/check-encoding.ps1` to scan for encoding issues.
  Run `scripts/fix-encoding.ps1 all` to repair them.
- When writing new seed data or migration SQL that includes French text, refer to
  `docs/technical/encoding-reference.md` and the `encoding-handling` skill.

## Skills To Use

- `feature-flag-management`: toggle and configure feature flags
- `project-management`: manage upcoming projects and their visibility
- `cms-management`: update page content via admin dashboard

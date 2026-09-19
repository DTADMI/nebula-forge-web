# i18n Status - Nebula Forge Web

## Architecture

Context-based i18n (cross-project pattern):

| Layer | File | Purpose |
|-------|------|---------|
| Config | `lib/i18n/config.ts` | Locale type, default locale, supported locales, cookie/storage keys |
| Server Resolver | `lib/i18n/server.ts` | Server-side locale resolution + `getServerTranslations` |
| Server Bridge | `lib/i18n/server-provider.tsx` | Async RSC that bridges server resolution to client provider |
| Client Provider | `lib/i18n/provider.tsx` | React Context with `useI18n()` / `useTranslation()` hooks |
| Barrel Export | `lib/i18n/index.ts` | Public API surface |
| Types | `lib/i18n/translations/types.ts` | Full typed interface - Common, Nav, Home, Partners, Contact, About, Footer, Errors, Blog, Careers |
| EN | `lib/i18n/translations/en.ts` | ~170 keys |
| FR | `lib/i18n/translations/fr.ts` | ~170 keys (Quebec French, fully synced) |

## Key Count

| Locale | Keys | Status |
|--------|------|--------|
| EN | ~170 | Baseline |
| FR | ~170 | Fully synced |

FR key parity is complete.

## Default Locale

- Default: `fr` (Quebec French) - respects Quebec language laws.
- English is the fallback when user explicitly selects it or Accept-Language contains no supported locale.

## Locale Resolution

1. Cookie: `nebula-forge-locale`
2. Accept-Language header (normalizes `fr-CA` → `fr`)
3. Default: `fr`

Client-side re-resolution from `localStorage` → `navigator.languages` → default `fr`.

## Quebec French Compliance

- "courriel" used for email
- "connexion" used for login (no login pages in public site, but translation key exists)
- All French content uses Quebec conventions
- **0 hardcoded English strings** in any public-facing UI

## Translation Sections

| Section | Keys | Description |
|---------|------|-------------|
| `common` | 25 | App name, buttons, status, labels, forms, UI strings |
| `nav` | 13 | Navigation links |
| `home` | 23 | Hero, portfolio, values, CTA |
| `partners` | 17 | Partner page content |
| `contact` | 9 | Contact page content |
| `about` | 24 | About page content, team, location |
| `footer` | 9 | Footer links and copyright |
| `errors` | 6 | Error/404 page strings |
| `blog` | 7 | Blog page strings |
| `careers` | 11 | Careers page content |

## Enforcement

- CI must fail on new hardcoded English strings.
- Pre-commit hooks include i18n lint checks.
- All user-visible strings resolve through the i18n system.

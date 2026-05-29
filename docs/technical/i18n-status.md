# Nebula Forge Web — i18n Status Audit

**Audit Date**: 2026-05-28

## Approach

| Aspect | Value |
|--------|-------|
| Pattern | Cross-project Context pattern |
| Config | `lib/i18n/config.ts` |
| Provider | `lib/i18n/provider.tsx` (React Context) |
| Server | `lib/i18n/server.ts` + `server-provider.tsx` |
| Translation format | TypeScript modules (`lib/i18n/translations/*.ts`) |
| Locale resolution | Cookie → Accept-Language → default `fr` |

## Locale Configuration

| Setting | Value |
|---------|-------|
| Default locale | `fr` (correct) |
| Supported locales | en, fr |
| Cookie name | `nebulaforge-locale` |
| Storage key | `nebulaforge-locale` |

## Translation Key Counts

| Locale | Keys | Status |
|--------|------|--------|
| EN | 146 | Baseline |
| FR | 146 | Fully synced |

## Quebec French Conventions

| Convention | Count | Notes |
|------------|-------|-------|
| "connexion" (vs "login") | 0 occurrences | Missing — but no login pages for public |
| "courriel" (vs "email") | 1 occurrence | Low |
| "mot de passe" (vs "password") | 0 occurrences | Missing — but no login pages for public |
| "login"/"Log in" in FR | 0 | Clean |
| "email" in FR | 0 | Clean |
| "password" in FR | 0 | Clean |
| Hardcoded `t('en', ...)` | 0 | Clean |

## Missing Keys / Issues

- FR key parity is complete (146/146)
- Key count is relatively low (146) — appropriate for a landing page / portfolio site
- Quebec French conventions are present but limited (1 courriel, 0 connexion)
- The site has no public login/signup, so auth-related FR vocabulary is not needed

## Assessment

- Architecture matches the cross-project Context pattern
- Default locale `fr` is correct
- FR key parity is complete
- Quebec French conventions are present but limited due to minimal auth/account content
- Site is primarily a landing/portfolio page, so i18n scope is appropriately scoped
- No hardcoded English locale argument calls
- As more content pages are added (blog, case studies), ensure FR parity is maintained

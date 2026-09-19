<!-- CLUSTER-C CANONICAL: NF-root rules. Project-specific delta below. -->
> **Canonical rules/process**: `../../../docs/technical/feature-flags-testing.md` (NF root). This doc keeps project-specific values/catalog only.
# Feature Flags Testing - Nebula Forge Web

> Testing guidelines and procedures for the feature flag system.

## Flag Inventory

| Flag ID | Category | Default | Page/Feature |
|---|---|---|---|
| `home_page` | core | enabled | Home page |
| `about_page` | core | enabled | About page |
| `contact_page` | core | enabled | Contact page |
| `careers_page` | core | enabled | Careers page |
| `partners_page` | core | enabled | Partners page |
| `blog_page` | core | enabled | Blog listing + detail |
| `upcoming_page` | core | enabled | Upcoming projects page |
| `dark_mode` | core | enabled | Dark theme toggle |
| `project_questhunt` | project | enabled | QuestHunt in portfolio |
| `project_storyforge` | project | enabled | StoryForge in portfolio |
| `project_librakeeper` | project | enabled | LibraKeeper in portfolio |
| `project_velvetgalaxy` | project | enabled | VelvetGalaxy in portfolio |
| `project_glyphweaver` | project | enabled | Glyph Weaver in portfolio |
| `project_ascentlegacy` | project | enabled | AscentLegacy in portfolio |
| `project_gamehub` | project | enabled | GameHub in portfolio |
| `project_questhuntmobile` | project | enabled | QuestHunt Mobile in portfolio |
| `project_collectometal` | project | enabled | Collectometal in portfolio |
| `project_claimcompass` | project | enabled | ClaimCompass in portfolio |
| `i18n_extended_locales` | experimental | disabled | ES/DE/PT language support |
| `newsletter_signup` | experimental | disabled | Newsletter signup panel |
| `sponsors_page` | experimental | disabled | Sponsors page |

## Testing Procedures

### Unit Tests

```bash
pnpm test -- tests/unit/lib/feature-flags.test.ts
```

Coverage:
- Default flag count matches expected
- Required core flags present
- Flag ID normalization (whitespace → underscores, lowercase)
- Alias resolution (e.g., `hiring_portal` → `careers_page`)
- Unknown flags return `false`
- Disabled flags return `false` regardless of value

### E2E Tests

```bash
pnpm test:e2e -- e2e/pages.spec.ts
```

### Manual Testing

1. **Verify flag gating on upcoming page**: All projects listed in `lib/projects.ts` must be individually gated behind their `project_*` flag.
2. **Verify portfolio on home page**: Products in `components/home/home-page-client.tsx` must respect their `flagId` field.
3. **Verify nav links**: Links with `flag` property must hide when flag is disabled.
4. **Verify disabled features**: `newsletter_signup` and `sponsors_page` are disabled by default - the newsletter form should not appear on home page, and `/sponsors` should show a "not found" state.
5. **Toggle test**: Set `enabled: true` on experimental flags in `lib/feature-flags.ts` to test the UI before enabling in production.

### Adding a New Flag

1. Add entry to `DEFAULT_FEATURE_FLAGS` in `lib/feature-flags.ts`
2. Use `isFeatureEnabled()` for server checks or `useFeatureFlags().check()` for client checks
3. Update this document's flag inventory table
4. Update `tests/unit/lib/feature-flags.test.ts` count assertion
5. Run `pnpm test` to verify

### Removing a Flag

1. Remove the entry from `DEFAULT_FEATURE_FLAGS`
2. Remove all `check()` calls and conditional rendering
3. Update this document
4. Update test count assertion
5. Run `pnpm check` to verify no breakage

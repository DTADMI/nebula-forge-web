# Phase 01: Glossary system + GlossaryTooltip component

> **Status: complete.** The `[ ]` boxes below are the original test plan, not a live
> tracker. Delivery is recorded in `overview.md` (*Status: complete - All 17 phases
> delivered + 2 bonus phases*).

**Depends on:** None - can start immediately
**Files touched:** 3-4

## What to build

A reusable glossary system that powers inline tooltips across the entire simulator. Every economic, philosophical, and conceptual term used in sliders, KPI cards, graphs, and blog content gets a hoverable/tappable definition.

## Changes

- `lib/simulator/glossary.ts` - Glossary data structure: `GlossaryTerm { id, term, definition (short 1-2 lines for tooltip), category, seeAlso[], sources[] }`. Export as `GLOSSARY` Map. Categories: `economics`, `taxation`, `inequality`, `communism`, `ecology`, `immigration`, `labor`. ~80 terms covering: Gini coefficient, Lorenz curve, Laffer curve, capital flight, wealth tax, UBI/universal basic income, decile, percentile, progressive/regressive taxation, purchasing power parity, GDP, nationalization, expropriation, cooperative, market socialism, democratic planning, participatory economics, land reform, food sovereignty, water commons, energy grid, fossil fuel phaseout, green new deal, degrowth, data commons, ethical AI, tied work permit, modern slavery, TFWP, etc.

- `components/ui/glossary-tooltip.tsx` - Reusable `<GlossaryTooltip term="gini">` component. Renders the child content (text or element) with a dotted underline. On desktop hover: shows a popover/tooltip with the definition. On mobile: shows on tap (using a state toggle + click handler). Tooltip content: term name (bold), short definition, optional "En savoir plus →" link to glossary page. Uses `useI18n()` for term translations. Falls back gracefully if term not found in glossary.

- `app/glossaire/page.tsx` - Full glossary index page. Alphabetical listing of all terms grouped by category. Each term shows its full definition + sources. Search/filter input. Links back to simulator.

- `lib/i18n/translations/types.ts` - Add `glossaryTooltip` and `glossaryPage` translation sections to type definitions.

## Test cases

- [ ] GlossaryTooltip renders term with dotted underline
- [ ] GlossaryTooltip shows definition on hover (desktop)
- [ ] GlossaryTooltip shows definition on tap (mobile)
- [ ] GlossaryTooltip gracefully handles unknown terms (renders children without tooltip)
- [ ] Glossary page renders all terms grouped by category
- [ ] Glossary page search/filter works

## Verification

- Component renders in isolation (no console errors)
- TypeScript compilation passes
- Tooltip appears within viewport bounds (no overflow)
- Mobile: tap shows, tap outside dismisses
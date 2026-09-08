# Plan: Simulator v4 — Complete Overhaul

**Owner:** Darker <NF>
**Created:** 2026-07-21
**Updated:** 2026-07-24
**Status:** complete — All 17 phases delivered + 2 bonus phases

## Scope

### In scope
1. **Communism Spectrum** — Replace binary scenarios with a continuous spectrum of economic models with pilotable sliders (market socialism → democratic planning → participatory economics → full collectivization)
2. **Glossary System** — Reusable glossary with inline definitions for all economic/philosophical/conceptual terms (~90 terms)
3. **Tooltip System** — Desktop+mobile hover/tap tooltips on every KPI, slider, graph, control, with glossary links
4. **IHM/Ergonomics Overhaul** — Apply QuestHunt rules: responsive-accessibility, player-surface-compaction, brand-copy-localization, mobile-first
5. **Visual Differentiation** — Color gradients, distinct visual identities per section, badge colors, enhanced data visualization
6. **Public Services Nationalization** (13 levers) — Railways, transit, hospitals, housing construction, social housing, agriculture, water, energy grid, ecological transition, ethical AI & data commons
7. **Immigration Simulator** — Positive contribution, reduction consequences, debunk myths
8. **Worker Exploitation** — TFWP tied-work-permit, structural solutions via UBI/job sharing
9. **Digital Sovereignty & Tech Independence** — Model 85% US cloud dependency, simulate sovereign digital infrastructure (Crown corp data centers, Gaia-X/SCS, local hosting, public code repos), interprovincial tech partnerships, non-alignment
10. **Interprovincial Partnerships** — Resource sharing, trade barrier reduction, energy corridors, fiscal federalism, labor mobility
11. **Compactness** — Progressive disclosure, tabs, accordions, redirects

### Out of scope
- Backend/API changes (simulator is fully client-side)
- Database schema changes
- Deployment infrastructure
- Mobile native app

## Constraints
- Must remain fully client-side (no server components for the simulator engine)
- Must not break existing test suite (43 tests)
- Must respect NF i18n system (EN+FR keys, Quebec French default)
- Must be feature-flag gated (`simulator_page`)
- Must pass pre-commit: lint, typecheck, test, build
- Glossary tooltips must work on mobile (tap/long-press) and desktop (hover)

## Design Decisions

1. **Spectrum instead of scenarios**: Replace 6 preset scenarios with a configurable spectrum from ultra-capitalist → fully socialized, keeping presets as convenient bookmarks
2. **Glossary as static data**: `lib/simulator/glossary.ts` with term definitions (~90 terms), tooltipable inline
3. **Tooltip via reusable component**: `<GlossaryTooltip term="gini">` works on hover (desktop) and tap (mobile)
4. **Nationalized services as toggles with degree sliders**: Each public service has a toggle + 0-100% slider
5. **Immigration as a new module**: `lib/simulator/immigration.ts`
6. **Worker conditions as a new module**: `lib/simulator/worker-conditions.ts`
7. **Agriculture + Ecology as integrated modules**: `lib/simulator/agriculture.ts` + `lib/simulator/ecology.ts`
8. **Digital sovereignty as a new module**: `lib/simulator/digital-sovereignty.ts` modeling Canada's 85% US cloud dependency, simulating investment in sovereign infrastructure (Crown corp data centers, open-source Gaia-X/SCS stacks, local hosting, public code repositories), with interprovincial tech partnership levers
9. **Interprovincial partnerships**: `lib/simulator/interprovincial.ts`
10. **Modular engine architecture**: Each domain is a pure-function module, combined in `simulate()`

## Alternatives Considered
- **Separate simulator pages**: Rejected — single unified simulator is more powerful
- **Server-side computation**: Rejected — would add latency, reduce interactivity
- **Third-party chart library**: Rejected — pure SVG keeps bundle small

## Verification Strategy
- All 43 existing simulator tests must pass
- New tests for every new module
- Mobile responsive at 320px, tooltips work on touch, no scroll overflow
- Pre-commit gate: lint + typecheck + test + build

## Research Sources
- Statistics Canada, PBO Canada, Revenu Québec, CRA
- Amnesty International — TFWP report (2025)
- UN Special Rapporteur — contemporary forms of slavery
- World Inequality Lab — Public Ownership vs Privatisation
- FAO — Food sovereignty case studies (Cuba, Nicaragua, Brazil, Venezuela, Bolivia)
- China South-North Water Transfer Project — ecological planning
- Data-Owning Democracy (SAGE Journals) — ethical AI
- Mastini, Kallis, Hickel — Green New Deal Without Growth
- Public Rail Now — Economic case for public rail
- Canadian Shield Institute — Sovereign Compute Options for Canada
- Gaia-X/SCS — European sovereign cloud architecture
- ThinkOn Sovereign VPC, TELUS Sovereign AI Factory Rimouski
- CFIB — interprovincial trade barriers

## Phases (17 total)

| # | Phase | Files | Est. | Status |
|---|-------|-------|------|--------|
| 01 | Glossary system + &lt;GlossaryTooltip&gt; component | 3-4 | Medium | ✅ Complete |
| 02 | Glossary i18n keys EN+FR (~100 terms) | 2 | Large | ✅ Complete |
| 03 | Tooltips on all existing KPI cards, sliders, graphs | 1-2 | Medium | ✅ Complete |
| 04 | Communism spectrum sliders + new engine parameters | 2-3 | Large | ✅ Complete |
| 05 | Nationalized public services engine module (13 services) | 3-4 | Large | ✅ Complete |
| 06 | Public services UI (toggles, sliders, impact visualization) | 2-3 | Large | ✅ Complete |
| 07 | Immigration debunking module (engine + UI) | 2-3 | Large | ✅ Complete |
| 08 | Worker exploitation & modern slavery module (engine + UI) | 2-3 | Large | ✅ Complete |
| 09 | Agriculture & food sovereignty module (engine + UI) | 2-3 | Large | ✅ Complete |
| 10 | Ecology & green transition module (energy, water, ethical AI) | 2-3 | Large | ✅ Complete |
| 11 | Digital sovereignty & tech independence module | 2-3 | Large | ✅ Complete |
| 12 | Interprovincial partnerships module | 2-3 | Large | ✅ Complete |
| 13 | Visual upgrades: colors, gradients, graphs | 2-3 | Medium | ✅ Complete |
| 14 | IHM/accessibility/compliance audit + fixes | 2-3 | Large | ✅ Complete |
| 15 | Blog post update with all new features | 1-2 | Small | ✅ Complete |
| 16 | Tests for all new modules | 3-4 | Large | ✅ Complete (128 tests) |
| 17 | Final polish, lint, typecheck, build, deploy | 0 (validation) | Medium | ✅ Complete |
| 18 | Crime & precarity + Linguistic diversity | 4-5 | Large | ✅ Complete (bonus) |
| 19 | Media concentration & democracy | 2-3 | Large | ✅ Complete (bonus) |
| 20 | Organized crime module (4-phase, risk model) | 4-5 | Large | ✅ Complete (bonus) |
| 21 | Restorative justice + prison cost savings | 2-3 | Medium | ✅ Complete (bonus) |
| 22 | Inheritance/succession tax simulation | 2-3 | Medium | ✅ Complete (bonus) |
| 23 | Spectrum↔nationalizations bidirectional binding | 1 | Small | ✅ Complete (bonus) |
| 24 | Effects comparison panel (sim vs baseline) | 1 | Small | ✅ Complete (bonus) |
| 25 | Mobile-responsive audit + gradient headers | 2 | Medium | ✅ Complete (bonus) |
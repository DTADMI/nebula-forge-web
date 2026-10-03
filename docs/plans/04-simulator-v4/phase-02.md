# Phase 02: Glossary i18n keys EN+FR

> **Status: complete.** The `[ ]` boxes below are the original test plan, not a live
> tracker. Delivery is recorded in `overview.md` (*Status: complete - All 17 phases
> delivered + 2 bonus phases*).

**Depends on:** Phase 01
**Files touched:** 2

## What to build

Translate all ~80 glossary terms into both English and French. This is the largest i18n batch in the project (~160 translation entries). Each term has: `term` (the word), `shortDef` (1-2 lines for tooltip), `fullDef` (2-4 lines for glossary page), `seeAlso` (related term IDs).

## Changes

- `lib/i18n/translations/en.ts` - Add `glossary` section with all ~80 terms in English. Structure: `glossary.terms.<termId>.term` / `.shortDef` / `.fullDef` / `.seeAlso`

- `lib/i18n/translations/fr.ts` - Same structure in Quebec French. Must match EN keys exactly.

### Term categories and key terms to translate

**Economics (15 terms):** Gini coefficient, Lorenz curve, GDP, purchasing power, inflation, decile, percentile, median, mean/average, aggregate demand, supply side, multiplier effect, elasticity, equilibrium, externality

**Taxation (12 terms):** progressive tax, regressive tax, marginal rate, effective rate, tax base, tax haven, capital gains, corporate tax, wealth tax, inheritance tax, exit tax, sales tax/VAT

**Inequality (8 terms):** wealth inequality, income inequality, intergenerational wealth, social mobility, poverty line, poverty rate, top 1%/0.1%, wealth concentration

**Communism & Alternatives (12 terms):** market socialism, democratic planning, participatory economics, worker cooperative, collectivization, nationalization, expropriation, commons, usufruct, mutual aid, solidarity economy, degrowth

**Public Services (10 terms):** universal basic services, public ownership, privatization, re-municipalization, social housing, public transit, single-payer healthcare, public utility, infrastructure, procurement

**Ecology (8 terms):** green new deal, just transition, fossil fuel phaseout, carbon budget, water commons, agroecology, food sovereignty, circular economy

**Immigration (8 terms):** TFWP, tied work permit, migration surplus, remittance, brain drain/gain, family reunification, refugee, asylum

**Labor (7 terms):** labor exploitation, modern slavery, job sharing, work-time reduction, union density, collective bargaining, workplace democracy

## Test cases

- [ ] EN glossary has all ~80 terms with no missing keys
- [ ] FR glossary matches EN key-for-key
- [ ] All definitions use Quebec French conventions (courriel, connexion, etc.)
- [ ] No term references a non-existent `seeAlso` target

## Verification

- `pnpm typecheck` passes (translation types match)
- i18n guardrail does not flag missing keys
- Manual spot-check: 10 random FR terms are in Quebec French
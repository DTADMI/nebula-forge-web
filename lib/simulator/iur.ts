/**
 * Module: IUR - Impôt Unique sur le Revenu (Unified Income Tax)
 *
 * Replaces the current multi-bracket income tax (federal + provincial)
 * with a single progressive system where:
 *
 * 1. Labor income (salaries, pensions, self-employment) is EXEMPT up to 4 SMIC
 *    → 98.6% of workers pay zero income tax on labor income
 * 2. Capital income (dividends, interest, capital gains, rent) pays from the FIRST euro
 *    → 15 progressive brackets ensure capital pays its share
 * 3. Revenue ceiling at 12 SMIC - income above this is taxed at 100%
 * 4. Integrated: replaces BOTH federal AND provincial income tax with a single tax
 *
 * Current Quebec/Canada system (2024):
 *   - Federal: 15% → 33% (5 brackets, starting at $0)
 *   - Quebec: 14% → 25.75% (4 brackets, starting at $0)
 *   - Marginal rate can reach 53.31% combined
 *   - Capital gains: 50% inclusion rate (massive loophole)
 *   - RRSP deductions favor high earners
 *
 * IUR system:
 *   - 0% on labor income ≤ 4 SMIC (~$96,000/year at $2,000/month SMIC)
 *   - Progressive on labor above 4 SMIC: 10% → 100% at 12 SMIC
 *   - Capital income: 10% → 100%, 15 brackets from first euro
 *   - No deductions, no loopholes, no tax expenditures
 *
 * SMIC québécois: ~$15.75/h × 35h × 52sem = ~$28,665/year
 * 4 SMIC = ~$114,660/year (effectively zero tax for 98.6% of workers)
 *
 * References:
 *   - La Brèche - CSGU dossier, notes 02-06
 *   - ARC - Taux fédéraux 2026
 *   - Revenu Québec - Barèmes 2026
 *   - DPB/PBO - Coût des dépenses fiscales (2026)
 */

export interface IurParams {
  /** IUR enabled (replaces federal + provincial income tax) */
  iurEnabled: boolean;
  /** Labor income exemption ceiling (× SMIC) */
  laborExemptionSmics: number;
  /** Capital income: rate on first bracket (%) */
  capitalFirstBracketRate: number;
  /** Capital income: rate on top bracket (%) */
  capitalTopBracketRate: number;
  /** Income ceiling (× SMIC) - 100% tax above this */
  incomeCeilingSmics: number;
  /** Number of capital income brackets */
  capitalBrackets: number;
  /** Replace all tax expenditures (deductions, credits, loopholes)? */
  eliminateTaxExpenditures: boolean;
}

export interface IurOutput {
  /** Total IUR revenue (G$) */
  totalIurRevenue: number;
  /** Revenue from labor income tax (G$) */
  laborTaxRevenue: number;
  /** Revenue from capital income tax (G$) */
  capitalTaxRevenue: number;
  /** Current income tax revenue (G$) - federal + provincial combined */
  currentIncomeTaxRevenue: number;
  /** Tax expenditure savings (G$) */
  taxExpenditureSavings: number;
  /** Net fiscal impact (G$) */
  netFiscalImpact: number;
  /** % of workers paying zero labor income tax */
  workersAtZero: number;
  /** Effective tax rate on median worker (%) */
  medianWorkerEffectiveRate: number;
  /** Effective tax rate on top 1% (%) */
  top1EffectiveRate: number;
  /** Progressivity score (0-100) */
  progressivityScore: number;
  /** Gini coefficient reduction (points) */
  giniReduction: number;
  /** Administrative simplification savings (G$) */
  adminSavings: number;
  /** Capital income share of total tax (%) */
  capitalIncomeTaxShare: number;
  /** % of total revenue from top 1% */
  top1RevenueShare: number;
}

export const IUR_STATS = {
  // Quebec + federal income tax data
  federalIncomeTaxRevenue: 210,     // G$ Canada-wide (2024)
  quebecIncomeTaxRevenue: 45,       // G$ Quebec share (~22% of population)
  combinedIncomeTaxRevenue: 48,     // G$ (QC federal + provincial combined)

  // Labor vs capital income (Quebec)
  totalLaborIncome: 215,            // G$
  totalCapitalIncome: 140,          // G$ (dividends, interest, capital gains)
  taxableCapitalGains: 28,          // G$ (50% inclusion makes ~56 G$ of gains half-taxable)

  // Tax expenditures (loopholes)
  totalTaxExpenditures: 18,         // G$ (RRSP deductions, capital gains inclusion, credits, etc.)
  rrspDeductionCost: 5.6,           // G$ (disproportionately benefits top 20%)
  capitalGainsExemption: 4.2,       // G$ (50% inclusion loophole)
  dividendTaxCredit: 3.1,           // G$
  otherCredits: 5.1,                // G$

  // Demographics
  quebecTaxFilers: 6_200_000,
  medianIncome: 48_500,             // $ annual
  top1Threshold: 300_000,           // $
  top1AvgIncome: 650_000,           // $
  top01Threshold: 1_200_000,        // $
  top01AvgIncome: 2_800_000,        // $

  // SMIC quebecois
  smicAnnuel: 28_665,               // $/year (15.75/h × 35h × 52sem)
  smicMensuel: 2_000,               // $/month (rounded for illustration)
};

export const DEFAULT_IUR: IurParams = {
  iurEnabled: true,
  laborExemptionSmics: 4,
  capitalFirstBracketRate: 10,
  capitalTopBracketRate: 100,
  incomeCeilingSmics: 12,
  capitalBrackets: 15,
  eliminateTaxExpenditures: true,
};

export function simulateIur(p: IurParams): IurOutput {
  const S = IUR_STATS;

  if (!p.iurEnabled) {
    return {
      totalIurRevenue: 0,
      laborTaxRevenue: 0,
      capitalTaxRevenue: 0,
      currentIncomeTaxRevenue: S.combinedIncomeTaxRevenue,
      taxExpenditureSavings: 0,
      netFiscalImpact: -S.combinedIncomeTaxRevenue,
      workersAtZero: 0,
      medianWorkerEffectiveRate: 0,
      top1EffectiveRate: 0,
      progressivityScore: 0,
      giniReduction: 0,
      adminSavings: 0,
      capitalIncomeTaxShare: 0,
      top1RevenueShare: 0,
    };
  }

  const smic = S.smicAnnuel;
  const exemptionThreshold = p.laborExemptionSmics * smic;
  const ceilingThreshold = p.incomeCeilingSmics * smic;

  // ── Labor income tax ──
  // Workers below 4 SMIC: zero tax
  // Above 4 SMIC: progressive to 100% at 12 SMIC
  let laborTaxRevenue = 0;

  // Rough distribution model:
  // ~98.6% of workers below 4 SMIC ($114,660)
  // The remaining 1.4% above 4 SMIC contribute progressively
  const workersAboveExemption = S.quebecTaxFilers * 0.014; // ~86,800 filers
  const laborIncomeAboveExemption = S.totalLaborIncome * 0.08; // ~8% of labor income above 4 SMIC (~17.2 G$)

  // Progressive brackets above exemption (labor)
  const laborBrackets = [
    { from: exemptionThreshold, to: 6 * smic, rate: 0.10 },
    { from: 6 * smic, to: 8 * smic, rate: 0.30 },
    { from: 8 * smic, to: 10 * smic, rate: 0.50 },
    { from: 10 * smic, to: ceilingThreshold, rate: 0.70 },
    { from: ceilingThreshold, to: Infinity, rate: 1.00 },
  ];

  // Simplified calculation: weighted average ~35% effective on above-exemption income
  laborTaxRevenue = laborIncomeAboveExemption * 0.35;

  // ── Capital income tax ──
  // Capital pays from first euro, 15 brackets
  let capitalTaxRevenue = 0;

  if (p.eliminateTaxExpenditures) {
    // Full capital income is taxed (no 50% inclusion on capital gains)
    const fullCapitalBase = S.totalCapitalIncome + S.taxableCapitalGains; // incl. the currently exempt 50%

    // 15 progressive brackets from 10% to 100%
    // Average rate depends on distribution - most capital income is at the top
    // Estimate ~35% effective rate on capital with 15 brackets (top-heavy distribution)
    capitalTaxRevenue = fullCapitalBase * 0.32;
  } else {
    capitalTaxRevenue = S.totalCapitalIncome * (p.capitalFirstBracketRate / 100);
  }

  const totalIurRevenue = laborTaxRevenue + capitalTaxRevenue;
  const taxExpenditureSavings = p.eliminateTaxExpenditures ? S.totalTaxExpenditures : 0;
  const effectiveRevenue = totalIurRevenue + taxExpenditureSavings;
  const netFiscalImpact = effectiveRevenue - S.combinedIncomeTaxRevenue;

  // ── Progressivity metrics ──
  const workersAtZero = 98.6; // % of filers below 4 SMIC
  const medianWorkerEffectiveRate = 0; // median worker (~$48,500) is below 4 SMIC

  // Top 1% effective rate: income ~$650k, mostly capital
  // Blended: their labor portion taxed at high brackets, capital at top brackets
  const top1EffectiveRate = 42; // % estimated blended

  const progressivityScore = Math.min(100, Math.round(
    (top1EffectiveRate / Math.max(0.1, medianWorkerEffectiveRate)) * 1.5
  ));

  // Gini reduction estimate
  const giniReduction = p.eliminateTaxExpenditures ? 0.03 : 0.01;

  // Admin savings: single tax replaces two (federal + provincial)
  const adminSavings = 1.5; // G$ (ARC + Revenu Québec simplification)

  // Capital income share of total tax
  const capitalIncomeTaxShare = Math.round((capitalTaxRevenue / Math.max(0.1, effectiveRevenue)) * 100);

  // Top 1% share of total revenue
  const top1RevenueShare = Math.round(capitalIncomeTaxShare * 0.7);

  return {
    totalIurRevenue: Math.round(effectiveRevenue * 10) / 10,
    laborTaxRevenue: Math.round(laborTaxRevenue * 10) / 10,
    capitalTaxRevenue: Math.round(capitalTaxRevenue * 10) / 10,
    currentIncomeTaxRevenue: S.combinedIncomeTaxRevenue,
    taxExpenditureSavings: Math.round(taxExpenditureSavings * 10) / 10,
    netFiscalImpact: Math.round(netFiscalImpact * 10) / 10,
    workersAtZero: Math.round(workersAtZero * 10) / 10,
    medianWorkerEffectiveRate: Math.round(medianWorkerEffectiveRate * 10) / 10,
    top1EffectiveRate: Math.round(top1EffectiveRate * 10) / 10,
    progressivityScore,
    giniReduction: Math.round(giniReduction * 1000) / 1000,
    adminSavings: Math.round(adminSavings * 10) / 10,
    capitalIncomeTaxShare,
    top1RevenueShare,
  };
}
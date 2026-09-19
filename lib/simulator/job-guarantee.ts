/**
 * Module: Garantie d'Emploi (Job Guarantee)
 *
 * Government as employer of last resort - every person willing and able
 * to work is offered a useful, dignified, paid-at-living-wage public job.
 *
 * Core mechanism:
 *   1. Anyone unemployed > 3 months who wants to work gets a job
 *   2. Wage: at least minimum wage, up to qualification-based (salaire à vie)
 *   3. Jobs are community-beneficial: elder care, environmental restoration,
 *      public infrastructure, arts, education support, childcare
 *   4. Funded by CSGU revenue + elimination of EI administrative overhead
 *   5. Acts as automatic stabilizer: expands in downturns, shrinks in booms
 *
 * Quebec context:
 *   - Unemployment rate: ~4.8% (2024)
 *   - Unemployed: ~223,000 people
 *   - Long-term unemployed (>6 months): ~65,000
 *   - EI recipients (Quebec): ~110,000 at any given time
 *   - Current EI spending (Quebec): ~4.5 G$/year
 *
 * Job Guarantee budget:
 *   - Wage base: 2,000$/month (~$15.75/h × 35h) × 13 months (incl. benefits)
 *   - Target: absorb 80% of long-term unemployed + cyclical buffer
 *   - Estimated stable-state jobs: ~55,000 positions
 *   - Budget: 55,000 × $26,000/year = ~1.43 G$/year wage cost
 *   - + Overhead/supervision/materials: ~30% = ~1.86 G$ total
 *   - MINUS: EI savings (~2.5 G$), reduced social assistance (~1.2 G$)
 *   - NET: could be revenue-positive or near-neutral
 *
 * Economic effects:
 *   - Wage floor prevents private sector from exploiting desperation
 *   - Skills maintenance prevents hysteresis (long-term unemployment → unemployable)
 *   - Community benefits: care work, environmental projects, infrastructure
 *   - Counter-cyclical: auto-stabilizes demand during recessions
 *
 * References:
 *   - La Brèche - CSGU dossier, Garantie d'Emploi
 *   - Tcherneva, Pavlina R. - The Case for a Job Guarantee (2020)
 *   - Wray, L. Randall - Modern Money Theory (MMT approach to JG)
 *   - Statistique Canada - Enquête sur la population active (2024)
 *   - Emploi Québec - Prestations d'assurance-emploi (2024)
 */

export interface JobGuaranteeParams {
  /** Job guarantee enabled */
  jgEnabled: boolean;
  /** Monthly wage for JG positions ($) */
  jgMonthlyWage: number;
  /** % of long-term unemployed targeted for absorption */
  jgAbsorptionTarget: number;
  /** Wage replacement rate during transition (%) */
  jgTransitionRate: number;
  /** Overhead/supervision/materials multiplier on wage cost */
  jgOverheadMultiplier: number;
  /** Allow transition to regular employment (salaire à vie qualification)? */
  jgPathToQualification: boolean;
  /** % of positions in care/environment/community sectors */
  jgCommunityFocus: number;
  /** Counter-cyclical buffer (% extra capacity maintained for recessions) */
  jgCyclicalBuffer: number;
}

export interface JobGuaranteeOutput {
  /** Total JG positions (stable-state) */
  totalPositions: number;
  /** JG positions filled (actual) */
  filledPositions: number;
  /** Total JG budget (G$) */
  totalBudget: number;
  /** Wage cost (G$) */
  wageCost: number;
  /** Overhead cost (G$) */
  overheadCost: number;
  /** EI savings (G$) */
  eiSavings: number;
  /** Social assistance savings (G$) */
  socialAssistanceSavings: number;
  /** Net fiscal impact (G$) - negative = costs money, positive = saves money */
  netFiscalImpact: number;
  /** Unemployment rate after JG (%) */
  effectiveUnemploymentRate: number;
  /** % of unemployed absorbed */
  unemploymentReduction: number;
  /** GDP impact (G$) - productivity + demand effects */
  gdpImpact: number;
  /** Community benefit score (0-100) */
  communityBenefitScore: number;
  /** Gender equity score (0-100) - JG disproportionately helps women */
  genderEquityScore: number;
  /** Annual worker output value (G$) - value of work produced */
  annualOutputValue: number;
  /** Return on investment (output value / net fiscal cost) */
  roi: number;
}

export const JG_STATS = {
  // Quebec labor market
  quebecLaborForce: 4_650_000,
  quebecUnemployed: 223_000,         // 4.8% unemployment
  longTermUnemployed: 65_000,        // > 6 months
  veryLongTermUnemployed: 28_000,    // > 12 months
  discouragedWorkers: 35_000,        // want work but stopped looking

  // Current spending
  eiSpendingQuebec: 4.5,             // G$/year
  socialAssistanceQuebec: 3.8,       // G$/year (aide sociale + solidarité sociale)
  avgSocialAssistancePerPerson: 12_600, // $/year
  avgEiBenefit: 22_000,              // $/year

  // JG parameters
  referenceWage: 26_000,             // $/year (2,000$/mois × 13 mois)
  minWageAnnual: 28_665,             // $/year ($15.75/h full-time)

  // Community sector jobs value
  careWorkValueMultiplier: 1.8,      // every $1 spent on care generates $1.80 in social value
  environmentValueMultiplier: 2.2,   // environmental restoration
  infrastructureMultiplier: 1.5,     // public infrastructure

  // Gender breakdown
  womenLongTermUnemployedPct: 54,    // women are majority of LT unemployed
};

export const DEFAULT_JG: JobGuaranteeParams = {
  jgEnabled: true,
  jgMonthlyWage: 2000,
  jgAbsorptionTarget: 80,
  jgTransitionRate: 90,
  jgOverheadMultiplier: 0.30,
  jgPathToQualification: true,
  jgCommunityFocus: 75,
  jgCyclicalBuffer: 15,
};

export function simulateJobGuarantee(p: JobGuaranteeParams): JobGuaranteeOutput {
  const S = JG_STATS;

  if (!p.jgEnabled) {
    return {
      totalPositions: 0,
      filledPositions: 0,
      totalBudget: 0,
      wageCost: 0,
      overheadCost: 0,
      eiSavings: 0,
      socialAssistanceSavings: 0,
      netFiscalImpact: 0,
      effectiveUnemploymentRate: 4.8,
      unemploymentReduction: 0,
      gdpImpact: 0,
      communityBenefitScore: 0,
      genderEquityScore: 0,
      annualOutputValue: 0,
      roi: 0,
    };
  }

  // Target positions
  const targetPool = S.longTermUnemployed + S.discouragedWorkers * 0.5;
  const totalPositions = Math.round(targetPool * (p.jgAbsorptionTarget / 100) * (1 + p.jgCyclicalBuffer / 100));

  // Absorption: assume 90% fill rate initially, rising to 95% in stable state
  const filledPositions = Math.round(totalPositions * 0.92);

  // Costs
  const annualWage = p.jgMonthlyWage * 13; // 13 months including benefits
  const wageCost = (filledPositions * annualWage) / 1e9;
  const overheadCost = wageCost * p.jgOverheadMultiplier;
  const totalBudget = wageCost + overheadCost;

  // Savings
  const eiSavings = S.eiSpendingQuebec * (filledPositions / S.quebecUnemployed) * 0.65;
  const socialAssistanceSavings = S.avgSocialAssistancePerPerson * filledPositions * 0.7 / 1e9;
  const totalSavings = eiSavings + socialAssistanceSavings;
  const netFiscalImpact = totalBudget - totalSavings;

  // Unemployment effects
  const newEmployed = filledPositions;
  const newUnemploymentRate = ((S.quebecUnemployed - newEmployed) / S.quebecLaborForce) * 100;
  const effectiveUnemploymentRate = Math.max(0.5, newUnemploymentRate);
  const unemploymentReduction = ((4.8 - effectiveUnemploymentRate) / 4.8) * 100;

  // GDP impact
  const laborProductivity = annualWage * 1.4; // value of work produced exceeds wage
  const gdpImpact = (laborProductivity * filledPositions) / 1e9;

  // Community benefit
  const communityBenefitScore = Math.round(
    (p.jgCommunityFocus / 100) * 60 + (p.jgPathToQualification ? 20 : 0) + 20
  );

  // Gender equity
  const genderEquityScore = Math.round(50 + (S.womenLongTermUnemployedPct * 0.6) + (p.jgCommunityFocus / 100) * 20);

  // Output value
  const annualOutputValue = gdpImpact;

  // ROI
  const netCost = netFiscalImpact; // positive = costs, negative = saves
  const roi = netCost <= 0 ? 99 : Math.min(99, Math.round((annualOutputValue / netCost) * 100) / 100);

  return {
    totalPositions,
    filledPositions,
    totalBudget: Math.round(totalBudget * 100) / 100,
    wageCost: Math.round(wageCost * 100) / 100,
    overheadCost: Math.round(overheadCost * 100) / 100,
    eiSavings: Math.round(eiSavings * 100) / 100,
    socialAssistanceSavings: Math.round(socialAssistanceSavings * 100) / 100,
    netFiscalImpact: Math.round(netFiscalImpact * 100) / 100,
    effectiveUnemploymentRate: Math.round(effectiveUnemploymentRate * 10) / 10,
    unemploymentReduction: Math.round(unemploymentReduction * 10) / 10,
    gdpImpact: Math.round(gdpImpact * 100) / 100,
    communityBenefitScore,
    genderEquityScore,
    annualOutputValue: Math.round(annualOutputValue * 100) / 100,
    roi,
  };
}
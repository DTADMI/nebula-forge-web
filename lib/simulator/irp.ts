/**
 * Module: IRP - Impôt de Répartition (Replacement of production taxes)
 *
 * The IRP replaces ALL production taxes (CVAE, CFE, and equivalents in Quebec:
 * taxe sur la masse salariale, cotisation au FSS pour certains seuils, etc.)
 * with a single tax on capital's share of value added.
 *
 * Principle: tax the tool LESS, tax capital capture MORE.
 * The IRP absorbs all former production taxes into a progressive levy on
 * the share of value captured by capital (profits, dividends, rent).
 *
 * Mechanic:
 *   - Below 30% capital share: zero IRP (entreprise qui emploie beaucoup)
 *   - 30-50%: moderate rate (10-20%)
 *   - Above 50%: progressive rate (up to 43% on the portion exceeding 50%)
 *
 * Clause de sauvegarde (safeguard clause):
 *   No enterprise falls below 10% profit after CSGU + IRP.
 *   If it would, IRP is capped. Funded by the supplément haute-captation.
 *
 * Quebec data:
 *   - Quebec GDP: ~550 G$ (2024)
 *   - Production taxes (all levels): ~32 G$ (federal + provincial)
 *   - Quebec-only production taxes: ~18 G$ (CVAE équivalent + taxes spécifiques)
 *
 * References:
 *   - La Brèche - CSGU dossier, notes 02-06
 *   - INSEE - Comptes de la Nation, base 2020
 *   - DG Trésor - 67.3% travail / 32.7% capital (2023)
 *   - Statistique Québec - Comptes économiques (2024)
 *   - Ésane - taux de marge sectoriels
 */

export interface IrpParams {
  /** IRP enabled (replaces all production taxes) */
  irpEnabled: boolean;
  /** Threshold below which IRP = 0 (capital share %) */
  irpZeroThreshold: number;
  /** Rate on capital share in the 30-50% range (%) */
  irpModerateRate: number;
  /** Rate on capital share above 50% (%) */
  irpHighCaptationRate: number;
  /** Profit safeguard floor (%) */
  irpSafeguardFloor: number;
  /** Capital share of value added in the economy (%) */
  capitalShare: number;
  /** Total enterprise value added (G$) */
  totalValueAdded: number;
  /** Current production tax revenue being replaced (G$) */
  currentProductionTaxRevenue: number;
}

export interface IrpOutput {
  /** Total IRP revenue (G$) */
  totalIrpRevenue: number;
  /** IRP on moderate zone (30-50% capital) */
  moderateZoneRevenue: number;
  /** IRP on high-captation zone (50%+ capital) */
  highCaptationRevenue: number;
  /** Revenue neutral vs replaced production taxes? */
  revenueNeutral: boolean;
  /** Net fiscal impact (IRP - replaced taxes) */
  netFiscalImpact: number;
  /** Effective IRP rate on total VA (%) */
  effectiveIrpRate: number;
  /** Safeguard clause triggered? */
  safeguardTriggered: boolean;
  /** % of enterprises benefiting from safeguard */
  enterprisesSafeguarded: number;
  /** Net profit after CSGU + IRP (% of VA) */
  netProfitPct: number;
  /** Investment incentive score (0-100, higher = more incentive to employ) */
  employmentIncentiveScore: number;
  /** Tax shift: % of tax burden moved from labor to capital */
  taxShiftPct: number;
}

export const IRP_STATS = {
  // Quebec production taxes (all levels)
  quebecProductionTaxes: 18,        // G$ (provincial + municipal equivalents)
  totalProductionTaxes: 32,         // G$ (including federal)
  quebecValueAdded: 370,            // G$ (GDP minus government services VA)
  avgCapitalShare: 34.4,            // % (INSEE/DG Trésor methodology)
  sectorRanges: {
    construction: { capitalShare: 21.1, label: "Construction" },
    services: { capitalShare: 28.5, label: "Services à la personne" },
    manufacturing: { capitalShare: 33.9, label: "Industrie manufacturière" },
    retail: { capitalShare: 38.2, label: "Commerce de détail" },
    tech: { capitalShare: 45.7, label: "Technologies / Plateformes" },
    finance: { capitalShare: 52.3, label: "Finance / Assurances" },
    realEstate: { capitalShare: 59.5, label: "Immobilier / Foncières" },
    resources: { capitalShare: 48.1, label: "Ressources naturelles" },
  },
};

export const DEFAULT_IRP: IrpParams = {
  irpEnabled: true,
  irpZeroThreshold: 30,
  irpModerateRate: 12,
  irpHighCaptationRate: 43,
  irpSafeguardFloor: 10,
  capitalShare: 34.4,
  totalValueAdded: 370,
  currentProductionTaxRevenue: 18,
};

export function simulateIrp(p: IrpParams): IrpOutput {
  if (!p.irpEnabled) {
    return {
      totalIrpRevenue: 0,
      moderateZoneRevenue: 0,
      highCaptationRevenue: 0,
      revenueNeutral: false,
      netFiscalImpact: -p.currentProductionTaxRevenue,
      effectiveIrpRate: 0,
      safeguardTriggered: false,
      enterprisesSafeguarded: 0,
      netProfitPct: p.capitalShare,
      employmentIncentiveScore: 0,
      taxShiftPct: 0,
    };
  }

  const cs = p.capitalShare / 100;
  const va = p.totalValueAdded;

  // Capital share bands
  const moderateBand = Math.max(0, Math.min(cs, 0.50) - (p.irpZeroThreshold / 100));
  const highBand = Math.max(0, cs - 0.50);

  // Revenue by zone
  const moderateZoneRevenue = moderateBand * va * (p.irpModerateRate / 100);
  const highCaptationRevenue = highBand * va * (p.irpHighCaptationRate / 100);
  let totalIrpRevenue = moderateZoneRevenue + highCaptationRevenue;

  // Safeguard: ensure profit doesn't fall below floor
  const profitBefore = cs * va;
  const profitAfter = profitBefore - totalIrpRevenue;
  const profitPctAfter = (profitAfter / va) * 100;
  const safeguardFloor = p.irpSafeguardFloor;

  let safeguardTriggered = false;
  let enterprisesSafeguarded = 0;

  if (profitPctAfter < safeguardFloor) {
    safeguardTriggered = true;
    // Cap IRP to leave at least safeguardFloor % profit
    const maxIrp = profitBefore - (safeguardFloor / 100) * va;
    totalIrpRevenue = Math.max(0, maxIrp);
    // Estimate ~40% of enterprises are in this zone
    enterprisesSafeguarded = Math.round(40 * (1 - profitPctAfter / safeguardFloor));
  }

  const netFiscalImpact = totalIrpRevenue - p.currentProductionTaxRevenue;
  const effectiveIrpRate = (totalIrpRevenue / va) * 100;
  const netProfitPct = ((profitBefore - totalIrpRevenue) / va) * 100;

  // Employment incentive: how much better is it to employ vs automate?
  // If zero below 30% capital share, there's a strong incentive to employ
  const employmentIncentiveScore = Math.min(100, Math.round(
    (p.irpZeroThreshold / 50) * 60 + (p.irpHighCaptationRate / 50) * 40
  ));

  // Tax shift: production taxes moved from labor base to capital base
  const taxShiftPct = Math.min(100, Math.round(
    (p.currentProductionTaxRevenue / totalIrpRevenue) * (cs * 100)
  ));

  return {
    totalIrpRevenue: Math.round(totalIrpRevenue * 10) / 10,
    moderateZoneRevenue: Math.round(moderateZoneRevenue * 10) / 10,
    highCaptationRevenue: Math.round(highCaptationRevenue * 10) / 10,
    revenueNeutral: netFiscalImpact >= 0,
    netFiscalImpact: Math.round(netFiscalImpact * 10) / 10,
    effectiveIrpRate: Math.round(effectiveIrpRate * 10) / 10,
    safeguardTriggered,
    enterprisesSafeguarded,
    netProfitPct: Math.round(netProfitPct * 10) / 10,
    employmentIncentiveScore,
    taxShiftPct,
  };
}
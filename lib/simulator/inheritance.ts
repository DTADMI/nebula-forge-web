// ──────────────────────────────────────────────
// Module: Inheritance & succession tax simulation
// Models fiscal impacts of inheritance reform —
// progressive rates, exemptions, gift tax, trust fund closures
// ──────────────────────────────────────────────

export interface InheritanceParams {
  /** Flat or top marginal inheritance tax rate, 0-100% */
  inheritanceTaxRate: number;
  /** Exemption threshold — wealth below this is tax-free */
  inheritanceExemption: number;
  /** Whether brackets are progressive (true) or flat (false) */
  inheritanceProgressive: boolean;
  /** Progressive brackets (when progressive=true): threshold → rate % */
  inheritanceBrackets: InheritanceBracket[];
  /** Tax lifetime gifts above this threshold to close loophole */
  inheritanceGiftTax: boolean;
  /** Lifetime gift exclusion amount */
  inheritanceGiftExclusion: number;
  /** Protect family farms/businesses up to this value */
  inheritanceFamilyBusinessExemption: boolean;
  inheritanceFamilyBusinessCap: number;
  /** Close trust fund avoidance loopholes */
  inheritanceTrustClosure: boolean;
  /** Incentivize charitable giving (deduction) */
  inheritanceCharityDeduction: boolean;
  /** Primary residence exemption (true = primary home exempt) */
  inheritancePrimaryResidenceExempt: boolean;
  /** Tax rate on inherited wealth directed to offshore havens */
  inheritanceOffshorePenaltyRate: number;
}

export interface InheritanceBracket {
  /** Wealth threshold at which this bracket starts */
  threshold: number;
  /** Tax rate for wealth in this bracket */
  rate: number;
}

export interface InheritanceOutput {
  /** Total annual tax revenue from inheritance/succession */
  revenue: number;
  /** Number of estates taxed (annual) */
  estatesTaxed: number;
  /** % of estates below exemption threshold (untaxed) */
  exemptionCoverage: number;
  /** Average effective tax rate on taxed estates */
  effectiveRate: number;
  /** Reduction in top 1% wealth share over 20 years */
  wealthConcentrationReduction: number;
  /** Impact on Gini coefficient (Δ) */
  giniDelta: number;
  /** Tax revenue from gift tax enforcement */
  giftTaxRevenue: number;
  /** Tax revenue from trust fund closure */
  trustClosureRevenue: number;
  /** Revenue lost to offshore avoidance */
  offshoreLeakage: number;
  /** Total charitable donations incentivized */
  charityIncentive: number;
}

// ── Canada baseline estimates ──
/** Total Canadian household net worth (~17T$, 2025) */
const CANADA_TOTAL_HOUSEHOLD_WEALTH = 17_000_000_000_000;
/** Annual wealth transfer via inheritance (~2% of total wealth) */
const ANNUAL_WEALTH_TRANSFER_PCT = 0.02;
/** Number of deaths per year in Canada */
const ANNUAL_DEATHS = 330_000;
/** % of estates large enough to be taxable under current system */
const TAXABLE_ESTATE_PCT = 0.08;
/** Top 1% wealth share (baseline) */
const TOP1_WEALTH_SHARE = 0.254;

export const DEFAULT_INHERITANCE_PARAMS: InheritanceParams = {
  inheritanceTaxRate: 0,
  inheritanceExemption: 1_000_000,
  inheritanceProgressive: false,
  inheritanceBrackets: [
    { threshold: 1_000_000, rate: 15 },
    { threshold: 5_000_000, rate: 30 },
    { threshold: 10_000_000, rate: 45 },
    { threshold: 50_000_000, rate: 55 },
  ],
  inheritanceGiftTax: false,
  inheritanceGiftExclusion: 500_000,
  inheritanceFamilyBusinessExemption: true,
  inheritanceFamilyBusinessCap: 10_000_000,
  inheritanceTrustClosure: false,
  inheritanceCharityDeduction: true,
  inheritancePrimaryResidenceExempt: true,
  inheritanceOffshorePenaltyRate: 50,
};

export const INHERITANCE_STATS = {
  totalHouseholdWealth: CANADA_TOTAL_HOUSEHOLD_WEALTH,
  annualWealthTransfer: CANADA_TOTAL_HOUSEHOLD_WEALTH * ANNUAL_WEALTH_TRANSFER_PCT,
  annualDeaths: ANNUAL_DEATHS,
  taxableEstates: Math.round(ANNUAL_DEATHS * TAXABLE_ESTATE_PCT),
  top1WealthShare: TOP1_WEALTH_SHARE,
  /** Canada is one of few OECD countries without an inheritance tax */
  oecdCountriesWithTax: 24,
  oecdTotal: 38,
  /** Other countries' top rates */
  countryRates: {
    france: 45,
    japan: 55,
    southKorea: 50,
    uk: 40,
    germany: 50,
    usa: 40,
    canada: 0, // deemed disposition only
  },
};

export function simulateInheritance(p: InheritanceParams): InheritanceOutput {
  const annualTransfer = CANADA_TOTAL_HOUSEHOLD_WEALTH * ANNUAL_WEALTH_TRANSFER_PCT;

  // How many estates taxed?
  let estatesTaxed = 0;
  let taxableWealth = 0;
  let totalTax = 0;

  // Simplified model: wealth distribution follows Pareto
  // Top 8% of estates hold ~60% of transferred wealth
  if (p.inheritanceTaxRate > 0 || p.inheritanceProgressive) {
    // Wealth distribution by estate size (Pareto approximation)
    // D1 (bottom 50%): 1% of transferred wealth → ~165k estates, avg $20k
    // D2-D8 (middle 38%): 39% → ~125k estates, avg $1M
    // D9 (next 4%): 20% → ~13k estates, avg $5M
    // D10 (top 8%): 40% → ~26k estates, avg $5.1M
    const deciles = [
      { estates: 165000, avgWealth: 20000, pct: 0.01 },
      { estates: 125000, avgWealth: 1000000, pct: 0.39 },
      { estates: 13200, avgWealth: 5000000, pct: 0.20 },
      { estates: 26400, avgWealth: 5100000, pct: 0.40 },
    ];

    for (const d of deciles) {
      const exempt = p.inheritancePrimaryResidenceExempt
        ? p.inheritanceExemption + 300000 // primary residence ~300k median
        : p.inheritanceExemption;

      for (let i = 0; i < d.estates; i++) {
        // Deterministic approximation: use median + variance via simple hash
        const variance = ((i * 7 + d.avgWealth * 3) % 100) / 100; // 0..0.99 deterministic
        const estateMultiplier = 0.5 + variance;
        const estate = d.avgWealth * estateMultiplier;
        if (estate <= exempt) continue;

        const taxable = estate - exempt;

        // Family business exemption
        let bizExempt = 0;
        if (p.inheritanceFamilyBusinessExemption) {
          bizExempt = Math.min(taxable * 0.1, p.inheritanceFamilyBusinessCap); // ~10% of estates are biz
        }

        const netTaxable = Math.max(0, taxable - bizExempt);
        if (netTaxable <= 0) continue;

        estatesTaxed++;
        taxableWealth += netTaxable;

        let tax = 0;
        if (p.inheritanceProgressive && p.inheritanceBrackets.length > 0) {
          const sorted = [...p.inheritanceBrackets].sort((a, b) => a.threshold - b.threshold);
          let remaining = netTaxable;
          let prevThreshold = 0;
          for (const b of sorted) {
            const bracketSize = b.threshold - prevThreshold;
            const inBracket = Math.min(remaining, bracketSize);
            tax += inBracket * (b.rate / 100);
            remaining -= inBracket;
            prevThreshold = b.threshold;
            if (remaining <= 0) break;
          }
          // Top bracket applies to remainder
          if (remaining > 0 && sorted.length > 0) {
            tax += remaining * (sorted[sorted.length - 1].rate / 100);
          }
        } else {
          tax = netTaxable * (p.inheritanceTaxRate / 100);
        }

        totalTax += tax;
      }
    }
  }

  // Gift tax revenue
  let giftTaxRevenue = 0;
  if (p.inheritanceGiftTax) {
    // ~5% of transferred wealth is lifetime gifts above exclusion
    const taxableGifts = annualTransfer * 0.05 * 0.3; // 30% of gifts exceed exclusion
    giftTaxRevenue = taxableGifts * (p.inheritanceTaxRate / 100);
  }

  // Trust closure revenue
  let trustClosureRevenue = 0;
  if (p.inheritanceTrustClosure) {
    // ~3% of transferred wealth in trust funds
    trustClosureRevenue = annualTransfer * 0.03 * (p.inheritanceTaxRate / 100);
  }

  // Offshore leakage
  const offshoreRate = p.inheritanceTaxRate > 0
    ? Math.min(0.25, p.inheritanceTaxRate / 200) // max 25% leakage at high rates
    : 0;
  const offshoreLeakage = totalTax * offshoreRate * (1 - p.inheritanceOffshorePenaltyRate / 100);

  // Charity incentive
  let charityIncentive = 0;
  if (p.inheritanceCharityDeduction) {
    charityIncentive = annualTransfer * 0.02; // ~2% additional to charity
  }

  // Top 1% wealth concentration impact
  const effectiveRate = estatesTaxed > 0 ? (totalTax / Math.max(1, taxableWealth)) * 100 : 0;
  const wealthConcentrationReduction = effectiveRate > 0
    ? Math.min(40, effectiveRate * 0.5) // each 1% rate → ~0.5% reduction over 20 years
    : 0;

  const revenue = totalTax + giftTaxRevenue + trustClosureRevenue;
  const exemptionCoverage = ANNUAL_DEATHS > 0
    ? ((ANNUAL_DEATHS - estatesTaxed) / ANNUAL_DEATHS) * 100
    : 100;

  return {
    revenue,
    estatesTaxed,
    exemptionCoverage: Math.round(exemptionCoverage),
    effectiveRate: Math.round(effectiveRate * 10) / 10,
    wealthConcentrationReduction: Math.round(wealthConcentrationReduction * 10) / 10,
    giniDelta: effectiveRate > 0 ? -(effectiveRate * 0.001) : 0, // ~0.001 Gini per 1% effective rate
    giftTaxRevenue,
    trustClosureRevenue,
    offshoreLeakage,
    charityIncentive,
  };
}

// ── Inheritance policy myths (educational) ──
export const INHERITANCE_MYTHS = [
  {
    myth: "L'impôt successoral, c'est une double imposition — cet argent a déjà été imposé !",
    fact: "Toute transaction est imposée sur de l'argent 'déjà imposé' : TVQ/TPS, taxes municipales, droits de mutation. L'héritage est un transfert de richesse comme un autre. De plus, 60% des grandes fortunes sont des gains en capital non réalisés — JAMAIS imposés — qui échappent à l'impôt grâce au 'step-up basis' au décès.",
    source: "Piketty — Capital et idéologie (2019)",
  },
  {
    myth: "Ça va tuer les entreprises familiales et les fermes !",
    fact: "Tous les pays avec impôt successoral ont des exemptions pour les entreprises familiales et les fermes (France : Pacte Dutreil, UK : Business Property Relief). Le simulateur inclut une exemption jusqu'à 10M$ pour les PME/fermes.",
    source: "OCDE — Inheritance Taxation (2021)",
  },
  {
    myth: "Les riches vont juste déplacer leur argent à l'étranger.",
    fact: "La résidence fiscale détermine l'imposition, pas la localisation des actifs. Les conventions fiscales permettent le recouvrement transfrontalier. Et si déplacer de l'argent était si facile, personne ne paierait d'impôt sur le revenu non plus.",
    source: "Zucman — The Hidden Wealth of Nations (2015)",
  },
  {
    myth: "Ça rapporte presque rien, c'est juste symbolique.",
    fact: "Le Japon (55% taux marginal) collecte ~2% du PIB — l'équivalent de ~55 G$/an au Canada. Même un taux modeste de 20% au-dessus de 1M$ rapporterait 15-20 G$/an. C'est plus que les revenus totaux de la TPS/TVH fédérale.",
    source: "OCDE — Revenue Statistics (2025)",
  },
];
import { describe, it, expect } from "vitest";
import {
  DEFAULT_PARAMS,
  type SimParams,
  type WealthTaxBracket,
  type IncomeTaxBracket,
  ACTUAL_WEALTH_DISTRIBUTION,
  CITIZEN_PROFILES,
  SCENARIOS,
  simulate,
  CANADA_HOUSEHOLD_NET_WORTH,
  CANADA_POPULATION,
  QUEBEC_POPULATION,
  GOV_DEFICIT_Q1,
  QUEBEC_BUDGET,
} from "@/lib/simulator/engine";

// ═══════════════════════════════════════════════
// Helper : lance une sim rapide
// ═══════════════════════════════════════════════

function run(params?: Partial<SimParams>) {
  return simulate({ ...DEFAULT_PARAMS, ...params });
}

// ═══════════════════════════════════════════════
// TESTS
// ═══════════════════════════════════════════════

describe("simulator engine", () => {
  // ── Validation de base ──

  it("returns a SimOutput with the expected shape", () => {
    const out = run();
    expect(out).toBeDefined();
    expect(out.deciles).toHaveLength(10);
    expect(typeof out.giniBefore).toBe("number");
    expect(typeof out.giniAfter).toBe("number");
    expect(typeof out.totalTaxRevenue).toBe("number");
    expect(typeof out.budgetBalance).toBe("number");
    expect(typeof out.povertyRate).toBe("number");
    expect(typeof out.medianPurchasingPower).toBe("number");
    expect(out.citizenResult).toBeDefined();
    expect(out.citizenResult.profile).toBeDefined();
  });

  it("totalWealth matches CANADA_HOUSEHOLD_NET_WORTH", () => {
    expect(run().totalWealth).toBe(CANADA_HOUSEHOLD_NET_WORTH);
  });

  it("gini is between 0 and 1", () => {
    const out = run();
    expect(out.giniAfter).toBeGreaterThan(0);
    expect(out.giniAfter).toBeLessThan(1);
    expect(out.giniBefore).toBeGreaterThan(0);
    expect(out.giniBefore).toBeLessThan(1);
  });

  it("poverty rate is a percentage between 0 and 100", () => {
    const out = run();
    expect(out.povertyRate).toBeGreaterThanOrEqual(0);
    expect(out.povertyRate).toBeLessThanOrEqual(100);
  });

  it("decile wealth shares sum to ~100%", () => {
    const out = run();
    const sum = out.deciles.reduce((s, d) => s + d.wealthShare, 0);
    expect(sum).toBeCloseTo(100, 0);
  });

  // ── Scénarios prédéfinis ──

  it("all 6 scenarios produce valid output", () => {
    for (const s of SCENARIOS) {
      const merged = { ...DEFAULT_PARAMS, ...s.params } as SimParams;
      const out = simulate(merged);
      expect(out.giniAfter).toBeGreaterThan(0);
      expect(out.totalTaxRevenue).toBeGreaterThan(0);
    }
  });

  it("ultra-capitalist scenario increases inequality (higher gini than baseline)", () => {
    const baseline = run();
    const uc = SCENARIOS.find((s) => s.name === "ultraCapitaliste")!;
    const ucOut = simulate({ ...DEFAULT_PARAMS, ...uc.params } as SimParams);
    expect(ucOut.giniAfter).toBeGreaterThanOrEqual(baseline.giniAfter);
  });

  it("socialiste scenario reduces inequality (lower gini than baseline)", () => {
    const baseline = run();
    const soc = SCENARIOS.find((s) => s.name === "communiste")!;
    const socOut = simulate({ ...DEFAULT_PARAMS, ...soc.params } as SimParams);
    expect(socOut.giniAfter).toBeLessThanOrEqual(baseline.giniAfter);
  });

  // ── UBI ──

  it("UBI at 2000$/month produces positive ubiCost", () => {
    const out = run({ ubiAmount: 2000 });
    expect(out.ubiCost).toBeGreaterThan(0);
    expect(out.ubiCost).toBeCloseTo(2000 * 12 * QUEBEC_POPULATION * 0.78 / 1e9, 0);
  });

  it("UBI at 0$ produces 0 ubiCost", () => {
    const out = run({ ubiAmount: 0 });
    expect(out.ubiCost).toBe(0);
  });

  it("UBI increases disposable income for low-income citizen", () => {
    const outNoUbi = run({ ubiAmount: 0, citizenProfileId: "minimum-wage" });
    const outUbi = run({ ubiAmount: 2000, citizenProfileId: "minimum-wage" });
    expect(outUbi.citizenResult.netDisposable).toBeGreaterThan(outNoUbi.citizenResult.netDisposable);
  });

  // ── Profils citoyens ──

  it("all 9 citizen profiles produce valid results", () => {
    for (const p of CITIZEN_PROFILES) {
      const out = run({ citizenProfileId: p.id });
      expect(out.citizenResult.profile.id).toBe(p.id);
      expect(out.citizenResult.incomeTax).toBeGreaterThanOrEqual(0);
      expect(out.citizenResult.netDisposable).toBeGreaterThan(0);
    }
  });

  it("ultra-rich profile has higher income tax than minimum-wage profile", () => {
    const poor = run({ citizenProfileId: "minimum-wage" });
    const rich = run({ citizenProfileId: "ultra-rich" });
    expect(rich.citizenResult.incomeTax).toBeGreaterThan(poor.citizenResult.incomeTax);
  });

  it("ultra-rich with offshore loopholes open saves money via loopholes", () => {
    const out = run({ citizenProfileId: "ultra-rich", closeOffshoreLoophole: false, closeTrustLoophole: false, closeArtCollectiblesLoophole: false });
    expect(out.citizenResult.loopholeSavings).toBeGreaterThan(0);
  });

  it("closing all loopholes eliminates loophole savings for ultra-rich", () => {
    const out = run({
      citizenProfileId: "ultra-rich",
      closeOffshoreLoophole: true,
      closeTrustLoophole: true,
      closeArtCollectiblesLoophole: true,
    });
    expect(out.citizenResult.loopholeSavings).toBe(0);
  });

  // ── Impôts ──

  it("wealth tax at 1% reduces top 1% wealth", () => {
    const baseline = run({ wealthTaxBrackets: [{ threshold: Infinity, rate: 0 }] });
    const taxed = run({
      wealthTaxBrackets: [
        { threshold: 2_000_000, rate: 0 },
        { threshold: Infinity, rate: 1.0 },
      ],
    });
    expect(taxed.top1PctWealth).toBeLessThan(baseline.top1PctWealth);
  });

  it("increasing corporate tax rate does not reduce tax revenue", () => {
    const low = run({ corporateTaxRate: 15, dynamicModel: false });
    const high = run({ corporateTaxRate: 40, dynamicModel: false });
    expect(high.totalTaxRevenue).toBeGreaterThanOrEqual(low.totalTaxRevenue - 1);
  });

  it("increasing capital gains inclusion rate does not reduce tax revenue", () => {
    const low = run({ capitalGainsInclusionRate: 25, dynamicModel: false });
    const high = run({ capitalGainsInclusionRate: 100, dynamicModel: false });
    expect(high.totalTaxRevenue).toBeGreaterThanOrEqual(low.totalTaxRevenue - 1);
  });

  // ── Nationalisations ──

  it("nationalizing Hydro-Quebec generates revenue", () => {
    const no = run({ nationalizeHydroQuebec: false });
    const yes = run({ nationalizeHydroQuebec: true, hydroQuebecDividendPct: 100 });
    expect(yes.nationalizationRevenue).toBeGreaterThan(no.nationalizationRevenue);
    expect(yes.nationalizationRevenue).toBeCloseTo(4.4, 1);
  });

  it("nationalizing Big 5 banks at 100% generates revenue", () => {
    const out = run({ nationalizeBigFiveBanks: true, bankNationalizationShare: 100 });
    expect(out.nationalizationRevenue).toBeGreaterThan(0);
  });

  // ── Contrôle capitaux ──

  it("capital controls toggle produces valid output", () => {
    const out = run({ capitalControls: true });
    expect(typeof out.capitalFlightLoss).toBe("number");
    expect(out.capitalFlightLoss).toBeGreaterThanOrEqual(0);
  });

  // ── Contrôle des loyers ──

  it("rent control saves money for tenants", () => {
    const noRc = run({ rentControl: false });
    const rc = run({ rentControl: true, rentControlCapPct: 2 });
    expect(rc.rentControlSavings).toBeGreaterThan(noRc.rentControlSavings);
    expect(rc.rentControlSavings).toBeGreaterThan(0);
  });

  it("Airbnb expropriation creates social housing units", () => {
    const out = run({ rentControl: true, expropriateAirbnbConversion: true });
    expect(out.socialHousingUnits).toBe(25000);
  });

  // ── Loopholes ──

  it("closing offshore loophole increases loophole revenue", () => {
    const open = run({ closeOffshoreLoophole: false });
    const closed = run({ closeOffshoreLoophole: true });
    expect(closed.loopholeRevenue).toBeGreaterThan(open.loopholeRevenue);
  });

  it("inheritance tax generates loophole revenue", () => {
    const none = run({ inheritanceTaxRate: 0 });
    const taxed = run({ inheritanceTaxRate: 25 });
    expect(taxed.loopholeRevenue).toBeGreaterThan(none.loopholeRevenue);
  });

  it("exit tax generates additional tax revenue", () => {
    const none = run({ exitTaxRate: 0 });
    const taxed = run({ exitTaxRate: 20 });
    expect(taxed.totalTaxRevenue).toBeGreaterThanOrEqual(none.totalTaxRevenue);
  });

  it("beneficial ownership registry increases loophole revenue", () => {
    const off = run({ beneficialOwnershipRegistry: false });
    const on = run({ beneficialOwnershipRegistry: true });
    expect(on.loopholeRevenue).toBeGreaterThan(off.loopholeRevenue);
  });

  // ── Modèle dynamique ──

  it("dynamic model produces GDP growth estimate", () => {
    const out = run({ dynamicModel: true });
    expect(out.gdpGrowthEstimate).toBeDefined();
    expect(typeof out.gdpGrowthEstimate).toBe("number");
  });

  it("dynamic model off uses default 1.5% growth", () => {
    const out = run({ dynamicModel: false });
    expect(out.gdpGrowthEstimate).toBe(1.5);
  });

  // ── Salaire minimum ──

  it("higher minimum wage does not increase poverty rate", () => {
    const low = run({ minimumWage: 10 });
    const high = run({ minimumWage: 25 });
    expect(high.povertyRate).toBeLessThanOrEqual(low.povertyRate);
  });

  // ── Budget ──

  it("budget balance = revenue - spending - ubi - deficit", () => {
    const out = run();
    const expected = out.totalTaxRevenue - out.socialSpending - out.ubiCost - GOV_DEFICIT_Q1;
    expect(out.budgetBalance).toBeCloseTo(expected, 1);
  });

  it("social spending scales with socialSpendingPct", () => {
    const low = run({ socialSpendingPct: 30 });
    const high = run({ socialSpendingPct: 80 });
    expect(high.socialSpending).toBeGreaterThan(low.socialSpending);
  });

  // ── Custom citizen profile ──

  it("custom profile with high offshore % has loophole savings when loopholes open", () => {
    // Le profil custom est dans CITIZEN_PROFILES à l'index 8
    const custom = { ...CITIZEN_PROFILES[8], income: 200_000, netWorth: 5_000_000, offshorePct: 50 };
    CITIZEN_PROFILES[8] = custom;
    const out = run({ citizenProfileId: "custom", closeOffshoreLoophole: false });
    expect(out.citizenResult.loopholeSavings).toBeGreaterThan(0);
  });

  // ── Edge cases ──

  it("handles 0 UBI gracefully", () => {
    const out = run({ ubiAmount: 0 });
    expect(out.ubiCost).toBe(0);
    expect(out.citizenResult.ubiReceived).toBe(0);
  });

  it("handles 0% all tax rates gracefully", () => {
    const out = run({
      corporateTaxRate: 0,
      capitalGainsInclusionRate: 0,
      salesTaxRate: 0,
      wealthTaxBrackets: [{ threshold: Infinity, rate: 0 }],
      incomeTaxBrackets: [{ threshold: Infinity, federalRate: 0, quebecRate: 0 }],
    });
    expect(out.totalTaxRevenue).toBeGreaterThanOrEqual(0);
    expect(out.citizenResult.incomeTax).toBe(0);
    expect(out.citizenResult.wealthTax).toBe(0);
  });

  it("handles max UBI (3000$/month) without crashing", () => {
    const out = run({ ubiAmount: 3000 });
    expect(out.ubiCost).toBeGreaterThan(0);
    expect(out.totalTaxRevenue).toBeDefined();
  });

  it("all wealth tax brackets produce valid wealth tax for ultra-rich", () => {
    const brackets: WealthTaxBracket[] = [
      { threshold: 1_000_000, rate: 0 },
      { threshold: 5_000_000, rate: 0.5 },
      { threshold: Infinity, rate: 1.0 },
    ];
    const out = run({ wealthTaxBrackets: brackets, citizenProfileId: "ultra-rich" });
    expect(out.citizenResult.wealthTax).toBeGreaterThan(0);
  });
});

describe("data integrity", () => {
  it("actual wealth distribution has 10 deciles", () => {
    expect(ACTUAL_WEALTH_DISTRIBUTION).toHaveLength(10);
  });

  it("constant values are positive", () => {
    expect(CANADA_POPULATION).toBeGreaterThan(0);
    expect(QUEBEC_POPULATION).toBeGreaterThan(0);
    expect(CANADA_HOUSEHOLD_NET_WORTH).toBeGreaterThan(0);
    expect(GOV_DEFICIT_Q1).toBeGreaterThan(0);
    expect(QUEBEC_BUDGET).toBeGreaterThan(0);
  });

  it("citizen profiles are 9", () => {
    expect(CITIZEN_PROFILES).toHaveLength(9);
  });

  it("scenarios are 6", () => {
    expect(SCENARIOS).toHaveLength(6);
  });
});

describe("immutability and referential integrity", () => {
  it("simulate does not mutate input params", () => {
    const p = { ...DEFAULT_PARAMS };
    const pStr = JSON.stringify(p);
    simulate(p);
    expect(JSON.stringify(p)).toBe(pStr);
  });

  it("consecutive calls with same params produce identical output", () => {
    const a = run({ ubiAmount: 800, corporateTaxRate: 30 });
    const b = run({ ubiAmount: 800, corporateTaxRate: 30 });
    expect(a.giniAfter).toBe(b.giniAfter);
    expect(a.totalTaxRevenue).toBe(b.totalTaxRevenue);
    expect(a.povertyRate).toBe(b.povertyRate);
  });
});
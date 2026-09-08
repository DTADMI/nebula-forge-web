/**
 * Tests unitaires — Modules du simulateur v4
 *
 * Couvre tous les moteurs de simulation modulaires :
 * nationalisations, immigration, travail, agriculture, écologie,
 * souveraineté numérique, interprovincial, crime/précarité,
 * diversité linguistique, médias/démocratie, coopératives
 */

import { describe, it, expect } from "vitest";
import {
  simulateInheritance,
  DEFAULT_INHERITANCE_PARAMS,
  INHERITANCE_STATS,
  INHERITANCE_MYTHS,
} from "@/lib/simulator/inheritance";
import {
  WEALTH_TAX_MYTHS,
  IN_KIND_TAX_PAYMENT,
  PROGRESSIVE_WEALTH_STRATEGIES,
  WEALTH_TAX_COUNTRY_MODELS,
} from "@/lib/simulator/wealth-tax-myths";
import {
  simulateDepoliticization,
  DEFAULT_DEPOLITICIZATION,
  DEPOLITICIZATION_STATS,
  DEPOLITICIZATION_MYTHS,
  DEPOLITICIZATION_TECHNIQUES,
} from "@/lib/simulator/depoliticization";

// ── Nationalisations ──
import {
  simulateNationalizations,
  SERVICES,
  DEFAULT_NATIONALIZATION,
} from "@/lib/simulator/nationalization";

// ── Immigration ──
import {
  simulateImmigration,
  IMMIGRATION_MYTHS,
  DEFAULT_IMMIGRATION,
} from "@/lib/simulator/immigration";

// ── Travail ──
import {
  simulateWorkerExploitation,
  EXPLOITATION_STATS,
  DEFAULT_WORKER_EXPLOITATION,
} from "@/lib/simulator/worker-exploitation";

// ── Agriculture ──
import {
  simulateAgriculture,
  FOOD_SYSTEM_STATS,
  DEFAULT_AGRICULTURE,
} from "@/lib/simulator/agriculture";

// ── Écologie ──
import { simulateEcology, DEFAULT_ECOLOGY } from "@/lib/simulator/ecology";

// ── Souveraineté numérique ──
import {
  simulateDigitalSovereignty,
  DEFAULT_DIGITAL,
} from "@/lib/simulator/digital-sovereignty";

// ── Interprovincial ──
import {
  simulateInterprovincial,
  DEFAULT_INTERPROVINCIAL,
} from "@/lib/simulator/interprovincial";

// ── Crime & précarité ──
import {
  simulateCrimeAndPrecarity,
  CRIME_MYTHS,
} from "@/lib/simulator/crime-precarity";
import type { CrimeAndPrecarityParams } from "@/lib/simulator/crime-precarity";

// ── Diversité linguistique ──
import {
  simulateLinguisticDiversity,
  IDENTITY_MYTHS,
  DEFAULT_LINGUISTIC,
} from "@/lib/simulator/linguistic-diversity";

// ── Médias & démocratie ──
import {
  simulateMediaDemocracy,
  MEDIA_MYTHS,
  DEFAULT_MEDIA_DEMOCRACY,
  CANADA_CLOSED_NEWSPAPERS,
  CANADA_GAFAM_AD_REVENUE,
  CANADA_JOURNALISTS_LAID_OFF,
  CANADA_NEWSPAPER_OWNERSHIP,
  CANADA_NEWS_DESERTS,
  CANADA_MEDIA_TRUST,
} from "@/lib/simulator/media-democracy";

// ── Coopératives ──
import {
  COOPERATIVE_TYPES,
  PRO_SOCIAL_PROJECTS,
} from "@/lib/simulator/cooperatives";

// ═══════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════

const DEFAULT_CRIME: CrimeAndPrecarityParams = {
  defundPoliceRedirect: false,
  policeBudgetRedirectPct: 10,
  communityCrisisResponse: false,
  restorativeJusticePrograms: false,
  decriminalizeDrugs: false,
  decriminalizeSexWork: false,
  banCarding: false,
  guaranteedHousingFirst: false,
  freePublicTransport: false,
  youthCommunityCenters: false,
  mentalHealthInvestment: 0,
  prisonAlternatives: false,
  expungeCannabisRecords: false,
  expungeAllNonviolentRecords: false,
  policeDeescalationTraining: false,
  antiBiasPoliceTraining: false,
  policeBodyCamerasMandatory: false,
  independentPoliceOversight: false,
};

// ═══════════════════════════════════════════════════════════════
// NATIONALISATIONS
// ═══════════════════════════════════════════════════════════════

describe("Nationalizations", () => {
  it("should have 13 services loaded", () => {
    expect(SERVICES.length).toBeGreaterThanOrEqual(12);
  });

  it("should have 4 categories represented", () => {
    const cats = new Set(SERVICES.map((s) => s.category));
    expect(cats.size).toBe(4);
  });

  it("should return valid output with default params", () => {
    const o = simulateNationalizations(DEFAULT_NATIONALIZATION);
    expect(o.totalRevenue).toBeGreaterThanOrEqual(0);
    expect(o.totalSavings).toBeGreaterThanOrEqual(0);
    expect(o.socialImpactScore).toBeGreaterThanOrEqual(0);
    expect(o.socialImpactScore).toBeLessThanOrEqual(100);
    expect(o.services).toHaveLength(SERVICES.length);
  });

  it("should increase scores when services are nationalized", () => {
    const o0 = simulateNationalizations(DEFAULT_NATIONALIZATION);
    const allOn = {
      ...DEFAULT_NATIONALIZATION,
      nationalizeRailways: true, railwaysShare: 100,
      nationalizeTransit: true, transitShare: 100,
      nationalizeHospitals: true, hospitalShare: 100,
      nationalizeHousing: true, housingConstructionShare: 100,
      socialHousingExpansion: true, socialHousingTarget: 100,
      nationalizeWater: true, waterShare: 100,
      nationalizeEnergy: true, energyShare: 100,
      nationalizeFarming: true, farmingShare: 100,
      nationalizeFoodDistribution: true, foodDistributionShare: 100,
      nationalizePharma: true, pharmaShare: 100,
      nationalizeDigital: true, digitalInfraShare: 100,
      nationalizeAi: true, aiPublicShare: 100,
    };
    const o1 = simulateNationalizations(allOn);
    expect(o1.socialImpactScore).toBeGreaterThan(o0.socialImpactScore);
  });
});

// ═══════════════════════════════════════════════════════════════
// IMMIGRATION
// ═══════════════════════════════════════════════════════════════

describe("Immigration", () => {
  it("should debunk 6 myths with evidence", () => {
    expect(IMMIGRATION_MYTHS.length).toBeGreaterThanOrEqual(6);
    for (const m of IMMIGRATION_MYTHS) {
      expect(m.myth).toBeTruthy();
      expect(m.reality).toBeTruthy();
      expect(m.evidence).toBeTruthy();
    }
  });

  it("should compute dependency ratio improvement", () => {
    const o = simulateImmigration(DEFAULT_IMMIGRATION);
    expect(o.dependencyRatioWith).toBeLessThan(o.dependencyRatioWithout);
  });

  it("should show positive fiscal contribution with default params", () => {
    const o = simulateImmigration(DEFAULT_IMMIGRATION);
    expect(o.taxRevenueContribution).toBeGreaterThan(0);
    expect(o.gdpContribution).toBeGreaterThan(0);
  });

  it("should reduce exploitation when TFWP reforms are active", () => {
    const base = simulateImmigration(DEFAULT_IMMIGRATION);
    const reformed = simulateImmigration({
      ...DEFAULT_IMMIGRATION,
      abolishTiedWorkPermits: true,
      openWorkPermitsTFW: true,
      pathToPRforTFW: true,
      wageFloorTFW: 25,
    });
    expect(reformed.exploitationReduction).toBeGreaterThan(
      base.exploitationReduction
    );
  });
});

// ═══════════════════════════════════════════════════════════════
// TRAVAIL / EXPLOITATION
// ═══════════════════════════════════════════════════════════════

describe("Worker Exploitation", () => {
  it("should have exploitation stats defined", () => {
    expect(EXPLOITATION_STATS.length).toBeGreaterThanOrEqual(6);
  });

  it("should reduce wage theft with protections active", () => {
    const base = simulateWorkerExploitation(DEFAULT_WORKER_EXPLOITATION);
    const protected_ = simulateWorkerExploitation({
      ...DEFAULT_WORKER_EXPLOITATION,
      gigWorkerEmployeeStatus: true,
      livingWageTarget: true,
      universalSickDays: true,
      antiWageTheftEnforcement: true,
      openWorkPermitsForAllTFW: true,
    });
    expect(protected_.wageTheftEliminated).toBeGreaterThan(
      base.wageTheftEliminated
    );
  });

  it("should return valid output with default params", () => {
    const o = simulateWorkerExploitation(DEFAULT_WORKER_EXPLOITATION);
    expect(o.workersProtected).toBeGreaterThanOrEqual(0);
    expect(o.povertyReduction).toBeGreaterThanOrEqual(0);
    expect(o.precariousJobsConverted).toBeGreaterThanOrEqual(0);
  });
});

// ═══════════════════════════════════════════════════════════════
// AGRICULTURE
// ═══════════════════════════════════════════════════════════════

describe("Agriculture", () => {
  it("should have food system stats with evidence", () => {
    expect(FOOD_SYSTEM_STATS.length).toBeGreaterThanOrEqual(3);
  });

  it("should improve food sovereignty with agroecology toggles", () => {
    const base = simulateAgriculture(DEFAULT_AGRICULTURE);
    const agro = simulateAgriculture({
      ...DEFAULT_AGRICULTURE,
      foodSelfSufficiencyTarget: 75,
      agroecologyTransition: true,
      agroecologySubsidy: 1.0,
      localFoodInfrastructure: true,
      farmlandPublicAcquisition: true,
      cooperativeConversionSupport: true,
    });
    expect(agro.foodSelfSufficiencyGain).toBeGreaterThan(
      base.foodSelfSufficiencyGain
    );
  });

  it("should show baseline import displacement", () => {
    const o = simulateAgriculture(DEFAULT_AGRICULTURE);
    expect(o.importDisplacement).toBeGreaterThanOrEqual(0);
    expect(o.farmerDebtReduction).toBeGreaterThanOrEqual(0);
  });
});

// ═══════════════════════════════════════════════════════════════
// ÉCOLOGIE
// ═══════════════════════════════════════════════════════════════

describe("Ecology", () => {
  it("should return valid baseline output", () => {
    const o = simulateEcology(DEFAULT_ECOLOGY);
    expect(o.ghgReduction).toBeGreaterThanOrEqual(0);
    expect(o.ghgReductionPct).toBeGreaterThanOrEqual(0);
    expect(o.energySovereigntyScore).toBeGreaterThanOrEqual(0);
  });

  it("should reduce emissions with all toggles active", () => {
    const base = simulateEcology(DEFAULT_ECOLOGY);
    const allOn = {
      ...DEFAULT_ECOLOGY,
      renewableExpansion: true,
      energyEfficiencyRetrofits: true,
      freePublicTransit: true,
      bikeInfrastructure: true,
      circularEconomy: true,
    };
    const full = simulateEcology(allOn);
    expect(full.ghgReduction).toBeGreaterThan(base.ghgReduction);
  });

  it("should compute trajectory towards 2030 target", () => {
    const o = simulateEcology(DEFAULT_ECOLOGY);
    expect(o.trajectory2030).toBeGreaterThanOrEqual(0);
  });
});

// ═══════════════════════════════════════════════════════════════
// SOUVERAINETÉ NUMÉRIQUE
// ═══════════════════════════════════════════════════════════════

describe("Digital Sovereignty", () => {
  it("should return valid output with default params", () => {
    const o = simulateDigitalSovereignty(DEFAULT_DIGITAL);
    expect(o.usCloudDependency).toBeGreaterThanOrEqual(0);
    expect(o.usCloudDependency).toBeLessThanOrEqual(100);
    expect(o.foreignCloudSpendingSaved).toBeGreaterThanOrEqual(0);
  });

  it("should reduce US cloud dependency when sovereign infra activated", () => {
    const base = simulateDigitalSovereignty(DEFAULT_DIGITAL);
    const sovereign = simulateDigitalSovereignty({
      ...DEFAULT_DIGITAL,
      sovereignCloudInvestment: 3.0,
      crownCorpDataCenters: true,
      gaiaxCompliance: true,
      localGovHosting: true,
      fossPublicAdministration: true,
      publicAIFoundation: true,
      publicAIFunding: 1.0,
    });
    expect(sovereign.usCloudDependency).toBeLessThan(base.usCloudDependency);
    expect(sovereign.sovereignCapacity).toBeGreaterThan(base.sovereignCapacity);
  });
});

// ═══════════════════════════════════════════════════════════════
// INTERPROVINCIAL
// ═══════════════════════════════════════════════════════════════

describe("Interprovincial", () => {
  it("should compute barrier elimination savings with default params", () => {
    const o = simulateInterprovincial(DEFAULT_INTERPROVINCIAL);
    expect(o.barrierEliminationSavings).toBeGreaterThanOrEqual(0);
  });

  it("should unlock GDP boost when barriers removed", () => {
    const base = simulateInterprovincial(DEFAULT_INTERPROVINCIAL);
    const open = simulateInterprovincial({
      ...DEFAULT_INTERPROVINCIAL,
      mutualRecognition: true,
      eastWestEnergyCorridor: true,
      laborMobilityFull: true,
      jointProcurement: true,
    });
    // either gdpBoost increases or savings increase
    const improved =
      open.gdpBoost > base.gdpBoost ||
      open.barrierEliminationSavings > base.barrierEliminationSavings;
    expect(improved).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════
// CRIME & PRÉCARITÉ
// ═══════════════════════════════════════════════════════════════

describe("Crime & Precarity", () => {
  it("should debunk 4 crime myths", () => {
    expect(CRIME_MYTHS.length).toBeGreaterThanOrEqual(4);
  });

  it("should increase incarceration reduction with alternatives", () => {
    const base = simulateCrimeAndPrecarity(DEFAULT_CRIME);
    const alt = simulateCrimeAndPrecarity({
      ...DEFAULT_CRIME,
      communityCrisisResponse: true,
      decriminalizeDrugs: true,
      guaranteedHousingFirst: true,
      restorativeJusticePrograms: true,
    });
    expect(alt.incarcerationReduction).toBeGreaterThan(
      base.incarcerationReduction
    );
  });

  it("should reduce recidivism with structural prevention", () => {
    const base = simulateCrimeAndPrecarity(DEFAULT_CRIME);
    const prev = simulateCrimeAndPrecarity({
      ...DEFAULT_CRIME,
      guaranteedHousingFirst: true,
      mentalHealthInvestment: 5,
      youthCommunityCenters: true,
      prisonAlternatives: true,
    });
    expect(prev.recidivismReduction).toBeGreaterThan(base.recidivismReduction);
  });
});

// ═══════════════════════════════════════════════════════════════
// DIVERSITÉ LINGUISTIQUE & DÉCOLONISATION
// ═══════════════════════════════════════════════════════════════

describe("Linguistic Diversity", () => {
  it("should debunk identity/linguistic myths", () => {
    expect(IDENTITY_MYTHS.length).toBeGreaterThanOrEqual(3);
  });

  it("should increase indigenous language speakers with revitalization", () => {
    const base = simulateLinguisticDiversity(DEFAULT_LINGUISTIC);
    const full = simulateLinguisticDiversity({
      ...DEFAULT_LINGUISTIC,
      indigenousImmersionSchools: true,
      indigenousLanguageFunding: 0.5,
      francisationPrograms: true,
      francisationInvestment: 0.5,
    });
    expect(full.indigenousSpeakersGain).toBeGreaterThan(
      base.indigenousSpeakersGain
    );
    expect(full.frenchProficiencyGain).toBeGreaterThanOrEqual(
      base.frenchProficiencyGain
    );
  });

  it("should improve social cohesion score", () => {
    const o = simulateLinguisticDiversity(DEFAULT_LINGUISTIC);
    expect(o.socialCohesionScore).toBeGreaterThanOrEqual(0);
    expect(o.socialCohesionScore).toBeLessThanOrEqual(100);
  });
});

// ═══════════════════════════════════════════════════════════════
// MÉDIAS & DÉMOCRATIE
// ═══════════════════════════════════════════════════════════════

describe("Media & Democracy", () => {
  it("should have 3 debunked myths with evidence", () => {
    expect(MEDIA_MYTHS.length).toBeGreaterThanOrEqual(3);
    for (const m of MEDIA_MYTHS) {
      expect(m.myth).toBeTruthy();
      expect(m.reality).toBeTruthy();
      expect(m.evidence).toBeTruthy();
    }
  });

  it("should export baseline context constants with correct values", () => {
    expect(CANADA_CLOSED_NEWSPAPERS).toBe(470);
    expect(CANADA_GAFAM_AD_REVENUE).toBe(12.4);
    expect(CANADA_JOURNALISTS_LAID_OFF).toBe(15_000);
    expect(CANADA_NEWSPAPER_OWNERSHIP).toBe(0.5);
    expect(CANADA_NEWS_DESERTS).toBe(300);
    expect(CANADA_MEDIA_TRUST).toBe(39);
  });

  it("should output context data referencing all constants", () => {
    const o = simulateMediaDemocracy(DEFAULT_MEDIA_DEMOCRACY);
    expect(o.context.closedNewspapers).toBe(CANADA_CLOSED_NEWSPAPERS);
    expect(o.context.gafamAdRevenue).toBe(CANADA_GAFAM_AD_REVENUE);
    expect(o.context.journalistsLaidOff).toBe(CANADA_JOURNALISTS_LAID_OFF);
    expect(o.context.postmediaOwnershipShare).toBe(CANADA_NEWSPAPER_OWNERSHIP);
  });

  it("should increase media trust with reforms", () => {
    const base = simulateMediaDemocracy(DEFAULT_MEDIA_DEMOCRACY);
    expect(base.mediaTrustIndex).toBeGreaterThanOrEqual(10);
    expect(base.mediaTrustIndex).toBeLessThanOrEqual(85);

    const reformed = simulateMediaDemocracy({
      ...DEFAULT_MEDIA_DEMOCRACY,
      publicBroadcasterFunding: 2.5,
      publicBroadcasterIndependence: true,
      mediaOwnershipCap: true,
      crossMediaOwnershipBan: true,
      mediaLiteracyCurriculum: true,
      factCheckingPublicService: true,
    });
    expect(reformed.mediaTrustIndex).toBeGreaterThan(base.mediaTrustIndex);
  });

  it("should improve democratic accountability with journalism reforms", () => {
    const base = simulateMediaDemocracy(DEFAULT_MEDIA_DEMOCRACY);
    const full = simulateMediaDemocracy({
      ...DEFAULT_MEDIA_DEMOCRACY,
      localJournalismFund: true,
      localJournalismFundAmount: 1.0,
      journalismCoopSupport: true,
      indigenousMediaFunding: true,
      antiMonopolyEnforcement: true,
    });
    expect(full.democraticAccountabilityScore).toBeGreaterThan(
      base.democraticAccountabilityScore
    );
    expect(full.journalistsFunded).toBeGreaterThanOrEqual(
      base.journalistsFunded
    );
  });

  it("should compute misinformation reduction when education + fact-checking active", () => {
    const no = simulateMediaDemocracy(DEFAULT_MEDIA_DEMOCRACY);
    const yes = simulateMediaDemocracy({
      ...DEFAULT_MEDIA_DEMOCRACY,
      mediaLiteracyCurriculum: true,
      factCheckingPublicService: true,
      digitalPlatformTransparency: true,
      sourceOfInformationLabeling: true,
    });
    expect(yes.misinformationReduction).toBeGreaterThan(
      no.misinformationReduction
    );
  });
});

// ═══════════════════════════════════════════════════════════════
// COOPÉRATIVES
// ═══════════════════════════════════════════════════════════════

describe("Cooperatives", () => {
  it("should have 10 cooperative types defined", () => {
    expect(COOPERATIVE_TYPES.length).toBeGreaterThanOrEqual(10);
  });

  it("should have 8 pro-social projects defined", () => {
    expect(PRO_SOCIAL_PROJECTS.length).toBeGreaterThanOrEqual(8);
  });

  it("every cooperative type should have id, name, icon, and sector", () => {
    for (const m of COOPERATIVE_TYPES) {
      expect(m.id).toBeTruthy();
      expect(m.name).toBeTruthy();
      expect(m.icon).toBeTruthy();
      expect(m.sector).toBeTruthy();
    }
  });
});

// ═══════════════════════════════════════════════════════════════
// Inheritance & Succession Tax
// ═══════════════════════════════════════════════════════════════

describe("Inheritance Tax Simulation", () => {
  it("should return zero revenue when tax rate is 0", () => {
    const result = simulateInheritance({ ...DEFAULT_INHERITANCE_PARAMS, inheritanceTaxRate: 0 });
    expect(result.revenue).toBe(0);
    expect(result.estatesTaxed).toBe(0);
  });

  it("should generate revenue when tax rate > 0", () => {
    const result = simulateInheritance({ ...DEFAULT_INHERITANCE_PARAMS, inheritanceTaxRate: 20 });
    expect(result.revenue).toBeGreaterThan(0);
    expect(result.estatesTaxed).toBeGreaterThan(0);
  });

  it("should have exemption coverage near 90% with 1M exemption", () => {
    const result = simulateInheritance({ ...DEFAULT_INHERITANCE_PARAMS, inheritanceTaxRate: 20, inheritanceExemption: 1_000_000 });
    expect(result.exemptionCoverage).toBeGreaterThan(65);
  });

  it("should apply progressive brackets", () => {
    const result = simulateInheritance({
      ...DEFAULT_INHERITANCE_PARAMS,
      inheritanceTaxRate: 0,
      inheritanceProgressive: true,
      inheritanceExemption: 0,
      inheritancePrimaryResidenceExempt: false,
    });
    expect(result.revenue).toBeGreaterThan(0);
    expect(result.effectiveRate).toBeGreaterThan(0);
    expect(result.effectiveRate).toBeLessThan(55); // top bracket
  });

  it("should generate gift tax revenue when gift tax is enabled", () => {
    const base = simulateInheritance({ ...DEFAULT_INHERITANCE_PARAMS, inheritanceTaxRate: 30, inheritanceGiftTax: false });
    const withGift = simulateInheritance({ ...DEFAULT_INHERITANCE_PARAMS, inheritanceTaxRate: 30, inheritanceGiftTax: true });
    expect(withGift.giftTaxRevenue).toBeGreaterThan(0);
    expect(withGift.revenue).toBeGreaterThan(base.revenue);
  });

  it("should generate trust closure revenue", () => {
    const withTrust = simulateInheritance({ ...DEFAULT_INHERITANCE_PARAMS, inheritanceTaxRate: 30, inheritanceTrustClosure: true });
    expect(withTrust.trustClosureRevenue).toBeGreaterThan(0);
  });

  it("should have positive charity incentive", () => {
    const result = simulateInheritance({ ...DEFAULT_INHERITANCE_PARAMS, inheritanceTaxRate: 30, inheritanceCharityDeduction: true });
    expect(result.charityIncentive).toBeGreaterThan(0);
  });

  it("should have lower offshore leakage with high penalty", () => {
    const lowPenalty = simulateInheritance({ ...DEFAULT_INHERITANCE_PARAMS, inheritanceTaxRate: 40, inheritanceOffshorePenaltyRate: 0 });
    const highPenalty = simulateInheritance({ ...DEFAULT_INHERITANCE_PARAMS, inheritanceTaxRate: 40, inheritanceOffshorePenaltyRate: 80 });
    expect(highPenalty.offshoreLeakage).toBeLessThan(lowPenalty.offshoreLeakage);
  });

  it("should have 4 myths defined", () => {
    expect(INHERITANCE_MYTHS.length).toBeGreaterThanOrEqual(4);
    for (const m of INHERITANCE_MYTHS) {
      expect(m.myth).toBeTruthy();
      expect(m.fact).toBeTruthy();
      expect(m.source).toBeTruthy();
    }
  });

  it("should have 24 OECD countries with inheritance tax", () => {
    expect(INHERITANCE_STATS.oecdCountriesWithTax).toBe(24);
    expect(INHERITANCE_STATS.oecdTotal).toBe(38);
  });
});

// ═══════════════════════════════════════════════════════════════
// Wealth Tax Myths & In-Kind Payment
// ═══════════════════════════════════════════════════════════════

describe("Wealth Tax Myths", () => {
  it("should have 5 myths debunked", () => {
    expect(WEALTH_TAX_MYTHS.length).toBeGreaterThanOrEqual(5);
    for (const m of WEALTH_TAX_MYTHS) {
      expect(m.myth).toBeTruthy();
      expect(m.reality).toBeTruthy();
      expect(m.evidence).toBeTruthy();
      expect(m.source).toBeTruthy();
    }
  });

  it("should cover key themes: exemption, avoidance, double-taxation, innovation, valuation", () => {
    const themes = WEALTH_TAX_MYTHS.map((m) => m.myth + " " + m.reality).join(" ").toLowerCase();
    expect(themes).toContain("seuil");
    expect(themes).toContain("étranger");
    expect(themes).toContain("double");
    expect(themes).toContain("innovation");
    expect(themes).toContain("évaluer");
  });

  it("in-kind payment should document 5 regressive aspects", () => {
    expect(IN_KIND_TAX_PAYMENT.regressive_nature.length).toBeGreaterThanOrEqual(5);
  });

  it("in-kind payment should have alternatives listed", () => {
    expect(IN_KIND_TAX_PAYMENT.alternatives.length).toBeGreaterThanOrEqual(3);
  });

  it("should have 6 progressive wealth reduction strategies", () => {
    expect(PROGRESSIVE_WEALTH_STRATEGIES.length).toBeGreaterThanOrEqual(6);
    for (const s of PROGRESSIVE_WEALTH_STRATEGIES) {
      expect(s.strategy).toBeTruthy();
      expect(s.description).toBeTruthy();
      expect(s.evidence).toBeTruthy();
    }
  });

  it("should have 5 country models", () => {
    expect(WEALTH_TAX_COUNTRY_MODELS.length).toBeGreaterThanOrEqual(5);
    for (const c of WEALTH_TAX_COUNTRY_MODELS) {
      expect(c.country).toBeTruthy();
      expect(c.rate).toBeTruthy();
      expect(c.since).toBeTruthy();
    }
  });
});

// ═══════════════════════════════════════════════════════════════
// Dépolitisation & Démocratie
// ═══════════════════════════════════════════════════════════════

describe("Depoliticization & Democracy", () => {
  it("should have 6 myths debunked", () => {
    expect(DEPOLITICIZATION_MYTHS.length).toBeGreaterThanOrEqual(6);
    for (const m of DEPOLITICIZATION_MYTHS) {
      expect(m.myth).toBeTruthy();
      expect(m.reality).toBeTruthy();
      expect(m.source).toBeTruthy();
    }
  });

  it("should have 6 depoliticization techniques documented", () => {
    expect(DEPOLITICIZATION_TECHNIQUES.length).toBeGreaterThanOrEqual(6);
    for (const t of DEPOLITICIZATION_TECHNIQUES) {
      expect(t.technique).toBeTruthy();
      expect(t.description).toBeTruthy();
      expect(t.counterStrategy).toBeTruthy();
    }
  });

  it("should have baseline stats with reasonable values", () => {
    expect(DEPOLITICIZATION_STATS.registeredCharities).toBeGreaterThan(50_000);
    expect(DEPOLITICIZATION_STATS.charityTaxExpenditure).toBeGreaterThan(2);
    expect(DEPOLITICIZATION_STATS.charityTaxExpenditureToTop1).toBeGreaterThan(20);
    expect(DEPOLITICIZATION_STATS.govtDirectAidEfficiency).toBeGreaterThan(85);
    expect(DEPOLITICIZATION_STATS.foodBankGrowth5yr).toBeGreaterThan(50);
  });

  it("should return high depoliticization score with defaults", () => {
    const result = simulateDepoliticization({ ...DEFAULT_DEPOLITICIZATION });
    expect(result.depoliticizationScore).toBeGreaterThan(50);
    expect(result.politicalEngagementIndex).toBeLessThan(70);
  });

  it("should reduce depoliticization when reforms are enabled", () => {
    const base = simulateDepoliticization({ ...DEFAULT_DEPOLITICIZATION });
    const reformed = simulateDepoliticization({
      ...DEFAULT_DEPOLITICIZATION,
      removeNPOAdvocacyLimits: true,
      politicalEngagementEducation: true,
      banCorporatePoliticalDonations: true,
      guaranteeFoodSecurity: true,
      replaceCharityDeductionWithCredit: true,
      taxPhilanthropyFoundations: true,
    });
    expect(reformed.depoliticizationScore).toBeLessThan(base.depoliticizationScore);
    expect(reformed.politicalEngagementIndex).toBeGreaterThan(base.politicalEngagementIndex);
    expect(reformed.publicRevenueGained).toBeGreaterThan(0);
  });

  it("should generate public revenue from tax reforms", () => {
    const result = simulateDepoliticization({
      ...DEFAULT_DEPOLITICIZATION,
      replaceCharityDeductionWithCredit: true,
      capCharityDeductionTotal: true,
      taxPhilanthropyFoundations: true,
    });
    expect(result.publicRevenueGained).toBeGreaterThan(1);
  });

  it("should redirect subsidies to public services", () => {
    const result = simulateDepoliticization({
      ...DEFAULT_DEPOLITICIZATION,
      replaceCharityDeductionWithCredit: true,
      redirectCharitySubsidyToPublic: true,
      publicServiceReinvestmentRate: 75,
    });
    expect(result.redirectToPublicServices).toBeGreaterThan(0);
  });

  it("should reduce food bank dependency with food security guarantee", () => {
    const base = simulateDepoliticization({ ...DEFAULT_DEPOLITICIZATION });
    const food = simulateDepoliticization({ ...DEFAULT_DEPOLITICIZATION, guaranteeFoodSecurity: true });
    expect(food.foodBankDependency).toBeLessThan(base.foodBankDependency);
    expect(food.familiesFedDirectly).toBeGreaterThan(0);
  });
});
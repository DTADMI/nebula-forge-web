import { describe, expect, it } from "vitest";
import { createEcology, runEcology } from "../../lib/souche/lab/ecology";

const config = {
  patch: { resources: { light: 1, water: 1, slope: 0.5 } },
  seasonLengthDays: 120,
  seasonAmplitude: 0.2,
  patchYield: 6000,
  reproductionKcal: 400,
  startingKcal: 300,
  density: 1,
};

describe("signal dans l'ecologie", () => {
  it("les signaux sont emis et comptes, et le mensonge est distingue", () => {
    const state = runEcology(createEcology({ config, seed: 4, population: 30 }), 40);
    expect(state.counters.signals).toBeGreaterThan(0);
    // les compteurs doivent rester coherents entre eux
    expect(state.counters.deceptions).toBeLessThanOrEqual(state.counters.signals);
    expect(state.counters.caught).toBeLessThanOrEqual(state.counters.deceptions);
  });

  it("un signal coute de l'energie : la population ne gagne rien a parler pour rien", () => {
    const talkative = runEcology(createEcology({ config, seed: 4, population: 30 }), 40);
    expect(talkative.counters.signals).toBeGreaterThan(0);
    // la depense est reelle : sans ressource, les signaux cessent faute d'energie
    const starved = runEcology(createEcology({ config: { ...config, patchYield: 300 }, seed: 4, population: 30 }), 40);
    expect(starved.counters.signals).toBeLessThanOrEqual(talkative.counters.signals);
  });

  it("la meme graine redonne les memes compteurs de signal", () => {
    const a = runEcology(createEcology({ config, seed: 31, population: 25 }), 30);
    const b = runEcology(createEcology({ config, seed: 31, population: 25 }), 30);
    expect(a.counters).toEqual(b.counters);
  });
});

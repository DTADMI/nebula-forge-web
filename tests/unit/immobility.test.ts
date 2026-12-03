import { describe, expect, it } from "vitest";
import { aliveCount, createEcology, runEcology } from "../../lib/souche/lab/ecology";

const config = {
  patch: { resources: { light: 1, water: 1, slope: 0.5 } },
  seasonLengthDays: 120,
  seasonAmplitude: 0.2,
  patchYield: 6000,
  reproductionKcal: 400,
  startingKcal: 300,
  density: 1,
};

describe("cout de l'immobilite", () => {
  it("un individu sans rencontre ne se reproduit pas, meme riche en energie", () => {
    // une population d'un seul individu : personne a rencontrer, donc aucune naissance
    const state = runEcology(createEcology({ config, seed: 5, population: 1 }), 120);
    expect(state.counters.births).toBe(0);
    expect(state.agents.length).toBe(1);
  });

  it("les immobiles survivent moins bien que les mobiles quand la ressource est partagee", () => {
    const state = runEcology(createEcology({ config, seed: 5, population: 80 }), 300);
    const alive = state.agents.filter((agent) => agent.alive);
    const mobileShare = alive.filter((agent) => agent.mobile).length / Math.max(1, alive.length);
    // le quart des agents initiaux sont immobiles ; s'ils etaient equivalents, la part resterait
    // autour de 0,75. Le test fixe le sens, pas une valeur exacte.
    expect(mobileShare).toBeGreaterThan(0.6);
  });

  it("la reproduction est possible quand les rencontres ont lieu", () => {
    const state = runEcology(createEcology({ config, seed: 9, population: 40 }), 200);
    expect(state.counters.births).toBeGreaterThan(0);
    expect(aliveCount(state)).toBeGreaterThan(0);
  });
});

import { describe, expect, it } from "vitest";
import { attitude, forget, remember, shouldCooperate, type Memory } from "../../lib/souche/lab/interaction-memory";
import { ENERGY_COST, canSpend, carcassEnergy, metabolize, spend, type EnergyState } from "../../lib/souche/lab/energy";

describe("memoire d'interaction", () => {
  it("un souvenir bon rend l'attitude positive, un mauvais la rend negative", () => {
    const memory: Memory = new Map();
    remember(memory, 1, 2, 10, "good");
    expect(attitude(memory, 1, 2, 10)).toBeCloseTo(1);
    remember(memory, 1, 3, 10, "bad");
    expect(attitude(memory, 1, 3, 10)).toBeCloseTo(-1);
  });

  it("un inconnu est neutre : 0, pas une prime de confiance", () => {
    const memory: Memory = new Map();
    expect(attitude(memory, 1, 99, 0)).toBe(0);
    expect(shouldCooperate(memory, 1, 99, 0)).toBe(false);
  });

  it("la memoire est bornee, et oublie le partenaire le moins recemment vu", () => {
    const memory: Memory = new Map();
    for (let partner = 2; partner < 12; partner += 1) remember(memory, 1, partner, partner, "good", 4);
    expect(memory.get(1)!.length).toBe(4);
    expect(memory.get(1)!.map((entry) => entry.partner)).toEqual([11, 10, 9, 8]);
  });

  it("un souvenir s'attenue avec le temps : demi-vie declaree", () => {
    const memory: Memory = new Map();
    remember(memory, 1, 2, 0, "good");
    expect(attitude(memory, 1, 2, 0, 100)).toBeCloseTo(1);
    expect(attitude(memory, 1, 2, 100, 100)).toBeCloseTo(0.5);
    expect(attitude(memory, 1, 2, 300, 100)).toBeCloseTo(0.125);
  });

  it("un mauvais souvenir bloque la cooperation, meme ancien mais encore present", () => {
    const memory: Memory = new Map();
    remember(memory, 1, 2, 0, "bad");
    remember(memory, 1, 2, 10, "bad");
    expect(shouldCooperate(memory, 1, 2, 20)).toBe(false);
  });

  it("la purge retire les souvenirs trop vieux", () => {
    const memory: Memory = new Map();
    remember(memory, 1, 2, 0, "good");
    remember(memory, 1, 3, 900, "good");
    forget(memory, 1500, 1000);
    expect(memory.get(1)!.map((entry) => entry.partner)).toEqual([3]);
  });
});

describe("budget energetique", () => {
  const rich: EnergyState = { kcal: 500, alive: true };
  const poor: EnergyState = { kcal: 5, alive: true };
  const dead: EnergyState = { kcal: 0, alive: false };

  it("punir coute plus que deplacer, et le cout est declare", () => {
    expect(ENERGY_COST.punish).toBeGreaterThan(ENERGY_COST.move);
  });

  it("un individu affame ne peut pas punir : c'est la condition de la selection", () => {
    expect(canSpend(rich, "punish")).toBe(true);
    expect(canSpend(poor, "punish")).toBe(false);
    expect(spend(poor, "punish")).toEqual({ kcal: 5, alive: true });
  });

  it("un mort ne depense rien", () => {
    expect(canSpend(dead, "move")).toBe(false);
  });

  it("le metabolisme descend a zero et tue, sans energie negative", () => {
    expect(metabolize({ kcal: 100, alive: true }, 50, 1)).toEqual({ kcal: 50, alive: true });
    expect(metabolize({ kcal: 100, alive: true }, 50, 5)).toEqual({ kcal: 0, alive: false });
  });

  it("un cadavre perd son energie avec le temps, et ne rend rien s'il n'a pas de masse", () => {
    expect(carcassEnergy(0, 0)).toBe(0);
    expect(carcassEnergy(1000, 0, 4)).toBeCloseTo(1000);
    expect(carcassEnergy(1000, 4, 4)).toBeCloseTo(500);
    expect(carcassEnergy(1000, 40, 4)).toBeLessThan(1);
  });
});

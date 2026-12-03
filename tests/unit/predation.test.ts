import { describe, expect, it } from "vitest";
import { encounter, type Individual } from "../../lib/souche/lab/predation";
import { remember, type Memory } from "../../lib/souche/lab/interaction-memory";

const actor = (over: Partial<Individual> = {}): Individual => ({
  id: 1, energy: { kcal: 500, alive: true }, traits: { aggression: 0.9, strength: 1, altruism: 0 }, bodyKcal: 300, ...over,
});
const target = (over: Partial<Individual> = {}): Individual => ({
  id: 2, energy: { kcal: 500, alive: true }, traits: { aggression: 0, strength: 0.5, altruism: 0 }, bodyKcal: 300, ...over,
});

describe("rencontre entre deux individus", () => {
  it("sans nourriture, un agressif qui peut payer attaque et tue une proie plus faible", () => {
    const memory: Memory = new Map();
    const out = encounter({ actor: actor(), target: target(), memory, step: 0, foodKcal: 0 });
    expect(out.result.kind).toBe("attack");
    expect(out.result.targetKilled).toBe(true);
    expect(out.result.gainActor).toBe(300);
    expect(out.target.energy.alive).toBe(false);
  });

  it("un affame ne peut pas payer l'attaque : il n'attaque donc pas", () => {
    const memory: Memory = new Map();
    const out = encounter({ actor: actor({ energy: { kcal: 5, alive: true } }), target: target(), memory, step: 0, foodKcal: 0 });
    expect(out.result.kind).not.toBe("attack");
    expect(out.result.reason).toMatch(/moyens/);
  });

  it("la nourriture disponible evite le conflit : on mange au lieu de tuer", () => {
    const memory: Memory = new Map();
    const out = encounter({ actor: actor(), target: target(), memory, step: 0, foodKcal: 150 });
    expect(out.result.kind).toBe("share");
    expect(out.result.targetKilled).toBe(false);
    expect(out.actor.energy.kcal).toBeGreaterThan(500);
  });

  it("la reciprocite memorisee fait aider meme sans predisposition", () => {
    const memory: Memory = new Map();
    remember(memory, 1, 2, 0, "good");
    const out = encounter({ actor: actor({ traits: { aggression: 0, strength: 1, altruism: 0 } }), target: target(), memory, step: 10, foodKcal: 0, kin: 0.5 });
    expect(out.result.kind).toBe("help");
    expect(out.result.reason).toMatch(/reciprocite/);
  });

  it("sans souvenir ni predisposition, et hors parente, il ne se passe rien", () => {
    const memory: Memory = new Map();
    const out = encounter({ actor: actor({ traits: { aggression: 0, strength: 1, altruism: 0 } }), target: target(), memory, step: 0, foodKcal: 0, kin: 0 });
    expect(out.result.kind).toBe("ignore");
  });

  it("une attaque laisse un mauvais souvenir chez la cible, ce qui prepare la riposte", () => {
    const memory: Memory = new Map();
    encounter({ actor: actor(), target: target(), memory, step: 5, foodKcal: 0 });
    const entries = memory.get(2) ?? [];
    expect(entries[0]?.partner).toBe(1);
    expect(entries[0]?.bad).toBe(1);
  });
});

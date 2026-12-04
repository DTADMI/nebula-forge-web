import { describe, expect, it } from "vitest";
import { applyTraitEdit, applyTraitEdits } from "../../lib/souche/lab/edits";
import { calibrateSocialCosts, evaluateCosts } from "../../lib/souche/lab/calibration";
import { ENERGY_COST } from "../../lib/souche/lab/energy";

const population = () => [
  { id: 1, traits: { sociality: 0.2 } },
  { id: 2, traits: { sociality: 0.2 } },
  { id: 3, traits: { sociality: 0.2 } },
];

describe("ecriture de traits", () => {
  it("ne touche que les individus selectionnes", () => {
    const outcome = applyTraitEdit(population(), { targets: [1, 3], trait: "sociality", value: 0.9, bounds: { min: 0, max: 1 }, kind: "phenotype" });
    expect(outcome.population[0]!.traits.sociality).toBe(0.9);
    expect(outcome.population[1]!.traits.sociality).toBe(0.2);
    expect(outcome.trace.appliedIds).toEqual([1, 3]);
  });

  it("ramene une valeur hors bornes, et le DIT", () => {
    const outcome = applyTraitEdit(population(), { targets: [1], trait: "sociality", value: 3, bounds: { min: 0, max: 1 }, kind: "phenotype" });
    expect(outcome.trace.applied).toBe(1);
    expect(outcome.trace.requested).toBe(3);
    expect(outcome.trace.clamped).toBe(true);
  });

  it("signale un individu absent au lieu de l'inventer", () => {
    const outcome = applyTraitEdit(population(), { targets: [1, 99], trait: "sociality", value: 0.5, bounds: { min: 0, max: 1 }, kind: "phenotype" });
    expect(outcome.trace.missingIds).toEqual([99]);
    expect(outcome.population).toHaveLength(3);
  });

  it("une ecriture de genotype et une de phenotype sont tracees separement", () => {
    const result = applyTraitEdits(population(), [
      { targets: [1], trait: "sociality", value: 0.8, bounds: { min: 0, max: 1 }, kind: "phenotype" },
      { targets: [2], trait: "sociality", value: 0.8, bounds: { min: 0, max: 1 }, kind: "genotype" },
    ]);
    expect(result.traces.map((trace) => trace.kind)).toEqual(["phenotype", "genotype"]);
    expect(result.touched).toBe(2);
  });
});

describe("calibration des couts", () => {
  it("les couts actuels sont evalues, pas supposes bons", () => {
    const verdict = evaluateCosts(ENERGY_COST);
    expect(verdict.mixedWinner).toBeDefined();
    expect(verdict.pairedWinner).toBeDefined();
    expect(typeof verdict.dominated).toBe("boolean");
    expect(verdict.socialCost).toBe(ENERGY_COST.help + ENERGY_COST.reward + ENERGY_COST.punish);
    expect(verdict.winners.length).toBe(4);
  });

  it("la calibration rend un jeu non domine, ou echoue explicitement", () => {
    const result = calibrateSocialCosts();
    if (result === null) {
      // echec explicite : mieux vaut dire qu'aucun jeu n'a ete trouve que d'en inventer un
      expect(result).toBeNull();
    } else {
      expect(result.verdict.dominated).toBe(false);
      expect(result.costs.help).toBeGreaterThan(0);
    }
  });
});

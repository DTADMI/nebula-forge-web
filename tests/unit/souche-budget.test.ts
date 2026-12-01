import { describe, expect, it } from "vitest";
import { presetById } from "@/lib/souche/engine";
import { PAIR_BUDGET, budgetOf } from "@/lib/souche/budget";

/**
 * Le budget ne refuse rien : il change la facon de montrer et la cadence, et il le
 * dit. Ces tests fixent les deux proprietes qui comptent : l'unite (individus x
 * sous-populations, celle du cout mesure) et la degradation (jamais un refus).
 */
describe("budget de calcul du laboratoire", () => {
  it("compte en paires, pas en individus", () => {
    expect(budgetOf({ individualsPerDeme: 300, demes: 1 }).pairs).toBe(300);
    expect(budgetOf({ individualsPerDeme: 600, demes: 12 }).pairs).toBe(7200);
  });

  it("sous le budget : cadence normale, aucun affichage force", () => {
    const state = budgetOf({ individualsPerDeme: 300, demes: 8 });
    expect(state.overBudget).toBe(false);
    expect(state.cadenceMs).toBe(120);
    expect(state.forceAggregate).toBe(false);
  });

  it("au-dela du budget : cadence ralentie et affichage agrege, jamais un refus", () => {
    const state = budgetOf({ individualsPerDeme: 600, demes: 12 });
    expect(state.overBudget).toBe(true);
    expect(state.cadenceMs).toBeGreaterThan(120);
    expect(state.forceAggregate).toBe(true);
  });

  it("le pire cas autorise par le formulaire depasse le budget, et c'est prevu", () => {
    // 12 sous-populations de 600 est le maximum que le formulaire permet.
    const worst = budgetOf({ individualsPerDeme: 600, demes: 12 });
    expect(worst.pairs).toBeGreaterThan(PAIR_BUDGET);
    expect(worst.overBudget).toBe(true);
  });

  it("une seule sous-population ne peut pas etre agregee : on ralentit seulement", () => {
    const state = budgetOf({ individualsPerDeme: 5000, demes: 1 });
    expect(state.overBudget).toBe(true);
    expect(state.forceAggregate).toBe(false);
  });

  it("les presets livres restent sous le budget", () => {
    for (const id of ["derive", "selection", "clines", "disruption", "mouvant", "espace", "speciation", "liaison"]) {
      const preset = presetById(id);
      if (!preset) continue;
      expect(budgetOf(preset.config).overBudget, `preset ${id}`).toBe(false);
    }
  });
});

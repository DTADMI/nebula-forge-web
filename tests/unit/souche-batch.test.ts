import { describe, expect, it } from "vitest";
import { TASK_BUDGET_MS, estimateStepMs, needsSlicing, planBatch } from "@/lib/souche/batch";

/**
 * Le decoupage ne doit jamais : rendre un morceau nul, depasser le nombre demande,
 * ni figer la page au pire cas. Ces trois proprietes suffisent, et la quatrieme
 * verifie que le modele colle aux mesures reelles.
 */
describe("decoupage d'une avancee", () => {
  it("ne rend jamais un morceau nul", () => {
    for (const pairs of [0, 300, 4_000, 7_200, 100_000]) {
      expect(planBatch(10, pairs).chunk).toBeGreaterThanOrEqual(1);
    }
  });

  it("ne depasse jamais le nombre de generations demandees", () => {
    const plan = planBatch(3, 300);
    expect(plan.chunk).toBeLessThanOrEqual(3);
    expect(plan.tasks).toBeGreaterThanOrEqual(1);
  });

  it("au pire cas du formulaire, le morceau tombe au plancher d'une generation", () => {
    const plan = planBatch(10, 7_200);
    expect(plan.chunk).toBe(1);
    expect(plan.tasks).toBe(10);
    // Le plancher est reel et il est ecrit : une generation coute deja plus qu'une
    // demi-image, donc le decoupage ne peut pas descendre plus bas. C'est ce qui
    // justifie le budget de paires, pas un reglage arbitraire.
    expect(plan.estimatedStepMs).toBeGreaterThan(TASK_BUDGET_MS);
    expect(estimateStepMs(7_200)).toBeCloseTo(14.45, 1);
  });

  it("une petite population ne merite pas d'etre decoupee", () => {
    expect(needsSlicing(10, 300)).toBe(false);
    expect(needsSlicing(10, 7_200)).toBe(true);
  });

  it("le modele colle aux mesures publiees", () => {
    // 0,65 ms mesure a 300 paires ; 14,59 ms a 7 200. On tolere 20 % : c'est un
    // modele de decoupage, pas une horloge.
    expect(estimateStepMs(300)).toBeGreaterThan(0.65 * 0.8);
    expect(estimateStepMs(300)).toBeLessThan(0.65 * 1.2);
    expect(estimateStepMs(7_200)).toBeGreaterThan(14.59 * 0.8);
    expect(estimateStepMs(7_200)).toBeLessThan(14.59 * 1.2);
  });
});

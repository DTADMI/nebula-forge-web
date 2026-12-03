import { describe, expect, it } from "vitest";
import { judge, maySanction } from "../../lib/souche/lab/norms";
import { addYoung, createNest, philopatryProbability, provision, stepNest } from "../../lib/souche/lab/nests";

describe("normes et sanctions", () => {
  it("voler quand la nourriture abonde viole un attendu", () => {
    expect(judge("abundant", "stole").judgement).toBe("violated");
  });

  it("voler quand la nourriture manque ne produit aucun attendu : on ne punit pas la survie", () => {
    const verdict = judge("scarce", "stole");
    expect(verdict.judgement).not.toBe("violated");
    expect(maySanction({ ...verdict, remembersPartner: true, canPay: true }).allowed).toBe(false);
  });

  it("une sanction exige memoire et moyens, en plus de l'attendu viole", () => {
    const violated = judge("abundant", "stole");
    expect(maySanction({ ...violated, remembersPartner: false, canPay: true }).allowed).toBe(false);
    expect(maySanction({ ...violated, remembersPartner: true, canPay: false }).allowed).toBe(false);
    const ok = maySanction({ ...violated, remembersPartner: true, canPay: true });
    expect(ok.allowed).toBe(true);
    expect(ok.costMultiplier).toBeGreaterThan(0);
  });
});

describe("nid", () => {
  const config = { dependencySteps: 10, weanKcal: 100, upkeepPerStep: 2, capacityKcal: 300 };

  it("un jeune nourri est sevre apres la duree de dependance", () => {
    const nest = createNest({ id: 1, site: "riviere", kcal: 200, adults: 2 });
    addYoung(nest, 100, 0);
    let weaned: number[] = [];
    for (let step = 1; step <= 12; step += 1) {
      provision(nest, 60, config.capacityKcal);
      const result = stepNest(nest, step, config);
      weaned = [...weaned, ...result.weaned];
    }
    expect(weaned).toContain(100);
  });

  it("un jeune prive de reserve famine, et le nid vide ne stocke pas", () => {
    const nest = createNest({ id: 1, site: "sec", kcal: 0, adults: 0 });
    addYoung(nest, 7, 0);
    let starved: number[] = [];
    for (let step = 1; step <= 12; step += 1) {
      const result = stepNest(nest, step, config);
      starved = [...starved, ...result.starved];
    }
    expect(starved).toContain(7);
    expect(nest.kcal).toBe(0);
  });

  it("le nid ne depasse pas sa capacite : le trop-plein est perdu, donc c'est un cout", () => {
    const nest = createNest({ id: 1, site: "grenier", kcal: 0, adults: 3 });
    const stored = provision(nest, 1000, 300);
    expect(nest.kcal).toBe(300);
    expect(stored).toBe(300);
  });

  it("la philopatrie decroit avec la distance et croit avec les adultes presents", () => {
    expect(philopatryProbability(0, 3)).toBeGreaterThan(philopatryProbability(100, 3));
    expect(philopatryProbability(10, 4)).toBeGreaterThan(philopatryProbability(10, 1));
  });
});

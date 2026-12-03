import { describe, expect, it } from "vitest";
import { ambushAdvantage, kcalPerKg, metabolicRate, movementCost, visionAllocation } from "../../lib/souche/lab/body-and-senses";

describe("masse et cout", () => {
  it("un gros corps coute moins par kilo qu'un petit (relation de Kleiber)", () => {
    const mouse = { massKg: 0.02, baseKcalPerKg: 120 };
    const elephant = { massKg: 4000, baseKcalPerKg: 120 };
    expect(kcalPerKg(elephant)).toBeLessThan(kcalPerKg(mouse));
    // mais le total reste plus eleve pour l'elephant : les deux choses sont vraies
    expect(metabolicRate(elephant)).toBeGreaterThan(metabolicRate(mouse));
  });

  it("se deplacer coute plus que rester vivant, et le cout suit la distance", () => {
    const body = { massKg: 50, baseKcalPerKg: 60 };
    expect(movementCost(body, 100)).toBeGreaterThan(0);
    expect(movementCost(body, 200)).toBeCloseTo(2 * movementCost(body, 100));
  });

  it("une masse nulle ne divise pas par zero", () => {
    expect(Number.isFinite(kcalPerKg({ massKg: 0, baseKcalPerKg: 10 }))).toBe(true);
  });
});

describe("compromis des sens", () => {
  it("a investissement egal, elargir le champ retrecit la portee : le produit reste constant", () => {
    const wide = visionAllocation(1, 0.9);
    const narrow = visionAllocation(1, 0.1);
    expect(wide.widthDegrees * wide.rangeMetres).toBeCloseTo(narrow.widthDegrees * narrow.rangeMetres);
    expect(wide.widthDegrees).toBeGreaterThan(narrow.widthDegrees);
    expect(wide.rangeMetres).toBeLessThan(narrow.rangeMetres);
  });

  it("le champ ne depasse jamais 360 degres", () => {
    expect(visionAllocation(1000).widthDegrees).toBeLessThanOrEqual(360);
  });
});

describe("embuscade contre poursuite", () => {
  const body = { massKg: 80, baseKcalPerKg: 70 };

  it("avec des proies denses et un deplacement couteux, l'immobilite gagne", () => {
    const verdict = ambushAdvantage({ preyDensity: 1, body, attackGain: 400, pursuitMetres: 500, contactRatePerDay: 2 });
    expect(verdict.better).toBe("ambush");
  });

  it("l'embuscade gagne aussi quand les proies sont rares, si se deplacer coute : c'est le resultat observe (le predateur devient une pierre)", () => {
    const verdict = ambushAdvantage({ preyDensity: 0.05, body, attackGain: 400, pursuitMetres: 100, contactRatePerDay: 2 });
    expect(verdict.better).toBe("ambush");
    // consequence a assumer : dans ce modele, l'embuscade domine des que le mouvement a un
    // cout. Ce n'est pas un defaut du modele, c'est ce que la simulation publique a produit.
  });

  it("un deplacement gratuit ne rend pas l'embuscade meilleure : c'est le COUT qui la produit", () => {
    const cheap = ambushAdvantage({ preyDensity: 1, body: { massKg: 0.5, baseKcalPerKg: 70 }, attackGain: 400, pursuitMetres: 50, contactRatePerDay: 2 });
    expect(cheap.better).toBe("pursuit");
  });
});

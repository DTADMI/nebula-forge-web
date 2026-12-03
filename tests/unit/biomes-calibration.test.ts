import { describe, expect, it } from "vitest";
import { GENERALIST, LIGHT_SPECIALIST, averageYield, patchQuality, seasonFactor, type Patch } from "../../lib/souche/lab/biomes";
import { ambushAdvantage, kcalPerKg } from "../../lib/souche/lab/body-and-senses";

const sunny: Patch = { resources: { light: 1, water: 0.1, slope: 0.1 } };
const marsh: Patch = { resources: { light: 0.1, water: 1, slope: 0.1 } };

describe("biomes : trois axes et des saisons", () => {
  it("le specialiste gagne sur son patch et perd ailleurs, le generaliste ne gagne nulle part et ne perd jamais", () => {
    expect(patchQuality(LIGHT_SPECIALIST, sunny)).toBeGreaterThan(patchQuality(GENERALIST, sunny));
    expect(patchQuality(LIGHT_SPECIALIST, marsh)).toBeLessThan(patchQuality(GENERALIST, marsh));
  });

  it("la saison est un cycle borne entre 0 et 1", () => {
    for (const day of [0, 10, 50, 100, 200]) {
      const factor = seasonFactor(day, 120, 0.8);
      expect(factor).toBeGreaterThanOrEqual(0);
      expect(factor).toBeLessThanOrEqual(1);
    }
    expect(seasonFactor(0, 120, 0.8)).toBeCloseTo(1);
    expect(seasonFactor(60, 120, 0.8)).toBeCloseTo(0.2);
  });

  it("un patch stable favorise le specialiste, un patch qui change tout le temps favorise le generaliste", () => {
    const stable = averageYield({ specialisation: LIGHT_SPECIALIST, patches: [sunny], days: 200, switchEveryDays: 200, seasonLengthDays: 1000, amplitude: 0.1 });
    const stableGeneralist = averageYield({ specialisation: GENERALIST, patches: [sunny], days: 200, switchEveryDays: 200, seasonLengthDays: 1000, amplitude: 0.1 });
    expect(stable).toBeGreaterThan(stableGeneralist);

    const shifting = averageYield({ specialisation: LIGHT_SPECIALIST, patches: [sunny, marsh], days: 200, switchEveryDays: 1, seasonLengthDays: 1000, amplitude: 0.1 });
    const shiftingGeneralist = averageYield({ specialisation: GENERALIST, patches: [sunny, marsh], days: 200, switchEveryDays: 1, seasonLengthDays: 1000, amplitude: 0.1 });
    expect(shiftingGeneralist).toBeGreaterThan(shifting);
  });

  it("aucun patch ne fait gagner tout le monde : c'est ce qui rend la coexistence possible", () => {
    const yields = [sunny, marsh].map((patch) => ({
      light: patchQuality(LIGHT_SPECIALIST, patch),
      generalist: patchQuality(GENERALIST, patch),
    }));
    expect(yields[0]!.light).toBeGreaterThan(yields[1]!.light);
    expect(yields[1]!.generalist).toBeGreaterThan(yields[1]!.light);
  });
});

/**
 * CALIBRATION : le critere de la simulation publique des prix, « aucune recette unique ne gagne
 * tout ». Ici, la recette est une masse corporelle, et le monde est une densite de proies.
 */
describe("calibration : aucune masse ne domine partout", () => {
  it("la meilleure masse change avec la densite de proies, donc il n'y a pas de masse gagnante unique", () => {
    const masses = [0.5, 5, 50, 500];
    const best = [0.05, 0.3, 1].map((density) => {
      const scores = masses.map((massKg) => ambushAdvantage({
        preyDensity: density,
        body: { massKg, baseKcalPerKg: 70 },
        attackGain: 400,
        pursuitMetres: 300,
        contactRatePerDay: 2,
      }).ambush);
      return masses[scores.indexOf(Math.max(...scores))]!;
    });
    // au moins deux densites donnent une masse gagnante differente : pas de recette unique
    expect(new Set(best).size).toBeGreaterThan(1);
  });

  it("le cout par kilo decroit avec la masse : la grande masse n'est donc jamais gratuite", () => {
    expect(kcalPerKg({ massKg: 500, baseKcalPerKg: 70 })).toBeLessThan(kcalPerKg({ massKg: 0.5, baseKcalPerKg: 70 }));
  });
});

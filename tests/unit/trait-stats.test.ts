import { describe, expect, it } from "vitest";
import { betweenDemeVarianceShare, isSplitting, traitStats } from "../../lib/souche/lab/trait-stats";

describe("les cinq nombres d'un trait", () => {
  it("donne moyenne, mediane, ecart-type et quartiles", () => {
    const stats = traitStats([10, 20, 30, 40, 50]);
    expect(stats.mean).toBe(30);
    expect(stats.median).toBe(30);
    expect(stats.firstQuartile).toBe(20);
    expect(stats.thirdQuartile).toBe(40);
    expect(stats.standardDeviation).toBeCloseTo(Math.sqrt(200));
  });

  it("un trait vide ne divise pas par zero", () => {
    expect(traitStats([])).toMatchObject({ count: 0, mean: 0, standardDeviation: 0 });
  });

  it("la mediane resiste a une valeur extreme, la moyenne non", () => {
    const stats = traitStats([1, 1, 1, 1, 100]);
    expect(stats.median).toBe(1);
    expect(stats.mean).toBeGreaterThan(19);
  });

  it("la part entre demes vaut 1 quand chaque deme est homogene et differente", () => {
    expect(betweenDemeVarianceShare([0, 0, 10, 10], [1, 1, 2, 2])).toBeCloseTo(1);
  });

  it("la part entre demes vaut 0 quand la variation est individuelle", () => {
    // memes demes, valeurs melangees : aucune difference entre groupes
    expect(betweenDemeVarianceShare([0, 10, 0, 10], [1, 1, 2, 2])).toBeCloseTo(0);
  });

  it("une seule deme (ou aucune) donne 0, pas NaN", () => {
    expect(betweenDemeVarianceShare([1, 2, 3], [1, 1, 1])).toBe(0);
    expect(betweenDemeVarianceShare([], [])).toBe(0);
  });

  it("une population qui se scinde est signalee meme si la moyenne ne bouge pas", () => {
    const before = traitStats([1, 1, 1, 1, 1, 1]);
    const after = traitStats([0, 0, 0, 2, 2, 2]);
    expect(isSplitting(before, after)).toBe(true);
  });

  it("une population qui se deplace sans se scinder n'est pas signalee", () => {
    const before = traitStats([1, 2, 3, 4, 5]);
    const after = traitStats([11, 12, 13, 14, 15]);
    expect(isSplitting(before, after)).toBe(false);
  });
});

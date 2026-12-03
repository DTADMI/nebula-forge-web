import { describe, expect, it } from "vitest";
import { closestKin, relatedness, type Pedigree } from "../../lib/souche/lab/kinship";
import { appendFrame, appendIntervention, createRecord, replayability } from "../../lib/souche/lab/run-record";

function pedigree(rows: Array<[number, number[]]>): Pedigree {
  return new Map(rows.map(([id, parents]) => [id, { parents }]));
}

describe("parente exacte par pedigree", () => {
  // 1 et 4 = les deux grands-parents, 2 et 3 = leurs deux enfants (freres pleins),
  // 10 et 11 = les cousins germains, 20 = enfant de 10.
  const p = pedigree([
    [1, []], [4, []], [2, [1, 4]], [3, [1, 4]], [10, [2]], [11, [3]], [20, [10]],
  ]);

  it("parent et enfant : 0,5", () => {
    expect(relatedness(p, 2, 10)).toBeCloseTo(0.5);
  });

  it("freres pleins : 0,5, cousins germains : 0,125", () => {
    expect(relatedness(p, 2, 3)).toBeCloseTo(0.5);
    expect(relatedness(p, 10, 11)).toBeCloseTo(0.125);
  });

  it("oncle et neveu : 0,25, et un individu avec lui-meme : 1", () => {
    expect(relatedness(p, 3, 10)).toBeCloseTo(0.25);
    expect(relatedness(p, 10, 10)).toBe(1);
  });

  it("deux inconnus sans ancetre commun : 0", () => {
    const q = pedigree([[1, []], [2, []]]);
    expect(relatedness(q, 1, 2)).toBe(0);
  });

  it("le plus proche parent est nomme, et les inconnus sont exclus", () => {
    expect(closestKin(p, 11, [2, 20, 99])).toEqual({ id: 2, r: 0.25 });
    expect(closestKin(pedigree([[1, []], [2, []]]), 1, [2])).toBeNull();
  });
});

describe("enregistrement d'une execution", () => {
  const frame = (step: number) => ({ step, population: 100, traits: [{ mean: 1, sd: 0.1 }] });

  it("le tampon est borne et la decimation est declaree", () => {
    const record = createRecord({ version: "1.0.0", seed: 42, mode: "blind" });
    for (let step = 0; step < 1000; step += 1) appendFrame(record, frame(step), 100);
    expect(record.frames.length).toBeLessThanOrEqual(100);
    expect(record.decimation).toBeGreaterThan(1);
    expect(record.observedFrames).toBe(1000);
  });

  it("une execution non guidee refuse une intervention, et dit pourquoi", () => {
    const record = createRecord({ version: "1.0.0", seed: 42, mode: "blind" });
    const result = appendIntervention(record, { step: 3, kind: "set-parameter" });
    expect(result.accepted).toBe(false);
    expect(result.record.interventions).toHaveLength(0);
    expect(result.reason).toMatch(/non guide/);
  });

  it("une execution guidee accepte l'intervention et la date", () => {
    const record = createRecord({ version: "1.0.0", seed: 42, mode: "guided" });
    const result = appendIntervention(record, { step: 3, kind: "set-parameter" });
    expect(result.accepted).toBe(true);
    expect(result.record.interventions[0]?.step).toBe(3);
  });

  it("un enregistrement sans image, sans graine ou d'une autre version n'est pas rejouable", () => {
    const empty = createRecord({ version: "1.0.0", seed: Number.NaN, mode: "blind" });
    // deux problemes pour la meme version : aucune image, et aucune graine. La version
    // n'est un probleme que si elle differe, et c'est teste juste apres.
    expect(replayability(empty, "1.0.0").problems.length).toBe(2);
    const filled = createRecord({ version: "1.0.0", seed: 7, mode: "blind" });
    appendFrame(filled, frame(0));
    expect(replayability(filled, "1.0.0").replayable).toBe(true);
    expect(replayability(filled, "2.0.0").replayable).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { createSimulation, stepGeneration } from "../../lib/souche/engine/simulation";
import { canonicalFingerprint } from "../../lib/souche/engine/flat";
import { PRESETS } from "../../lib/souche/engine/presets";
import { runAll, type ConformanceCase } from "../../lib/souche/conformance/runner";
import casesJson from "../../lib/souche/conformance/cases.json";
import goldenJson from "../../lib/souche/conformance/golden.json";

const CASES = casesJson as unknown as ConformanceCase[];
const GOLDEN = goldenJson as unknown as Record<string, unknown>;

/**
 * BRIQUE ENERGIE (ADR-001, etape 2) : mesure avant/apres, comme la regle 7 l'exige.
 *
 * La regle 7 ne demande pas « ca marche », elle demande un chiffre d'avant et un chiffre
 * d'apres, dans le meme commit que le changement.
 */
describe("brique energie", () => {
  const config = PRESETS[0]!.config;

  it("drapeau ferme : comportement strictement identique", () => {
    let plain = createSimulation(config);
    let gated = createSimulation(config);
    for (let index = 0; index < 4; index += 1) {
      plain = stepGeneration(plain);
      gated = stepGeneration(gated, { features: { energy: false } });
    }
    expect(canonicalFingerprint(gated)).toBe(canonicalFingerprint(plain));
  });

  /**
   * Propriete trouvee en mesurant, et non decidee a l'avance : la brique compare la distance
   * d'un deme a son optimum avec celle du deme MIEUX adapte. Avec des demes equivalents (derive
   * pure), elle est donc NEUTRE, ce qui est correct : la nourriture ne favorise personne.
   * Avec des demes inegalement adaptes (clines), elle mord.
   */
  it("drapeau ouvert : neutre quand les demes sont equivalents, actif quand ils divergent", () => {
    const run = (presetConfig: typeof config, energy: boolean) => {
      let state = createSimulation(presetConfig);
      for (let index = 0; index < 4; index += 1) state = stepGeneration(state, { features: { energy } });
      return state;
    };
    const cline = PRESETS.find((preset) => preset.id === "clines")!.config;

    const uniformOff = run(config, false);
    const uniformOn = run(config, true);
    expect(canonicalFingerprint(uniformOn)).toBe(canonicalFingerprint(uniformOff));

    const clineOff = run(cline, false);
    const clineOn = run(cline, true);
    expect(canonicalFingerprint(clineOn)).not.toBe(canonicalFingerprint(clineOff));
  });

  it("mesure du pas, avant et apres, avec le chiffre ecrit dans le test", () => {
    const measure = (features: { energy: boolean }) => {
      let state = createSimulation(config);
      const started = performance.now();
      for (let index = 0; index < 5; index += 1) state = stepGeneration(state, { features });
      const per = (performance.now() - started) / 5;
      return { per, population: state.individuals.length, state };
    };
    const off = measure({ energy: false });
    const on = measure({ energy: true });
    process.stdout.write(
      `ENERGIE pas : ferme ${off.per.toFixed(2)} ms (${off.population} individus) | ouvert ${on.per.toFixed(2)} ms (${on.population} individus)\n`,
    );
    // Le budget est le meme que pour un pas de simulation : 16 ms.
    expect(off.per).toBeLessThan(16);
    expect(on.per).toBeLessThan(16);
    // Un deme mal adapte ne remplit plus sa niche : la population ne peut pas augmenter.
    expect(on.population).toBeLessThanOrEqual(off.population);
  });

  it("conformite : avec le drapeau ferme, les onze cas donnent toujours la reference", () => {
    const digests = runAll(CASES);
    for (const testCase of CASES) {
      expect(digests[testCase.id], testCase.id).toEqual(GOLDEN[testCase.id]);
    }
  });

  it("conformite v2 : les onze cas avec la brique energie produisent des empreintes differentes et stables", () => {
    const withEnergy = (state: Parameters<typeof stepGeneration>[0], options = {}) =>
      stepGeneration(state, { ...options, features: { ...(options as { features?: object }).features, energy: true } });
    const first = runAll(CASES, withEnergy as typeof stepGeneration);
    const second = runAll(CASES, withEnergy as typeof stepGeneration);
    // stable : deux executions donnent la meme chose
    expect(second).toEqual(first);
    // different de la reference sur au moins un cas : sinon la brique ne fait rien
    const changed = CASES.filter((testCase) => JSON.stringify(first[testCase.id]) !== JSON.stringify(GOLDEN[testCase.id]));
    expect(changed.length).toBeGreaterThan(0);
  });
});

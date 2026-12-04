import { describe, expect, it } from "vitest";
import { aliveCount, createEcology, ecologyFingerprint, runEcology } from "../../lib/souche/lab/ecology";

const config = (over: Partial<Parameters<typeof createEcology>[0]["config"]> = {}) => ({
  patch: { resources: { light: 1, water: 1, slope: 0.5 } },
  seasonLengthDays: 120,
  seasonAmplitude: 0.2,
  patchYield: 6000,
  reproductionKcal: 400,
  startingKcal: 300,
  density: 1,
  ...over,
});

describe("ecologie : les briques composees", () => {
  /**
   * Depuis que les gestes se paient (`costed-trust` transporte ici), la comparaison utile n'est
   * plus « combien survivent » contre un seuil arbitraire, mais « abondance contre disette » : le
   * seuil de 20 survivants etait un chiffre choisi, pas une propriete.
   */
  it("la ressource abondante fait survivre plus que la disette", () => {
    const abundant = runEcology(createEcology({ config: config(), seed: 11, population: 40 }), 200);
    const scarce = runEcology(createEcology({ config: config({ patchYield: 600 }), seed: 11, population: 40 }), 200);
    expect(aliveCount(abundant)).toBeGreaterThan(aliveCount(scarce));
    expect(aliveCount(abundant)).toBeGreaterThan(0);
  });

  it("en disette, la population s'effondre : la nourriture decide, pas une regle", () => {
    const scarce = runEcology(createEcology({ config: config({ patchYield: 600 }), seed: 11, population: 40 }), 200);
    expect(aliveCount(scarce)).toBeLessThan(40);
  });

  it("la meme graine donne exactement le meme etat, donc le banc d'essai est reproductible", () => {
    const a = runEcology(createEcology({ config: config(), seed: 4242, population: 30 }), 60);
    const b = runEcology(createEcology({ config: config(), seed: 4242, population: 30 }), 60);
    expect(ecologyFingerprint(a)).toBe(ecologyFingerprint(b));
    const c = runEcology(createEcology({ config: config(), seed: 4243, population: 30 }), 60);
    expect(ecologyFingerprint(c)).not.toBe(ecologyFingerprint(a));
  });

  it("les vols et les partages sont comptes : la confiance se mesure au lieu de se supposer", () => {
    const state = runEcology(createEcology({ config: config(), seed: 7, population: 20 }), 50);
    expect(state.counters.steals).toBeGreaterThan(0);
    expect(state.counters.shares).toBeGreaterThan(0);
  });

  it("un pas coute moins qu'une image : la mesure est dans le test, pas dans une impression", () => {
    let state = createEcology({ config: config(), seed: 3, population: 200 });
    const started = performance.now();
    state = runEcology(state, 20);
    const perStep = (performance.now() - started) / 20;
    process.stdout.write(`ECOLOGIE 200 agents : ${perStep.toFixed(2)} ms/pas\n`);
    expect(perStep).toBeLessThan(16);
  });
});

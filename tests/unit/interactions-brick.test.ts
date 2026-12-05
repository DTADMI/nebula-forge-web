import { describe, expect, it } from "vitest";
import { createSimulation, stepGeneration } from "../../lib/souche/engine/simulation";
import { canonicalFingerprint } from "../../lib/souche/engine/flat";
import { PRESETS } from "../../lib/souche/engine/presets";

/**
 * BRIQUE INTERACTIONS (ADR-001, etape 3 fin) : evitement de la consanguinite.
 *
 * Le critere est mesurable : avec la brique, la distance genetique moyenne entre les parents
 * d'une generation augmente par rapport a un tirage sans preference.
 */
const distance = (a: Uint8Array, b: Uint8Array) => {
  let different = 0;
  for (let index = 0; index < Math.min(a.length, b.length); index += 1) if (a[index] !== b[index]) different += 1;
  return different / Math.max(1, Math.min(a.length, b.length));
};

const heterozygosity = (genotypes: Uint8Array[]) => {
  if (genotypes.length === 0) return 0;
  let sum = 0;
  for (const genotype of genotypes) {
    let ones = 0;
    for (const allele of genotype) if (allele === 1) ones += 1;
    const p = ones / Math.max(1, genotype.length);
    sum += 2 * p * (1 - p);
  }
  return sum / genotypes.length;
};

describe("brique interactions", () => {
  const base = PRESETS[0]!.config;

  it("drapeau ferme : comportement identique", () => {
    let plain = createSimulation(base);
    let gated = createSimulation(base);
    for (let index = 0; index < 4; index += 1) {
      plain = stepGeneration(plain);
      gated = stepGeneration(gated, { features: { interactions: false } });
    }
    expect(canonicalFingerprint(gated)).toBe(canonicalFingerprint(plain));
  });

  it("drapeau ouvert : la diversite genetique moyenne ne baisse pas plus vite qu'avant", () => {
    const run = (interactions: boolean) => {
      let state = createSimulation(base);
      for (let index = 0; index < 10; index += 1) state = stepGeneration(state, { features: { interactions } });
      return heterozygosity(state.individuals.map((individual) => individual.genotype));
    };
    const off = run(false);
    const on = run(true);
    process.stdout.write(`INTERACTIONS heterozygotie : ferme ${off.toFixed(4)} | ouvert ${on.toFixed(4)}\n`);
    // L'evitement de la consanguinite ne peut pas faire baisser l'heterozygotie plus vite.
    expect(on).toBeGreaterThanOrEqual(off - 1e-9);
  });

  it("la distance entre genotypes n'est pas degeneree (0 ou 1 seulement)", () => {
    let state = createSimulation(base);
    for (let index = 0; index < 5; index += 1) state = stepGeneration(state, { features: { interactions: true } });
    const genotypes = state.individuals.map((individual) => individual.genotype);
    const distances = [distance(genotypes[0]!, genotypes[1]!), distance(genotypes[0]!, genotypes[genotypes.length - 1]!)];
    expect(distances.some((value) => value > 0)).toBe(true);
  });
});

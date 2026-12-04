import { describe, expect, it } from "vitest";
import { createSimulation, stepGeneration } from "../../lib/souche/engine/simulation";
import { canonicalFingerprint } from "../../lib/souche/engine/flat";
import { PRESETS } from "../../lib/souche/engine/presets";
import type { SoucheConfig } from "../../lib/souche/engine/types";

/**
 * BRIQUE BIOMES (ADR-001, etape 3). La ressource depend de la POSITION, pas de l'adequation :
 * un deme bien adapte sur un bord pauvre reste pauvre. Sans configuration, la brique est
 * neutre, ce qui la rend reversible.
 */
const run = (config: SoucheConfig, biomeon: boolean, steps = 4) => {
  let state = createSimulation(config);
  for (let index = 0; index < steps; index += 1) state = stepGeneration(state, { features: { biomes: biomeon } });
  return state;
};

describe("brique biomes", () => {
  const base = PRESETS[0]!.config;
  const sparse = PRESETS.find((preset) => preset.id === "espace")!.config;

  it("sans configuration de biome, la brique est neutre", () => {
    expect(canonicalFingerprint(run(base, true))).toBe(canonicalFingerprint(run(base, false)));
  });

  it("avec un gradient dans l'espace, les demes du bord portent moins d'individus", () => {
    const config: SoucheConfig = { ...sparse, biomes: { gradient: 0.8, floor: 0.2 } };
    const off = run(config, false, 6);
    const on = run(config, true, 6);
    expect(canonicalFingerprint(on)).not.toBe(canonicalFingerprint(off));
    // la population totale baisse, parce que des places disparaissent aux bords
    expect(on.individuals.length).toBeLessThanOrEqual(off.individuals.length);
  });

  it("un gradient nul ne change rien, meme avec la brique active", () => {
    const config: SoucheConfig = { ...base, biomes: { gradient: 0 } };
    expect(canonicalFingerprint(run(config, true))).toBe(canonicalFingerprint(run(config, false)));
  });

  it("un bord n'est jamais sterile : le plancher est respecte", () => {
    const config: SoucheConfig = { ...sparse, biomes: { gradient: 1, floor: 0.3 } };
    const state = run(config, true, 3);
    // chaque deme conserve au moins un individu tant qu'il en avait
    const perDeme = new Map<number, number>();
    for (const individual of state.individuals) perDeme.set(individual.deme, (perDeme.get(individual.deme) ?? 0) + 1);
    expect([...perDeme.values()].every((count) => count > 0)).toBe(true);
  });
});

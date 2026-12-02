import { describe, expect, it } from "vitest";
import { PRESETS, createSimulation, type SimulationState } from "@/lib/souche/engine";
import { STAGE_BLOB_CAP, availableModes, stageBlobs, type StageDisplay } from "@/lib/souche/stage-display";

/**
 * Ce que la scene decide de montrer. Ces tests existent parce que c'est ici qu'un
 * affichage peut mentir : un echantillon non declare se lit comme la population
 * entiere, et une coupe silencieuse est exactement le defaut que la strategie 1
 * de la cartographie reproche a Velvet Galaxy.
 */
function makeState(individualsPerDeme: number, demes: number): SimulationState {
  const base = PRESETS[1]!.config;
  return createSimulation({
    ...base,
    demes,
    individualsPerDeme,
    optimum: Array.from({ length: demes }, (_, index) => index * 0.5),
    generations: 5,
  });
}

const all: StageDisplay = { mode: "all", cap: 500, deme: null };

describe("stageBlobs", () => {
  it("ne cache pas une coupe : un echantillon est declare", () => {
    const state = makeState(1500, 2);
    const { blobs, stats } = stageBlobs(state, all);
    expect(stats.total).toBeGreaterThan(STAGE_BLOB_CAP);
    expect(stats.sampled).toBe(true);
    expect(stats.shown).toBe(blobs.length);
    expect(blobs.length).toBeLessThanOrEqual(STAGE_BLOB_CAP);
  });

  it("un petit document n'est pas echantillonne", () => {
    const state = makeState(20, 1);
    const { stats } = stageBlobs(state, all);
    expect(stats.sampled).toBe(false);
    expect(stats.shown).toBe(stats.total);
  });

  it("l'echantillon est deterministe et borne", () => {
    const state = makeState(400, 1);
    const display: StageDisplay = { mode: "sample", cap: 50, deme: null };
    const first = stageBlobs(state, display);
    const second = stageBlobs(state, display);
    expect(first.blobs.map((blob) => blob.id)).toEqual(second.blobs.map((blob) => blob.id));
    expect(first.stats.shown).toBeLessThanOrEqual(50);
    expect(first.stats.sampled).toBe(true);
  });

  it("par sous-population : un blob par sous-population, non selectionnable", () => {
    const state = makeState(60, 4);
    const display: StageDisplay = { mode: "demes", cap: 500, deme: null };
    const { blobs, stats } = stageBlobs(state, display);
    expect(blobs.length).toBe(4);
    expect(stats.aggregated).toBe(true);
    expect(stats.shown).toBe(stats.total);
    expect(blobs.every((blob) => blob.id === null)).toBe(true);
    // La taille suit l'effectif : un blob agrege plus gros dit une population plus nombreuse.
    expect(blobs.every((blob) => blob.size > 0)).toBe(true);
  });

  it("le filtre de sous-population ne garde que la sienne", () => {
    const state = makeState(30, 3);
    const display: StageDisplay = { mode: "all", cap: 500, deme: 1 };
    const { blobs, stats } = stageBlobs(state, display);
    const ids = new Set(state.individuals.filter((one) => one.deme === 1).map((one) => one.id));
    expect(stats.total).toBe(ids.size);
    expect(blobs.every((blob) => blob.id !== null && ids.has(blob.id))).toBe(true);
  });
});

describe("disponibilite des modes", () => {
  it("sous le plafond, tous les modes sont disponibles", () => {
    expect(availableModes(300)).toEqual(["all", "sample", "demes", "density"]);
  });

  it("au-dela du plafond, le mode visuel par individu est DESACTIVE", () => {
    // Une limite ne degrade pas ce mode : elle le retire, parce qu'il mentirait sur ce
    // qu'il dessine. Les modes qui travaillent a cette echelle restent.
    const modes = availableModes(7_200);
    expect(modes).not.toContain("all");
    expect(modes).toContain("demes");
    expect(modes).toContain("density");
  });

  it("la densite dessine un point par individu, sans identite", () => {
    const state = makeState(60, 3);
    const display: StageDisplay = { mode: "density", cap: 500, deme: null };
    const { blobs, stats } = stageBlobs(state, display);
    expect(blobs.length).toBe(stats.total);
    expect(blobs.every((blob) => blob.id === null)).toBe(true);
    expect(blobs.every((blob) => blob.size === blobs[0]!.size)).toBe(true);
  });
});

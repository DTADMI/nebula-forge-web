import { describe, expect, it } from "vitest";
import { canonicalFingerprint, flattenState, unflattenIndividuals } from "../../lib/souche/engine/flat";
import { DEFAULT_FLAGS, selectBackend } from "../../lib/souche/backends/gate";
import type { SimulationState } from "../../lib/souche/engine/types";

function makeState(rows: Array<[number, number, number[]]>): SimulationState {
  return {
    config: { loci: rows[0]?.[2].length ?? 4 } as SimulationState["config"],
    rng: {} as SimulationState["rng"],
    generation: 7,
    nextId: 99,
    history: [],
    individuals: rows.map(([id, deme, genotype]) => ({ id, deme, genotype: Uint8Array.from(genotype) })),
  };
}

describe("vue aplatie de l'etat", () => {
  const state = makeState([
    [1, 0, [0, 1, 2, 3]],
    [2, 1, [3, 2, 1, 0]],
    [5, 0, [1, 1, 1, 1]],
  ]);

  it("l'aller-retour redonne les memes individus", () => {
    const flat = flattenState(state);
    expect(flat.count).toBe(3);
    expect(flat.loci).toBe(4);
    expect(unflattenIndividuals(flat)).toEqual(state.individuals);
  });

  it("l'empreinte canonique ne depend pas du rangement", () => {
    const same = makeState([
      [5, 0, [1, 1, 1, 1]],
      [1, 0, [0, 1, 2, 3]],
      [2, 1, [3, 2, 1, 0]],
    ]);
    expect(canonicalFingerprint(same)).toBe(canonicalFingerprint(state));
  });

  it("l'empreinte change quand la biologie change, et pas quand l'identifiant change", () => {
    const mutated = makeState([
      [1, 0, [0, 1, 2, 9]],
      [2, 1, [3, 2, 1, 0]],
      [5, 0, [1, 1, 1, 1]],
    ]);
    expect(canonicalFingerprint(mutated)).not.toBe(canonicalFingerprint(state));
  });

  it("une longueur de genotype incoherente echoue au lieu de produire un tampon faux", () => {
    const broken = makeState([
      [1, 0, [0, 1, 2, 3]],
      [2, 1, [0, 1]],
    ]);
    expect(() => flattenState(broken)).toThrow(/taille fixe/);
  });
});

describe("portail des backends", () => {
  const caps = { wasmSimd: true, webgpu: true };
  const conform = { wasm: true, webgpu: true };

  it("drapeau ferme : on reste sur JS, et le refus est nomme", () => {
    const decision = selectBackend({ requested: "wasm", flags: DEFAULT_FLAGS, capabilities: caps, conformance: conform });
    expect(decision.backend).toBe("js");
    expect(decision.refusals[0]?.reason).toBe("drapeau ferme");
  });

  it("drapeau ouvert mais capacite absente : repli, motif capacite", () => {
    const decision = selectBackend({ requested: "webgpu", flags: { wasm: false, webgpu: true }, capabilities: { wasmSimd: false, webgpu: false }, conformance: conform });
    expect(decision.backend).toBe("js");
    expect(decision.refusals[0]?.reason).toMatch(/indisponible/);
  });

  it("drapeau ouvert, capacite presente, conformite non prouvee : repli, motif conformite", () => {
    const decision = selectBackend({ requested: "wasm", flags: { wasm: true, webgpu: false }, capabilities: caps, conformance: { wasm: null, webgpu: null } });
    expect(decision.backend).toBe("js");
    expect(decision.refusals[0]?.reason).toBe("conformite non prouvee");
  });

  it("les trois conditions reunies : le backend est retenu", () => {
    const decision = selectBackend({ requested: "wasm", flags: { wasm: true, webgpu: false }, capabilities: caps, conformance: conform });
    expect(decision.backend).toBe("wasm");
    expect(decision.refusals).toEqual([]);
  });

  it("le backend de reference ne depend d'aucun drapeau", () => {
    const decision = selectBackend({ requested: "js", flags: { wasm: true, webgpu: true }, capabilities: caps, conformance: { wasm: false, webgpu: false } });
    expect(decision.backend).toBe("js");
    expect(decision.refusals).toEqual([]);
  });
});

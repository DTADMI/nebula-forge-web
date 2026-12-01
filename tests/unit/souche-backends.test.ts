import { describe, expect, it } from "vitest";
import { BACKENDS, isUsable, selectBackend, usableBackends } from "@/lib/souche/backends";

/**
 * Les moteurs alternatifs sont CONDITIONNES : la conformite passe avant la
 * performance. Ces tests fixent la regle, y compris contre un futur ajout
 * d'implementation qui oublierait de prouver ses resultats.
 */
describe("moteurs de calcul", () => {
  it("seule la reference TypeScript est utilisable aujourd'hui", () => {
    expect(usableBackends().map((backend) => backend.id)).toEqual(["ts"]);
  });

  it("un moteur declare mais non ecrit dit pourquoi", () => {
    for (const id of ["wasm-simd", "webgpu"] as const) {
      const backend = BACKENDS.find((entry) => entry.id === id)!;
      expect(backend.implemented).toBe(false);
      expect(backend.reason).toBeTruthy();
      expect(isUsable(backend)).toBe(false);
    }
  });

  it("demander un moteur non conforme retombe sur la reference, avec la raison", () => {
    const choice = selectBackend("webgpu");
    expect(choice.backend).toBe("ts");
    expect(choice.reason).toContain("non ecrite");
  });

  it("une implementation qui existe mais ne passe pas la conformite est refusee", () => {
    const pretend = BACKENDS.map((backend) =>
      backend.id === "wasm-simd"
        ? { ...backend, implemented: true, conformant: false, reason: null }
        : backend,
    );
    expect(selectBackend("wasm-simd", pretend).backend).toBe("ts");
  });

  it("un moteur implemente et conforme serait selectionne", () => {
    const ready = BACKENDS.map((backend) =>
      backend.id === "wasm-simd" ? { ...backend, implemented: true, conformant: true } : backend,
    );
    expect(selectBackend("wasm-simd", ready).backend).toBe("wasm-simd");
  });
});

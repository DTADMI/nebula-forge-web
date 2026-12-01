import { describe, expect, it } from "vitest";
import { createSimulation, presetById } from "@/lib/souche/engine";
import { sanitizeConfig } from "@/lib/souche/sanitize";

/**
 * Une limite ne casse pas la page : elle ramene le reglage dans ses bornes et le
 * dit. Ces tests verifient les deux moities : la configuration rendue est toujours
 * ACCEPTABLE par le moteur, et aucun ajustement n'est silencieux.
 */
describe("sanitizeConfig", () => {
  const base = presetById("selection")!.config;

  it("laisse intacte une configuration deja valide", () => {
    const { config, adjustments } = sanitizeConfig(base);
    expect(adjustments).toEqual([]);
    expect(config).toEqual(base);
  });

  it("ramene une valeur hors bornes et le declare", () => {
    const { config, adjustments } = sanitizeConfig({ ...base, individualsPerDeme: 9999 });
    expect(config.individualsPerDeme).toBe(600);
    expect(adjustments).toEqual([
      { key: "souche.lab.individuals", from: 9999, to: 600 },
    ]);
  });

  it("ramene une valeur non numerique sur le repli, sans laisser passer NaN", () => {
    const { config, adjustments } = sanitizeConfig({ ...base, loci: Number.NaN });
    expect(config.loci).toBe(8);
    expect(adjustments).toHaveLength(1);
    expect(Number.isNaN(adjustments[0]!.from)).toBe(true);
  });

  it("rend toujours une configuration que le moteur accepte", () => {
    const hostile = { ...base, individualsPerDeme: -50, demes: 0, loci: 400, generations: 0 };
    const { config } = sanitizeConfig(hostile);
    expect(() => createSimulation(config)).not.toThrow();
  });

  it("accorde la longueur du tableau d'optimums au nombre de sous-populations", () => {
    const { config } = sanitizeConfig({ ...base, demes: 4, optimum: [1, 2, 3, 4, 5, 6, 7, 8] });
    expect(config.optimum).toHaveLength(4);
    const reduced = sanitizeConfig({ ...base, demes: 6, optimum: [1, 2] });
    expect(reduced.config.optimum).toHaveLength(6);
    expect(() => createSimulation(reduced.config)).not.toThrow();
  });
});

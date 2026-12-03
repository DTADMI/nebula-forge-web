import { describe, expect, it } from "vitest";
import { allowedAction, mustRecord } from "../../lib/souche/lab/run-modes";

describe("modes d'execution", () => {
  it("run-and-watch : pause et vitesse libres, le retour en arriere jamais", () => {
    expect(allowedAction("run-and-watch", "running", "pause").allowed).toBe(true);
    expect(allowedAction("run-and-watch", "running", "set-speed").allowed).toBe(true);
    expect(allowedAction("run-and-watch", "running", "rewind").allowed).toBe(false);
  });

  it("run-and-watch : changer un parametre en cours est refuse, avec sa raison", () => {
    const verdict = allowedAction("run-and-watch", "running", "set-parameter");
    expect(verdict.allowed).toBe(false);
    expect(verdict.reason).toMatch(/intervention|scenario/);
  });

  it("run-then-watch : ni pause, ni pas a pas, ni vitesse pendant l'execution", () => {
    for (const action of ["pause", "step", "set-speed"] as const) {
      const verdict = allowedAction("run-then-watch", "running", action);
      expect(verdict.allowed, action).toBe(false);
      expect(verdict.reason.length, action).toBeGreaterThan(10);
    }
  });

  it("run-then-watch : la vitesse de LECTURE est libre une fois l'execution finie", () => {
    expect(allowedAction("run-then-watch", "finished", "set-speed").allowed).toBe(true);
    expect(allowedAction("run-then-watch", "finished", "play-recording").allowed).toBe(true);
  });

  it("run-then-watch : on ne peut pas enregistrer avant la fin", () => {
    expect(allowedAction("run-then-watch", "running", "save-recording").allowed).toBe(false);
    expect(allowedAction("run-then-watch", "finished", "save-recording").allowed).toBe(true);
  });

  it("une execution guidee enregistre ses interventions, une execution non guidee n'en a pas", () => {
    const guided = mustRecord("run-and-watch");
    const blind = mustRecord("run-then-watch");
    expect(guided.interventions).toBe(true);
    expect(blind.interventions).toBe(false);
    // dans les deux cas, la graine et la version sont indispensables : sans elles, le
    // resultat n'est pas reproductible, donc il n'est pas une preuve.
    expect(guided.seed && blind.seed && guided.version && blind.version).toBe(true);
  });
});

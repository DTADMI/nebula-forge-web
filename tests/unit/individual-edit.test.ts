import { describe, expect, it } from "vitest";
import { individualEditVerdict, type IndividualEdit } from "../../lib/souche/lab/run-modes";

const edit = (over: Partial<IndividualEdit> = {}): IndividualEdit => ({ kind: "phenotype-write", trait: "sociality", previous: 0.2, next: 0.8, targets: 3, ...over });

describe("edition d'individus", () => {
  it("mode non guide : refus nomme, avec l'alternative", () => {
    const verdict = individualEditVerdict({ mode: "run-then-watch", phase: "idle", selected: 3, edit: edit() });
    expect(verdict.allowed).toBe(false);
    expect(verdict.reason).toMatch(/guidee/);
  });

  it("en cours d'execution : il faut pauser d'abord", () => {
    const verdict = individualEditVerdict({ mode: "run-and-watch", phase: "running", selected: 3, edit: edit() });
    expect(verdict.allowed).toBe(false);
    expect(verdict.reason).toMatch(/pause/);
  });

  it("en pause, avec selection : l'edition est acceptee", () => {
    expect(individualEditVerdict({ mode: "run-and-watch", phase: "idle", selected: 3, edit: edit() }).allowed).toBe(true);
  });

  it("sans selection : refus explicite", () => {
    const verdict = individualEditVerdict({ mode: "run-and-watch", phase: "idle", selected: 0, edit: edit() });
    expect(verdict.allowed).toBe(false);
    expect(verdict.reason).toMatch(/selectionne/);
  });

  it("un lot qui depasse la selection est refuse", () => {
    const verdict = individualEditVerdict({ mode: "run-and-watch", phase: "idle", selected: 3, edit: edit({ targets: 40 }) });
    expect(verdict.allowed).toBe(false);
    expect(verdict.reason).toMatch(/depasserait/);
  });

  it("ecrire un genotype et un phenotype ne sont pas la meme experience, et la raison le dit", () => {
    const phenotype = individualEditVerdict({ mode: "run-and-watch", phase: "idle", selected: 1, edit: edit({ targets: 1 }) });
    const genotype = individualEditVerdict({ mode: "run-and-watch", phase: "idle", selected: 1, edit: edit({ kind: "genotype-write", targets: 1 }) });
    expect(phenotype.reason).toMatch(/ne se transmet pas/);
    expect(genotype.reason).toMatch(/descendance/);
  });

  it("une valeur non numerique est refusee", () => {
    const verdict = individualEditVerdict({ mode: "run-and-watch", phase: "idle", selected: 1, edit: edit({ next: Number.NaN, targets: 1 }) });
    expect(verdict.allowed).toBe(false);
  });
});

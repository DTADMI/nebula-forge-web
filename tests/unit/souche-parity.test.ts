import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import cases from "@/lib/souche/conformance/cases.json";
import golden from "@/lib/souche/conformance/golden.json";
import { runAll, type ConformanceCase } from "@/lib/souche/conformance/runner";
import { stepGeneration } from "@/lib/souche/engine";

/** Mise a jour de la reference : une decision explicite, jamais un effet de bord. */
const UPDATE = process.env.NFW_UPDATE_SOUCHE_GOLDEN === "1";

/**
 * Conformite du moteur (regime de parite).
 *
 * Une modification du moteur qui change un resultat fait echouer ce test. C'est le
 * but : la suite est la reference, et la changer est une decision, pas un effet de
 * bord. Le mecanisme d'injection de `runCase` est ce qui permettra de verifier une
 * implementation WASM ou WebGPU contre la meme reference.
 */
const corpus = cases as ConformanceCase[];

describe("conformite du moteur", () => {
  it("reproduit la reference, cas par cas", () => {
    const observed = runAll(corpus);
    if (UPDATE) {
      writeFileSync(
        "lib/souche/conformance/golden.json",
        JSON.stringify(observed, null, 2) + "\n",
      );
      process.stdout.write(`REFERENCE MISE A JOUR : ${corpus.length} cas\n`);
      return;
    }
    for (const testCase of corpus) {
      expect(observed[testCase.id], `cas ${testCase.id}`).toEqual(
        (golden as Record<string, unknown>)[testCase.id],
      );
    }
  });

  it("couvre chaque mecanisme du moteur", () => {
    const ids = corpus.map((testCase) => testCase.id);
    expect(ids).toEqual(
      expect.arrayContaining([
        "derive",
        "selection",
        "clines",
        "disruption",
        "optimum-mouvant",
        "espace-grille",
        "speciation-epistasis",
        "liaison",
        "dominance",
        "optimum-oscillant",
      ]),
    );
  });

  it("n'a pas de cas orphelin dans la reference", () => {
    const corpusIds = new Set(corpus.map((testCase) => testCase.id));
    for (const id of Object.keys(golden as Record<string, unknown>)) {
      expect(corpusIds.has(id), `reference sans cas : ${id}`).toBe(true);
    }
  });

  it("une implementation qui ne calcule rien ne passe pas", () => {
    // Un pas qui rend l'etat inchange ne peut pas passer : c'est la preuve que la
    // suite compare un resultat, et pas une forme.
    const frozen = ((state: Parameters<typeof stepGeneration>[0]) => state) as typeof stepGeneration;
    const observed = runAll(corpus, frozen);
    for (const testCase of corpus) {
      expect(observed[testCase.id], `cas ${testCase.id}`).not.toEqual(
        (golden as Record<string, unknown>)[testCase.id],
      );
    }
  });
});

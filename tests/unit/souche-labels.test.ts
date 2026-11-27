import { describe, expect, it } from "vitest";

import { soucheTranslator } from "@/lib/souche/labels";
import { localizeCharts } from "@/lib/souche/localize";
import {
  GAME_PRESETS,
  PRESETS,
  chartsForRun,
  createEpidemic,
  epidemicCharts,
  forageCharts,
  gameCharts,
  LV_PRESETS,
  lvCharts,
  runLv,
  run,
  runForage,
  runGame,
} from "@/lib/souche/engine";

/**
 * La copie du moteur sert la vitrine : ses graphiques doivent etre traduits dans les deux
 * langues. Ce test est le pendant, cote vitrine, du test de couverture du depot Souche :
 * sans lui, un graphique neuf arriverait en francais sur un site bilingue.
 */
const specs = [
  ...chartsForRun(run({ ...PRESETS[0]!.config, generations: 3 })),
  ...forageCharts(
    runForage({
      seed: 1,
      initialPopulation: 20,
      foodPerDay: 30,
      foodEnergy: 6,
      moveCost: 0.05,
      halfSaturation: 5,
      mutationSigma: 0.05,
      initialEnergy: 12,
      initialTraitMean: 1.5,
      days: 30,
    })
  ),
  ...gameCharts(runGame({ ...GAME_PRESETS[0]!.config, generations: 5 })),
  ...lvCharts(runLv({ ...LV_PRESETS[0]!.config, steps: 40 })),
  ...epidemicCharts(
    createEpidemic({
      seed: 1,
      population: 100,
      initialInfected: 2,
      contactsPerDay: 5,
      transmission: 0.1,
      infectiousDays: 5,
      days: 30,
    })
  ),
];

describe("libelles de la demonstration", () => {
  it("la copie du moteur couvre les quatre modules", () => {
    const ids = new Set(specs.map((spec) => spec.id));
    for (const id of ["phenotype", "population", "strategy-frequencies", "lv-time", "compartments"]) {
      expect(ids.has(id), `module absent : ${id}`).toBe(true);
    }
  });

  it("chaque graphique a un titre dans les deux langues", () => {
    for (const locale of ["fr", "en"] as const) {
      const translator = soucheTranslator(locale);
      for (const spec of specs) {
        expect(translator.has(`chart.${spec.id}.title`), `titre ${locale} manquant : ${spec.id}`).toBe(true);
        if (spec.note) {
          expect(translator.has(`chart.${spec.id}.note`), `note ${locale} manquante : ${spec.id}`).toBe(true);
        }
      }
    }
  });

  it("la version anglaise n'affiche pas un titre francais", () => {
    const localized = localizeCharts(specs, soucheTranslator("en"));
    for (const [index, spec] of localized.entries()) {
      if (spec.id === "frequencies") continue;
      expect(spec.title, `titre non traduit : ${spec.id}`).not.toBe(specs[index]!.title);
    }
  });

  it("garde le libelle du moteur quand la cle n'existe pas", () => {
    const translator = { td: (key: string) => key, has: () => false };
    const [first] = localizeCharts(specs, translator);
    expect(first!.title).toBe(specs[0]!.title);
  });

  it("la copie est deterministe : deux executions donnent la meme histoire", () => {
    const first = runGame({ ...GAME_PRESETS[0]!.config, generations: 12 });
    const again = runGame({ ...GAME_PRESETS[0]!.config, generations: 12 });
    expect(again.history).toEqual(first.history);
  });
});

import { describe, expect, it } from "vitest";

import {
  NEURAL_MODELS,
  neuralDownloadBytes,
  neuralModel,
  neuralModels,
} from "@/lib/audio/neural-voice";

describe("shipped neural models", () => {
  it("offers two French timbres and one English voice", () => {
    expect(neuralModels("fr").map((model) => model.id)).toEqual([
      "fr_FR-siwis-medium",
      "fr_FR-tom-medium",
    ]);
    expect(neuralModels("en").map((model) => model.id)).toEqual(["en_US-ljspeech-medium"]);
  });

  it("declares exactly one default per language", () => {
    for (const lang of ["fr", "en"] as const) {
      expect(NEURAL_MODELS[lang].filter((model) => model.default)).toHaveLength(1);
    }
  });

  it("resolves a known id, and falls back to the default for an unknown one", () => {
    expect(neuralModel("fr", "fr_FR-tom-medium").label).toBe("Tom");
    expect(neuralModel("fr", "fr_FR-siwis-medium").label).toBe("Siwis");
    expect(neuralModel("fr", "une-voix-qui-n-existe-pas").id).toBe("fr_FR-siwis-medium");
    expect(neuralModel("fr").id).toBe("fr_FR-siwis-medium");
    expect(neuralModel("fr", null).id).toBe("fr_FR-siwis-medium");
  });

  it("never proposes another language's voice", () => {
    expect(neuralModel("en", "fr_FR-tom-medium").id).toBe("en_US-ljspeech-medium");
  });
});

describe("neuralDownloadBytes", () => {
  it("counts the chosen model plus the shared phonemizer and runtime", () => {
    const siwis = neuralDownloadBytes("fr", "fr_FR-siwis-medium");
    const tom = neuralDownloadBytes("fr", "fr_FR-tom-medium");
    const shared = 19_300_000 + 11_300_000;
    expect(siwis).toBe(63_221_984 + shared);
    expect(tom).toBe(63_511_038 + shared);
  });

  it("uses the default model when no choice is given", () => {
    expect(neuralDownloadBytes("fr")).toBe(neuralDownloadBytes("fr", "fr_FR-siwis-medium"));
  });
});

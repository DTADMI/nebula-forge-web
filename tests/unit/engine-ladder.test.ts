import { describe, expect, it } from "vitest";

import {
  chooseNarrationEngine,
  shouldAutoLoadNeuralVoice,
  shouldOfferNeuralVoice,
  systemVoiceIsMechanical,
  voiceSelectorFor,
} from "@/lib/audio/engine-ladder";

describe("systemVoiceIsMechanical", () => {
  it("treats espeak, an unknown family and no voice at all as mechanical", () => {
    expect(systemVoiceIsMechanical("espeak")).toBe(true);
    expect(systemVoiceIsMechanical("unknown")).toBe(true);
    expect(systemVoiceIsMechanical("none")).toBe(true);
  });

  it("does not treat a neural platform voice as mechanical", () => {
    expect(systemVoiceIsMechanical("neural")).toBe(false);
  });
});

describe("chooseNarrationEngine", () => {
  it("keeps the neural platform voice on Windows, macOS, iOS and Android", () => {
    expect(
      chooseNarrationEngine({ systemFamily: "neural", neuralReady: true, preference: "auto" }),
    ).toBe("system");
  });

  it("switches to the local voice when the platform only offers a mechanical one", () => {
    expect(
      chooseNarrationEngine({ systemFamily: "espeak", neuralReady: true, preference: "auto" }),
    ).toBe("neural");
  });

  it("uses the local voice when the platform exposes no voice at all", () => {
    expect(chooseNarrationEngine({ systemFamily: "none", neuralReady: true, preference: "auto" })).toBe(
      "neural",
    );
  });

  it("never switches to a voice that is not loaded yet", () => {
    expect(
      chooseNarrationEngine({ systemFamily: "espeak", neuralReady: false, preference: "auto" }),
    ).toBe("system");
    expect(chooseNarrationEngine({ systemFamily: "espeak", neuralReady: false, preference: "neural" })).toBe(
      "system",
    );
  });

  it("honours an explicit preference over the automatic rule", () => {
    expect(
      chooseNarrationEngine({ systemFamily: "neural", neuralReady: true, preference: "neural" }),
    ).toBe("neural");
    expect(
      chooseNarrationEngine({ systemFamily: "espeak", neuralReady: true, preference: "system" }),
    ).toBe("system");
  });
});

describe("shouldOfferNeuralVoice", () => {
  const base = {
    systemFamily: "espeak" as const,
    neuralSupported: true,
    neuralReady: false,
    preference: "auto" as const,
  };

  it("offers the download when the platform voice is mechanical", () => {
    expect(shouldOfferNeuralVoice(base)).toBe(true);
  });

  it("offers it when no voice is visible at all", () => {
    expect(shouldOfferNeuralVoice({ ...base, systemFamily: "none" })).toBe(true);
  });

  it("never offers it when the platform voice is already neural", () => {
    expect(shouldOfferNeuralVoice({ ...base, systemFamily: "neural" })).toBe(false);
  });

  it("never offers it twice, and never against an explicit refusal", () => {
    expect(shouldOfferNeuralVoice({ ...base, neuralReady: true })).toBe(false);
    expect(shouldOfferNeuralVoice({ ...base, preference: "system" })).toBe(false);
  });

  it("never offers it on a browser that cannot run it", () => {
    expect(shouldOfferNeuralVoice({ ...base, neuralSupported: false })).toBe(false);
  });
});

describe("shouldAutoLoadNeuralVoice", () => {
  it("loads a voice that is already on the device, without asking again", () => {
    expect(shouldAutoLoadNeuralVoice({ cached: true, preference: "auto" })).toBe(true);
    expect(shouldAutoLoadNeuralVoice({ cached: true, preference: "neural" })).toBe(true);
  });

  it("never loads (or downloads) a voice that is not there yet", () => {
    expect(shouldAutoLoadNeuralVoice({ cached: false, preference: "neural" })).toBe(false);
    expect(shouldAutoLoadNeuralVoice({ cached: false, preference: "auto" })).toBe(false);
  });

  it("never overrides a reader who chose the system voice", () => {
    expect(shouldAutoLoadNeuralVoice({ cached: true, preference: "system" })).toBe(false);
  });
});

describe("voiceSelectorFor", () => {
  it("lists the system voices only when the system engine speaks", () => {
    expect(voiceSelectorFor("system")).toBe("system-voices");
  });

  it("shows the running model, not a menu of unusable names, with the local voice", () => {
    expect(voiceSelectorFor("neural")).toBe("neural-model");
  });
});

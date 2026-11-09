import { describe, expect, it } from "vitest";

import {
  bestVoiceFamily,
  curateVoices,
  heardQuality,
  onlyMechanicalVoices,
  pickVoice,
  rankVoices,
  scoreVoice,
  type VoiceLike,
  voiceFamily,
  voiceOptionsFor,
} from "@/lib/audio/voice-catalog";

// Shaped after what Firefox actually reports on Linux: speech-dispatcher's whole
// espeak-ng default module, hundreds of "<Language>+<Variant>" entries, all
// `localService: false`.
const espeakSoup: VoiceLike[] = [
  { name: "French (Belgium)+Adam", lang: "fr-BE", localService: false },
  { name: "French (Canada)+Denis", lang: "fr-CA", localService: false },
  { name: "French (France)+Edward", lang: "fr-FR", localService: false },
  { name: "French (France)+male4", lang: "fr-FR", localService: false },
  { name: "English (Great Britain)+Daniel", lang: "en-GB", localService: false },
  { name: "English (United States)+Alex", lang: "en-US", localService: false },
];

const withPiper: VoiceLike[] = [
  { name: "fr_FR-siwis-medium", lang: "fr", localService: false },
  ...espeakSoup,
];

describe("voiceFamily", () => {
  it("recognises neural and vendor names", () => {
    expect(voiceFamily("Microsoft Julie Online (Natural)")).toBe("neural");
    expect(voiceFamily("Google français")).toBe("neural");
    expect(voiceFamily("fr_FR-siwis-medium")).toBe("neural");
  });

  it("recognises the speech-dispatcher espeak variant marker", () => {
    expect(voiceFamily("French (France)+Edward")).toBe("espeak");
    expect(voiceFamily("Afrikaans+Adam")).toBe("espeak");
  });

  it("leaves an unknown vendor voice as unknown", () => {
    expect(voiceFamily("Amelie")).toBe("unknown");
  });
});

describe("scoreVoice", () => {
  it("ranks neural above unknown above espeak", () => {
    const neural = scoreVoice({ name: "Google français", lang: "fr" }, "fr");
    const unknown = scoreVoice({ name: "Amelie", lang: "fr" }, "fr");
    const espeak = scoreVoice({ name: "French (France)+Edward", lang: "fr-FR" }, "fr");
    expect(neural).toBeGreaterThan(unknown);
    expect(unknown).toBeGreaterThan(espeak);
  });

  it("prefers a preferred region over an unlisted one", () => {
    const quebec = scoreVoice({ name: "Amelie", lang: "fr-CA" }, "fr");
    const swiss = scoreVoice({ name: "Amelie", lang: "fr-CH" }, "fr");
    expect(quebec).toBeGreaterThan(swiss);
  });
});

describe("rankVoices", () => {
  it("keeps only the requested language", () => {
    const ranked = rankVoices(withPiper, "fr");
    expect(ranked.every((voice) => voice.lang.toLowerCase().startsWith("fr"))).toBe(true);
    expect(ranked).toHaveLength(5);
  });

  it("puts a neural voice above every espeak variant", () => {
    expect(rankVoices(withPiper, "fr")[0]?.name).toBe("fr_FR-siwis-medium");
    expect(rankVoices(espeakSoup, "fr")[0]?.name.startsWith("French")).toBe(true);
  });

  it("deduplicates voices with the same name and language", () => {
    const doubled = [...espeakSoup, { name: "French (France)+Edward", lang: "fr-FR" }];
    expect(rankVoices(doubled, "fr").filter((v) => v.name === "French (France)+Edward")).toHaveLength(1);
  });
});

describe("pickVoice", () => {
  it("returns null when nothing matches the language", () => {
    expect(pickVoice(espeakSoup, "fr") === null).toBe(false);
    expect(pickVoice([{ name: "German", lang: "de" }], "fr")).toBeNull();
  });

  it("picks the plain-language Piper voice over the regional espeak ones", () => {
    expect(pickVoice(withPiper, "fr")?.name).toBe("fr_FR-siwis-medium");
  });

  it("is deterministic on the espeak soup", () => {
    const first = pickVoice(espeakSoup, "fr")?.name;
    const second = pickVoice([...espeakSoup].reverse(), "fr")?.name;
    expect(first).toBe(second);
  });
});

describe("curateVoices", () => {
  it("caps the selector", () => {
    expect(curateVoices(espeakSoup, "fr", 2)).toHaveLength(2);
  });

  it("keeps the best voice when capping", () => {
    expect(curateVoices(withPiper, "fr", 2)[0]?.name).toBe("fr_FR-siwis-medium");
  });
});

describe("bestVoiceFamily / onlyMechanicalVoices", () => {
  it("flags the espeak-only case", () => {
    expect(bestVoiceFamily(espeakSoup, "fr")).toBe("espeak");
    expect(onlyMechanicalVoices(espeakSoup, "fr")).toBe(true);
  });

  it("does not flag when a neural voice exists", () => {
    expect(onlyMechanicalVoices(withPiper, "fr")).toBe(false);
  });

  it("does not flag an empty list (there is nothing to warn about)", () => {
    expect(onlyMechanicalVoices([], "fr")).toBe(false);
  });
});

describe("heardQuality", () => {
  it("names what the reader will actually hear", () => {
    expect(heardQuality([{ name: "Microsoft Julie Online (Natural)", lang: "fr-ca" }], "fr")).toBe("neural");
    expect(heardQuality([{ name: "French (France)+Edward", lang: "fr-fr" }], "fr")).toBe("mechanical");
    expect(heardQuality([{ name: "Amelie", lang: "fr-ca" }], "fr")).toBe("unknown");
    expect(heardQuality([], "fr")).toBe("unknown");
  });
});

describe("voiceOptionsFor", () => {
  const models = [
    { id: "fr_FR-siwis-medium", label: "Siwis" },
    { id: "fr_FR-tom-medium", label: "Tom" },
  ];

  it("lists only the shipped models when the local engine speaks", () => {
    const options = voiceOptionsFor("local", {
      models,
      browserVoices: [{ name: "French (France)+Edward", lang: "fr-fr" }],
      lang: "fr",
    });
    expect(options.map((option) => option.value)).toEqual(["fr_FR-siwis-medium", "fr_FR-tom-medium"]);
    expect(options.every((option) => option.source === "local")).toBe(true);
  });

  it("lists the ranked and capped browser voices for the system engine", () => {
    const options = voiceOptionsFor("system", {
      models,
      browserVoices: [
        { name: "French (France)+Edward", lang: "fr-fr" },
        { name: "fr_FR-siwis-medium", lang: "fr-ca", localService: true },
      ],
      lang: "fr",
    });
    expect(options[0].value).toBe("fr_FR-siwis-medium");
    expect(options[0].source).toBe("browser");
    expect(options.some((option) => option.value === "fr_FR-siwis-medium" && option.source === "local")).toBe(
      false,
    );
  });

  it("never offers a browser voice when there is none, instead of inventing one", () => {
    expect(voiceOptionsFor("system", { browserVoices: [], lang: "fr" })).toEqual([]);
    expect(voiceOptionsFor("local", {})).toEqual([]);
  });

  it("respects the cap", () => {
    const many = Array.from({ length: 60 }, (_, index) => ({ name: `Voix ${index}`, lang: "fr-fr" }));
    expect(voiceOptionsFor("system", { browserVoices: many, lang: "fr", limit: 5 })).toHaveLength(5);
  });
});

import { describe, expect, it } from "vitest";

import {
  chunkCacheKey,
  clearSynthCache,
  countSynthChunks,
  hashText,
  synthesisCacheAvailable,
} from "@/lib/audio/synthesis-cache";

describe("hashText", () => {
  it("is deterministic and differs when one character differs", () => {
    expect(hashText("Bonjour le monde.")).toBe(hashText("Bonjour le monde."));
    expect(hashText("Bonjour le monde.")).not.toBe(hashText("Bonjour le mondf."));
    expect(hashText("")).toBe(hashText(""));
  });

  it("always produces 8 hexadecimal characters", () => {
    for (const text of ["", "a", "L'exploitation sexuelle des enfants est un crime.", "é".repeat(500)]) {
      expect(hashText(text)).toMatch(/^[0-9a-f]{8}$/);
    }
  });
});

describe("chunkCacheKey", () => {
  const base = { model: "fr_FR-siwis-medium", rate: 1, text: "Le consentement n'existe pas." };

  it("is stable for the same model, rate and text", () => {
    expect(chunkCacheKey(base)).toBe(chunkCacheKey({ ...base }));
  });

  it("separates models, rates and texts", () => {
    expect(chunkCacheKey(base)).not.toBe(chunkCacheKey({ ...base, model: "en_US-ljspeech-medium" }));
    expect(chunkCacheKey(base)).not.toBe(chunkCacheKey({ ...base, rate: 1.5 }));
    expect(chunkCacheKey(base)).not.toBe(chunkCacheKey({ ...base, text: "Autre phrase." }));
  });

  it("normalises the rate to two decimals, so a float noise is not another entry", () => {
    expect(chunkCacheKey({ ...base, rate: 1 })).toBe(chunkCacheKey({ ...base, rate: 1.0000001 }));
    expect(chunkCacheKey({ ...base, rate: 1.25 })).toBe(chunkCacheKey({ ...base, rate: 1.2499999 }));
  });

  it("keeps the sentence length in the key, so a collision must also match it", () => {
    expect(chunkCacheKey(base)).toContain(`-${base.text.length}`);
  });

  it("does not put the article text in the key", () => {
    const key = chunkCacheKey(base);
    expect(key).not.toContain(base.text);
    expect(key.startsWith("/audio-voices/__synth__/")).toBe(true);
  });
});

describe("synthesisCacheAvailable", () => {
  it("reports absence instead of throwing where the Cache API is missing", () => {
    // The unit environment has no Cache API; the call must be safe, not fatal.
    expect(typeof synthesisCacheAvailable()).toBe("boolean");
  });
});

describe("cache inspection and clearing", () => {
  it("report nothing, and clear without throwing, where the Cache API is absent", async () => {
    // The unit environment has no Cache API: the controls must degrade to zero
    // instead of crashing the player.
    await expect(countSynthChunks()).resolves.toBe(0);
    await expect(clearSynthCache()).resolves.toBeUndefined();
  });
});

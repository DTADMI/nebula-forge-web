import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { markdownToPlainText } from "@/lib/blog-reading";
import {
  countSpeechWords,
  normalizeForSpeech,
  splitIntoSpeechChunksWithWordIndex,
} from "@/lib/audio/narration-core";

/** Rebuild the exact text the chunks will speak, spaces trimmed. */
function spokenText(text: string, maxLength = 240): string {
  return splitIntoSpeechChunksWithWordIndex(text, maxLength)
    .map((chunk) => chunk.text)
    .join(" ")
    .trim();
}

describe("normalizeForSpeech", () => {
  it("folds typographic apostrophes to the form the phonemizer knows", () => {
    expect(normalizeForSpeech("l\u2019homme n\u2019est pas l\u2018ami")).toBe("l'homme n'est pas l'ami");
  });

  it("turns the reference separator into a pause instead of the word 'point'", () => {
    expect(normalizeForSpeech("Katz \u00b7 Mair \u00b7 1995")).toBe("Katz , Mair , 1995");
  });

  it("preserves the token count (the word map depends on it)", () => {
    const raw = "L\u2019IA et l\u2019ONU \u00b7 Bayh-Dole \u00b7 n\u00b0 8";
    expect(countSpeechWords(normalizeForSpeech(raw))).toBe(countSpeechWords(raw));
  });
});

describe("splitIntoSpeechChunksWithWordIndex (bounded utterances)", () => {
  it("never exceeds maxLength, even with no punctuation at all", () => {
    // A reference list: the case that used to become a 200..2600 char utterance.
    const reference = Array.from({ length: 120 }, (_, i) => `Reference ${i} sur le sujet \u00b7 `).join("");
    const chunks = splitIntoSpeechChunksWithWordIndex(reference, 240);
    expect(chunks.length).toBeGreaterThan(1);
    for (const chunk of chunks) {
      expect(chunk.text.length).toBeLessThanOrEqual(240);
    }
  });

  it("keeps an unbreakable token whole so the word map stays aligned", () => {
    const word = "a".repeat(1000);
    const chunks = splitIntoSpeechChunksWithWordIndex(word, 240);
    expect(chunks).toHaveLength(1);
    expect(chunks[0].text).toBe(word);
  });

  it("keeps every word (nothing is skipped)", () => {
    const text = [
      "Premier paragraphe, avec une liste de sources :",
      "Katz & Mair, Party Politics, 1995 \u00b7 Bayh-Dole Act, 1980 \u00b7 n\u00b0 8 \u00b7 vol. 79",
      "Dernier paragraphe sans ponctuation finale",
    ].join(" ");
    expect(spokenText(text)).toBe(normalizeForSpeech(text));
    expect(countSpeechWords(spokenText(text))).toBe(countSpeechWords(normalizeForSpeech(text)));
  });

  it("keeps a decimal number in one piece (Intl.Segmenter, not the old regex)", () => {
    const chunks = splitIntoSpeechChunksWithWordIndex("Le taux est 1.5 pour cent.", 240, "fr");
    expect(chunks).toHaveLength(1);
    expect(chunks[0].text).toContain("1.5");
    expect(chunks[0].text).not.toContain("1. 5");
  });

  it("keeps firstWordIndex aligned with the token order", () => {
    const text = "Alpha beta gamma. Delta epsilon zeta. Eta theta iota.";
    const chunks = splitIntoSpeechChunksWithWordIndex(text, 24);
    let cursor = 0;
    for (const chunk of chunks) {
      expect(chunk.firstWordIndex).toBe(cursor);
      cursor += countSpeechWords(chunk.text);
    }
    expect(cursor).toBe(countSpeechWords(text));
  });

  // Regression guard on the real corpus: the reference lists ("Sources : ... · ...")
  // are the pattern that used to produce 200..2600 character utterances, silently
  // truncated by the browser. 1002 chunks out of 11434 exceeded 240 before the fix.
  it("bounds every chunk of every published article to 240 characters", () => {
    const dir = join(process.cwd(), "content", "blog");
    const files = readdirSync(dir).filter((name) => name.endsWith(".md") && !name.endsWith(".en.md"));
    expect(files.length).toBeGreaterThan(0);
    let worst = 0;
    let dropped = 0;
    for (const file of files) {
      const plain = markdownToPlainText(readFileSync(join(dir, file), "utf8"));
      const chunks = splitIntoSpeechChunksWithWordIndex(plain, 240, "fr");
      for (const chunk of chunks) {
        if (chunk.text.length > worst) worst = chunk.text.length;
        // Only a single unbreakable token may exceed the bound (see splitOversized).
        if (chunk.text.length > 240) expect(chunk.text).not.toMatch(/\s/);
      }
      const spoken = chunks.reduce((total, chunk) => total + countSpeechWords(chunk.text), 0);
      dropped += Math.abs(spoken - countSpeechWords(normalizeForSpeech(plain)));
    }
    expect(worst).toBeLessThanOrEqual(240);
    expect(dropped).toBe(0);
  });
});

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
  it("bounds every chunk, even with no punctuation at all", () => {
    // A reference list: the case that used to become a 200..2600 char utterance.
    const reference = Array.from({ length: 120 }, (_, i) => `Reference ${i} sur le sujet \u00b7 `).join("");
    const chunks = splitIntoSpeechChunksWithWordIndex(reference, 240);
    expect(chunks.length).toBeGreaterThan(1);
    for (const chunk of chunks) {
      // A clause cut stays near 240; the merge pass may add a tiny fragment. A
      // single sentence is allowed up to the 900 ceiling, never beyond.
      expect(chunk.text.length).toBeLessThanOrEqual(320);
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
  it("bounds every chunk of every published article", () => {
    const dir = join(process.cwd(), "content", "blog");
    const files = readdirSync(dir).filter((name) => name.endsWith(".md") && !name.endsWith(".en.md"));
    expect(files.length).toBeGreaterThan(0);
    let worst = 0;
    let dropped = 0;
    for (const file of files) {
      const plain = markdownToPlainText(readFileSync(join(dir, file), "utf8"));
      const chunks = splitIntoSpeechChunksWithWordIndex(plain, 360, "fr");
      for (const chunk of chunks) {
        if (chunk.text.length > worst) worst = chunk.text.length;
        // A chunk may reach the 900-char ceiling only when it is ONE sentence
        // kept whole; it must contain actual letters (a letterless fragment made
        // the host answer "empty synthesis").
        expect(chunk.text.length).toBeLessThanOrEqual(900);
        expect(chunk.text).toMatch(/[A-Za-z\u00c0-\u024f0-9]/);
      }
      const spoken = chunks.reduce((total, chunk) => total + countSpeechWords(chunk.text), 0);
      dropped += Math.abs(spoken - countSpeechWords(normalizeForSpeech(plain)));
    }
    expect(worst).toBeLessThanOrEqual(900);
    expect(dropped).toBe(0);
  });

  // Regression 2026-10-19: the boundary was snapped to the space after the next
  // sentence's first word, so a chunk ended "... courant. La" and the next
  // started "psychanalyste ...", resetting the tone mid-sentence.
  it("does not swallow the first word of the next sentence", () => {
    const text =
      "Nous avons des mots pour nommer le racisme, le sexisme, l'homophobie. " +
      "La psychanalyste Elisabeth Young-Bruehl l'a baptisee. Et le pouvoir a un nom.";
    const chunks = splitIntoSpeechChunksWithWordIndex(text, 80, "fr");
    expect(chunks.length).toBeGreaterThan(1);
    for (const chunk of chunks) {
      // Every chunk ends at a sentence or clause end, never on a bare word.
      expect(chunk.text.trimEnd()).toMatch(/[.!?,;:\u2026\u00bb]$/);
    }
    expect(chunks.map((c) => c.text).join(" ")).toBe(normalizeForSpeech(text));
  });

  it("keeps a long sentence whole up to the ceiling instead of cutting it", () => {
    const sentence = `${Array.from({ length: 150 }, () => "mot").join(" ")}.`;
    expect(sentence.length).toBeGreaterThan(360);
    expect(sentence.length).toBeLessThanOrEqual(900);
    const chunks = splitIntoSpeechChunksWithWordIndex(sentence, 360, "fr");
    expect(chunks).toHaveLength(1);
    expect(chunks[0].text).toBe(sentence);
  });

  it("merges a tiny fragment instead of sending it alone", () => {
    const text = "Voir p. 419-439, et L'amitie. Une autre phrase ici.";
    const chunks = splitIntoSpeechChunksWithWordIndex(text, 360, "fr");
    for (const chunk of chunks) {
      expect(chunk.text).toMatch(/[A-Za-z\u00c0-\u024f0-9]/);
      expect(chunk.text.length).toBeGreaterThanOrEqual(12);
    }
  });

  it("keeps paragraph breaks and never orphans a paragraph's first word", () => {
    // The paragraph break survives normalisation, so the chunker can treat it as
    // a hard boundary (regression 2026-10-19: a chunk ended right after the next
    // paragraph's first word, so the reader seemed to start it at word two).
    expect(normalizeForSpeech("a\n\n\nb")).toBe("a\nb");
    const paragraph = "Des mots ".repeat(12).trim();
    const text = `${paragraph}\n\nCourte introduction du paragraphe suivant, avec une suite plus longue.`;
    const chunks = splitIntoSpeechChunksWithWordIndex(text, 120, "fr");
    const index = chunks.findIndex((chunk) => chunk.text.includes("Courte"));
    expect(index).toBeGreaterThanOrEqual(0);
    expect(chunks[index].text.startsWith("Courte")).toBe(true);
  });
});

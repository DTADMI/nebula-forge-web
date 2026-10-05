import { beforeEach, describe, expect, it } from "vitest";

import { countSpeechWords, splitIntoSpeechChunksWithWordIndex } from "@/lib/audio/plain-text";
import {
  collectAudioWords,
  sliceFromWord,
  wordIndexAtCaret,
} from "@/lib/audio/word-tracking";

describe("splitIntoSpeechChunksWithWordIndex", () => {
  it("keeps every chunk's firstWordIndex aligned with the whole text", () => {
    const text = "Un premier point. Un deuxieme point plus long. Trois.";
    const words = text.match(/\S+/g) ?? [];
    const chunks = splitIntoSpeechChunksWithWordIndex(text, 20);

    expect(chunks.length).toBeGreaterThan(1);
    for (const chunk of chunks) {
      const slice = chunk.text.match(/\S+/g) ?? [];
      expect(words.slice(chunk.firstWordIndex, chunk.firstWordIndex + slice.length)).toEqual(slice);
    }
  });

  it("counts words with the same rule the DOM map uses", () => {
    expect(countSpeechWords("deux mots")).toBe(2);
    expect(countSpeechWords("  ")).toBe(0);
  });
});

describe("collectAudioWords", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  function mount(html: string) {
    document.body.innerHTML = `<div data-audio-text-root>${html}</div>`;
    const root = document.querySelector("[data-audio-text-root]");
    if (!root) throw new Error("root missing");
    return collectAudioWords(root);
  }

  it("maps each spoken word to a DOM range in document order", () => {
    const map = mount("<p>Bonjour le <strong>monde</strong>.</p>");
    expect(map.words.map((word) => word.text)).toEqual(["Bonjour", "le", "monde", "."]);
    expect(map.text).toContain("Bonjour");
    const range = map.words[2].range;
    expect(range.startContainer.nodeValue).toBe("monde");
  });

  it("ignores hidden and skipped nodes", () => {
    const map = mount("<p>Visible</p><p aria-hidden=\"true\">Cache</p><p data-audio-skip>Ignore</p>");
    expect(map.words.map((word) => word.text)).toEqual(["Visible"]);
  });

  it("resolves a caret position back to its word index", () => {
    const map = mount("<p>Un deux trois</p>");
    const target = map.words[1].range;
    expect(wordIndexAtCaret(map.words, target.startContainer, target.startOffset)).toBe(1);
  });
});

describe("sliceFromWord", () => {
  it("returns the full text when skipping nothing", () => {
    expect(sliceFromWord("un deux trois", 0)).toBe("un deux trois");
  });

  it("starts at the requested token", () => {
    expect(sliceFromWord("un deux trois", 2)).toBe("trois");
    expect(sliceFromWord("un deux trois", 9)).toBe("un deux trois");
  });
});

import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";

import { I18nProvider } from "@/lib/i18n/provider";

vi.mock("@/lib/audio/neural-voice", () => ({
  NeuralVoice: class {
    abort() {}
    load() {
      return Promise.resolve();
    }
    isCached() {
      return Promise.resolve(false);
    }
    dispose() {}
  },
  isAbort: () => false,
  neuralDownloadBytes: () => 0,
  neuralModel: () => ({ id: "mock-model", label: "Mock", bytes: 0 }),
  neuralModels: () => [],
  neuralVoiceSupported: () => true,
}));

vi.mock("@/lib/audio/neural-speaker", () => ({
  NeuralSpeaker: class {
    unlock() {}
    speak() {}
    cancel() {}
    pause() {}
    resume() {}
    prefetch() {}
  },
}));

vi.mock("@/lib/audio/synthesis-cache", () => ({
  clearSynthCache: () => {},
  countSynthChunks: () => 0,
}));

import { BlogAudioPlayer } from "@/components/blog/blog-audio-player";
import { NarrationEngine } from "@/lib/audio/narration-core";

const ROOT = "[data-audio-text-root]";

function mountArticle() {
  document.body.innerHTML = `<div data-audio-text-root><p>Bonjour le monde</p></div>`;
}

function renderPlayer() {
  return render(
    <I18nProvider initialLocale="fr">
      <BlogAudioPlayer
        text="Bonjour le monde"
        title="Test"
        lang="fr"
        storageKey="test-click-to-read"
        trackSelector={ROOT}
      />
    </I18nProvider>,
  );
}

beforeEach(() => {
  mountArticle();
  // jsdom exposes no speech engine at all: this is the Brave / LibreWolf /
  // Mullvad case, where the local neural voice is the only way to listen.
  delete (window as unknown as { speechSynthesis?: unknown }).speechSynthesis;
});

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

describe("click-to-read", () => {
  it("arms word tracking without the browser speech engine", async () => {
    renderPlayer();
    const player = await screen.findByTestId("blog-audio-player");
    await waitFor(() => expect(player.getAttribute("data-audio-tracking")).toBe("on"));
  });

  it("resumes narration at the clicked word", async () => {
    const spy = vi.spyOn(NarrationEngine.prototype, "playFromWord");
    renderPlayer();
    await screen.findByTestId("blog-audio-player");

    // jsdom has neither caretPositionFromPoint nor caretRangeFromPoint: provide
    // the one the engine falls back to, pointing at the first word.
    const text = document.querySelector("p")?.firstChild;
    if (!text) throw new Error("paragraph text missing");
    (document as unknown as { caretRangeFromPoint?: unknown }).caretRangeFromPoint = () => {
      const range = document.createRange();
      range.setStart(text, 1);
      range.setEnd(text, 1);
      return range;
    };

    await waitFor(() => expect(document.querySelector("p")).not.toBeNull());
    fireEvent.click(document.querySelector("p") as Element);

    await waitFor(() => expect(spy).toHaveBeenCalled());
    expect(spy.mock.calls[0]?.[0]).toBe(0);
    delete (document as unknown as { caretRangeFromPoint?: unknown }).caretRangeFromPoint;
  });
});

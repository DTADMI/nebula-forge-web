// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";

import { NeuralSpeaker } from "@/lib/audio/neural-speaker";
import type { NarrationRequest } from "@/lib/audio/narration-core";
import type { NeuralVoice } from "@/lib/audio/neural-voice";

function request(overrides: Partial<NarrationRequest> = {}): NarrationRequest & {
  done: ReturnType<typeof vi.fn>;
} {
  const done = vi.fn();
  return {
    text: "Le consentement n'existe pas.",
    lang: "fr-CA",
    rate: 1,
    pitch: 1,
    volume: 1,
    voice: null,
    onStart: vi.fn(),
    onBoundary: vi.fn(),
    onDone: done,
    done,
    ...overrides,
  };
}

function fakeVoice(synthesize: () => Promise<ArrayBuffer>): NeuralVoice {
  return { ready: true, modelId: "fr_FR-siwis-medium", synthesize } as unknown as NeuralVoice;
}

describe("NeuralSpeaker", () => {
  it("reports a failed synthesis instead of failing silently", async () => {
    const errors: string[] = [];
    const speaker = new NeuralSpeaker(fakeVoice(() => Promise.reject(new Error("worker died"))), {
      onError: (message) => errors.push(message),
    });
    const req = request();
    speaker.speak(req);
    await vi.waitFor(() => expect(req.done).toHaveBeenCalled());
    expect(errors[0]).toContain("worker died");
    // The chunk is skipped so the reader is not frozen; the host shows the message
    // and stops the reading (see the player's onError).
    expect(req.done).toHaveBeenCalledTimes(1);
  });

  it("stops cleanly: a cancelled chunk never reports done", async () => {
    const speaker = new NeuralSpeaker(fakeVoice(() => new Promise(() => undefined)));
    const req = request();
    speaker.speak(req);
    speaker.cancel();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(req.done).not.toHaveBeenCalled();
  });
});

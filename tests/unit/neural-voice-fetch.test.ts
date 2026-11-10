import { afterEach, describe, expect, it, vi } from "vitest";

import { fetchWithProgress, isAbort } from "@/lib/audio/neural-voice";

/** A body that yields the given parts, one at a time, like a real stream. */
function streamOf(parts: Uint8Array[]): ReadableStream<Uint8Array> {
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const part of parts) controller.enqueue(part);
      controller.close();
    },
  });
}

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("fetchWithProgress", () => {
  it("merges the stream, reports progress and returns the bytes", async () => {
    const parts = [new Uint8Array([1, 2, 3]), new Uint8Array([4, 5])];
    globalThis.fetch = vi.fn(async () =>
      new Response(streamOf(parts), { headers: { "content-length": "5" } }),
    ) as unknown as typeof fetch;

    const seen: number[] = [];
    const buffer = await fetchWithProgress("/audio-voices/x.onnx", (progress) =>
      seen.push(progress.loaded),
    );
    expect(new Uint8Array(buffer)).toEqual(new Uint8Array([1, 2, 3, 4, 5]));
    expect(seen).toEqual([3, 5]);
  });

  it("stops on an aborted signal instead of downloading the whole voice", async () => {
    const controller = new AbortController();
    globalThis.fetch = vi.fn(async (_url: string, init?: RequestInit) => {
      // A real fetch rejects when the signal aborts before the response starts.
      if (init?.signal?.aborted) throw new DOMException("aborted", "AbortError");
      return new Response(streamOf([new Uint8Array(10)]), { headers: { "content-length": "10" } });
    }) as unknown as typeof fetch;

    controller.abort();
    await expect(
      fetchWithProgress("/audio-voices/x.onnx", undefined, controller.signal),
    ).rejects.toMatchObject({ name: "AbortError" });
  });

  it("surfaces a real HTTP failure with its status", async () => {
    globalThis.fetch = vi.fn(async () => new Response("nope", { status: 503 })) as unknown as typeof fetch;
    await expect(fetchWithProgress("/audio-voices/x.onnx")).rejects.toThrow("503");
  });
});

describe("isAbort", () => {
  it("recognises a cancel, so it is never shown as a fault", () => {
    expect(isAbort(new DOMException("aborted", "AbortError"))).toBe(true);
    expect(isAbort(new Error("the user aborted a request"))).toBe(true);
    expect(isAbort(new Error("503 /audio-voices/x.onnx"))).toBe(false);
    expect(isAbort(null)).toBe(false);
  });
});

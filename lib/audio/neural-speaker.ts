/**
 * Speech backend for the local neural voice (NF-AUDIO-002).
 *
 * The narration engine asks a backend to speak one chunk and listens for
 * `onStart` / `onBoundary` / `onDone` (see `narration-core.SystemSpeaker`). This
 * backend answers with real audio instead of a platform utterance, so the reading
 * logic, the word map, the highlight, the follow-scroll and the remembered
 * position are reused unchanged.
 *
 * Three things are deliberate here:
 *  - the audio element is unlocked inside the first user gesture, otherwise a
 *    promise-resolved `play()` is refused by the strictest browsers (iOS/macOS
 *    Safari), and the player would look dead;
 *  - the next chunk is synthesized while the current one plays: inference takes
 *    about 1.1 s for 6.6 s of speech (measured 2026-11-09), so without prefetch
 *    there is an audible gap at every sentence boundary;
 *  - a failed chunk never stops the reading: it is skipped and the failure is
 *    reported to the host, which is free to show it.
 *  - a chunk already synthesized once is served from the persistent cache
 *    (`synthesis-cache.ts`), so coming back to a sentence, or re-reading a note,
 *    costs nothing.
 */

import type { NarrationRequest, NarrationSpeaker } from './narration-core';

import type { NeuralVoice } from './neural-voice';
import { chunkCacheKey, readSynthChunk, writeSynthChunk } from './synthesis-cache';

/** ~8 chunk audio URLs is a few megabytes of WAV; older ones are revoked. */
const MAX_CACHED_CHUNKS = 8;

export interface NeuralSpeakerOptions {
  onError?: (message: string) => void;
}

export class NeuralSpeaker implements NarrationSpeaker {
  private readonly voice: NeuralVoice;
  private readonly options: NeuralSpeakerOptions;
  private audio: HTMLAudioElement | null = null;
  private generation = 0;
  private readonly urls = new Map<string, string>();
  private readonly pending = new Map<string, Promise<string>>();

  constructor(voice: NeuralVoice, options: NeuralSpeakerOptions = {}) {
    this.voice = voice;
    this.options = options;
  }

  get ready(): boolean {
    return this.voice.ready;
  }

  private element(): HTMLAudioElement {
    if (!this.audio) this.audio = new Audio();
    return this.audio;
  }

  /**
   * Must be called from a user gesture. Playing an element once, muted, tells the
   * browser that this element is allowed to play later, when the audio arrives
   * from the worker.
   */
  unlock(): void {
    const audio = this.element();
    try {
      audio.muted = true;
      void audio.play().catch(() => undefined);
      audio.pause();
      audio.currentTime = 0;
      audio.muted = false;
    } catch {
      // Nothing to unlock (element without a source yet): the first real play()
      // happens inside the click handler anyway.
    }
  }

  private key(text: string, rate: number): string {
    return `${rate}|${text}`;
  }

  private remember(key: string, url: string): void {
    this.urls.set(key, url);
    while (this.urls.size > MAX_CACHED_CHUNKS) {
      const oldest = this.urls.keys().next();
      if (oldest.done) break;
      const stale = this.urls.get(oldest.value);
      this.urls.delete(oldest.value);
      if (stale) URL.revokeObjectURL(stale);
    }
  }

  /**
   * One chunk's WAV, cheapest source first: the in-page object-URL cache, then
   * the persistent cache (a sentence already heard), then the worker.
   *
   * Measured 2026-11-09: synthesis is ~1.1 s for 6.6 s of audio, so a repeated
   * sentence is a full second of silence without this.
   */
  private async bufferFor(text: string, rate: number): Promise<ArrayBuffer> {
    const cacheKey = chunkCacheKey({ model: this.voice.modelId, rate, text });
    const stored = await readSynthChunk(cacheKey);
    if (stored) return stored;
    const wav = await this.voice.synthesize(text, rate);
    // Not awaited: a cache write must never delay the audio the reader is waiting for.
    void writeSynthChunk(cacheKey, wav);
    return wav;
  }

  /** Synthesize (or reuse) one chunk as an object URL. */
  private urlFor(text: string, rate: number): Promise<string> {
    const key = this.key(text, rate);
    const cached = this.urls.get(key);
    if (cached) return Promise.resolve(cached);
    const inFlight = this.pending.get(key);
    if (inFlight) return inFlight;
    const promise = this.bufferFor(text, rate)
      .then((buffer) => {
        const url = URL.createObjectURL(new Blob([buffer], { type: 'audio/x-wav' }));
        this.remember(key, url);
        return url;
      })
      .finally(() => this.pending.delete(key));
    this.pending.set(key, promise);
    return promise;
  }

  /** Warm the next chunk while the current one plays. */
  prefetch(text: string, rate: number): void {
    if (!this.voice.ready || !text) return;
    void this.urlFor(text, rate).catch(() => undefined);
  }

  speak(request: NarrationRequest): void {
    const generation = ++this.generation;
    const audio = this.element();
    audio.volume = Math.max(0, Math.min(1, request.volume || 1));
    void this.urlFor(request.text, request.rate)
      .then((url) => {
        if (generation !== this.generation) return;
        audio.src = url;
        audio.onplaying = () => {
          if (generation !== this.generation) return;
          request.onStart();
        };
        audio.onended = () => {
          if (generation !== this.generation) return;
          audio.onended = null;
          audio.onplaying = null;
          request.onDone();
        };
        const started = audio.play();
        if (started && typeof started.catch === 'function') {
          started.catch((error: unknown) => {
            if (generation !== this.generation) return;
            this.report(error);
            // Never leave the reader waiting on a rejected play(): skip the chunk
            // so the next one can run inside a fresh gesture.
            request.onDone();
          });
        }
      })
      .catch((error: unknown) => {
        if (generation !== this.generation) return;
        this.report(error);
        request.onDone();
      });
  }

  private report(error: unknown): void {
    const message = error instanceof Error ? error.message : String(error);
    if (this.options.onError) this.options.onError(message);
  }

  cancel(): void {
    this.generation += 1;
    const audio = this.audio;
    if (!audio) return;
    audio.onended = null;
    audio.onplaying = null;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
  }

  dispose(): void {
    this.cancel();
    for (const url of this.urls.values()) URL.revokeObjectURL(url);
    this.urls.clear();
    this.pending.clear();
  }
}

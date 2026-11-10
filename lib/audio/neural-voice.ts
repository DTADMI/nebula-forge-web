/**
 * Local neural voice (NF-AUDIO-002): Piper VITS in the browser.
 *
 * WHY THIS EXISTS
 * The blog player used to read with `window.speechSynthesis` only. That is the
 * right default, and on Windows, macOS, iOS and Android the platform voice is
 * excellent. On Linux it is not: every browser is routed to speech-dispatcher,
 * whose default module must stay `espeak-ng`, so the reader gets a mechanical
 * voice. The alternative, making Piper the default module, freezes the browser
 * (the generic module plays the audio itself and returns only at the end), which
 * is why the host-level route was abandoned on 2026-10-19.
 *
 * The durable answer is therefore in the page, not on the machine: synthesize
 * locally with Piper through WebAssembly. It works on every browser and every
 * system that can run WebAssembly, needs no server, no key, no third-party
 * service, stores no audio, and never goes stale with the text.
 *
 * COST, STATED HONESTLY
 * The first use downloads the voice (~60 MB) plus the phonemizer (~19 MB) and the
 * runtime (~11 MB); everything is cached by the browser afterwards, and the
 * download only happens when the reader asks for it, which on Windows, macOS,
 * Android and iOS never happens. The text never leaves the device.
 */

/** The two languages the site narrates. */
export type NeuralLang = 'fr' | 'en';

/** One shipped voice. Sizes are the measured on-disk sizes of the model file. */
export interface NeuralModel {
  id: string;
  /**
   * Reader-facing label. Voice names are proper nouns, so they are not translated:
   * only the quality wording would be, and it is deliberately kept plain.
   */
  label: string;
  modelBytes: number;
  credit: string;
  /** The model used when the reader has no preference yet. */
  default?: boolean;
}

/**
 * Voices shipped with the site, per language. Two French timbres exist because a
 * single voice is not a choice: a reader may want a lighter download or another
 * voice. Only the chosen one is downloaded, and the engine picks the default.
 */
export const NEURAL_MODELS: Record<NeuralLang, readonly NeuralModel[]> = {
  fr: [
    {
      id: 'fr_FR-siwis-medium',
      label: 'Siwis',
      modelBytes: 63_221_984,
      credit: 'Piper (rhasspy), voix fr_FR-siwis-medium, données SIWIS, CC BY 4.0',
      default: true,
    },
    {
      id: 'fr_FR-tom-medium',
      label: 'Tom',
      modelBytes: 63_511_038,
      credit: 'Piper (rhasspy), voix fr_FR-tom-medium, données SIWIS, CC BY 4.0',
    },
  ],
  en: [
    {
      id: 'en_US-ljspeech-medium',
      label: 'LJ Speech',
      modelBytes: 63_531_379,
      credit: 'Piper (rhasspy), voice en_US-ljspeech-medium, LJ Speech dataset, public domain',
      default: true,
    },
  ],
} as const;

/** Phonemizer and inference runtime, shared by every model (downloaded once). */
const SHARED_BYTES = 19_300_000 + 11_300_000;

export function neuralModels(lang: NeuralLang): readonly NeuralModel[] {
  return NEURAL_MODELS[lang];
}

/** The model for `lang`, or the default one when `modelId` is unknown. */
export function neuralModel(lang: NeuralLang, modelId?: string | null): NeuralModel {
  const models = NEURAL_MODELS[lang];
  return models.find((model) => model.id === modelId) ?? models.find((model) => model.default) ?? models[0];
}


export type NeuralVoiceStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface NeuralVoiceProgress {
  loaded: number;
  total: number;
}

/** Everything the chosen voice needs, in bytes: what the reader is asked to accept. */
export function neuralDownloadBytes(lang: NeuralLang, modelId?: string): number {
  return neuralModel(lang, modelId).modelBytes + SHARED_BYTES;
}

const DEFAULT_BASE = '/audio-voices';
const CACHE_NAME = 'nf-neural-voice-v1';

/** True when this browser can run a local neural voice at all. */
export function neuralVoiceSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return typeof Worker !== 'undefined' && typeof WebAssembly !== 'undefined' && typeof fetch === 'function';
}

/** True for the "the reader cancelled" error, which must never be shown as a fault. */
export function isAbort(error: unknown): boolean {
  if (!error) return false;
  if (typeof error === 'object' && 'name' in error && (error as { name?: string }).name === 'AbortError') {
    return true;
  }
  return error instanceof Error && /abort/i.test(error.message);
}

async function readCache(url: string): Promise<ArrayBuffer | null> {
  if (typeof caches === 'undefined') return null;
  try {
    const cache = await caches.open(CACHE_NAME);
    const hit = await cache.match(url);
    return hit ? await hit.arrayBuffer() : null;
  } catch {
    return null;
  }
}

async function writeCache(url: string, buffer: ArrayBuffer): Promise<void> {
  if (typeof caches === 'undefined') return;
  try {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(url, new Response(buffer.slice(0)));
  } catch {
    // Private mode or a full quota: the voice still works for this visit, it is
    // simply downloaded again next time. Never fail the feature for a cache write.
  }
}

/**
 * Download with progress, and with a way OUT.
 *
 * A voice is 63 MB: on a phone plan, or when the reader changes their mind, an
 * uncancellable download is a trap. The signal aborts the request and the chunk
 * loop, and the error keeps its `AbortError` name so the caller can tell
 * "cancelled" from "failed" (one deserves a message, the other does not).
 */
export async function fetchWithProgress(
  url: string,
  onProgress?: (progress: NeuralVoiceProgress) => void,
  signal?: AbortSignal,
): Promise<ArrayBuffer> {
  const response = await fetch(url, signal ? { signal } : undefined);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  const total = Number(response.headers.get('content-length') ?? 0);
  if (!response.body) return response.arrayBuffer();
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let loaded = 0;
  try {
    for (;;) {
      if (signal?.aborted) throw new DOMException('aborted', 'AbortError');
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        loaded += value.byteLength;
        if (onProgress) onProgress({ loaded, total: total || loaded });
      }
    }
  } catch (error) {
    // Release the stream, so the connection is not kept open after a cancel.
    void reader.cancel().catch(() => undefined);
    throw error;
  }
  const merged = new Uint8Array(loaded);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return merged.buffer;
}

interface PendingInit {
  resolve: () => void;
  reject: (error: Error) => void;
}

interface PendingSynth {
  resolve: (buffer: ArrayBuffer) => void;
  reject: (error: Error) => void;
}

interface WorkerAnswer {
  id: number;
  ok: boolean;
  wav?: ArrayBuffer;
  error?: string;
  audioSeconds?: number;
}

/**
 * One voice (one language), loaded once and reused for the whole page: the
 * worker and the ONNX session are the expensive part (measured: ~0.9 s to build
 * the session from a warm cache), so they are never rebuilt per sentence.
 */
export class NeuralVoice {
  readonly lang: NeuralLang;
  readonly model: NeuralModel;
  status: NeuralVoiceStatus = 'idle';
  error: string | null = null;

  private readonly base: string;
  private readonly workerUrl: string;
  private worker: Worker | null = null;
  private nextId = 1;
  private readonly inits = new Map<number, PendingInit>();
  private readonly synths = new Map<number, PendingSynth>();
  private loadPromise: Promise<void> | null = null;
  private controller: AbortController | null = null;

  constructor(
    lang: NeuralLang,
    options: { base?: string; workerUrl?: string; modelId?: string } = {},
  ) {
    this.lang = lang;
    this.model = neuralModel(lang, options.modelId);
    this.base = options.base ?? DEFAULT_BASE;
    this.workerUrl = options.workerUrl ?? `${this.base}/piper-worker.js`;
  }

  get modelId(): string {
    return this.model.id;
  }

  get ready(): boolean {
    return this.status === 'ready';
  }

  /** True when the model is already stored on this device (no download needed). */
  async isCached(): Promise<boolean> {
    const url = `${this.base}/${this.modelId}.onnx`;
    return (await readCache(url)) !== null;
  }

  /** Download (or read from cache) and initialise. Idempotent. */
  load(onProgress?: (progress: NeuralVoiceProgress) => void, signal?: AbortSignal): Promise<void> {
    if (this.loadPromise) return this.loadPromise;
    this.status = 'loading';
    this.error = null;
    this.controller = signal ? null : new AbortController();
    const effective = signal ?? this.controller?.signal;
    this.loadPromise = this.doLoad(onProgress, effective).catch((error: unknown) => {
      this.loadPromise = null;
      // A cancel is not a failure: the reader asked for it, so the voice goes back
      // to "not downloaded" without an error message.
      if (isAbort(error)) {
        this.status = 'idle';
        this.error = null;
        throw error instanceof Error ? error : new Error('aborted');
      }
      this.status = 'error';
      this.error = error instanceof Error ? error.message : String(error);
      throw error instanceof Error ? error : new Error(this.error);
    });
    return this.loadPromise;
  }

  /** Cancel an in-flight download; the model is left untouched. */
  abort(): void {
    this.controller?.abort();
    this.controller = null;
  }

  private async doLoad(
    onProgress?: (progress: NeuralVoiceProgress) => void,
    signal?: AbortSignal,
  ): Promise<void> {
    const modelUrl = `${this.base}/${this.modelId}.onnx`;
    const configUrl = `${this.base}/${this.modelId}.onnx.json`;

    const configResponse = await fetch(configUrl, signal ? { signal } : undefined);
    const configText = await configResponse.text();
    const config = JSON.parse(configText) as Record<string, unknown>;

    let model = await readCache(modelUrl);
    if (!model) {
      model = await fetchWithProgress(modelUrl, onProgress, signal);
      await writeCache(modelUrl, model);
    } else if (onProgress) {
      onProgress({ loaded: model.byteLength, total: model.byteLength });
    }

    const worker = new Worker(this.workerUrl);
    worker.onmessage = (event: MessageEvent<WorkerAnswer>) => this.onMessage(event.data);
    worker.onerror = (event: ErrorEvent) => this.fail(new Error(event.message || 'worker error'));
    this.worker = worker;

    await new Promise<void>((resolve, reject) => {
      const id = this.nextId++;
      this.inits.set(id, { resolve, reject });
      worker.postMessage({ id, type: 'init', model, config }, [model]);
    });
    this.status = 'ready';
  }

  private onMessage(answer: WorkerAnswer): void {
    if (!answer || typeof answer.id !== 'number') return;
    const init = this.inits.get(answer.id);
    if (init) {
      this.inits.delete(answer.id);
      if (answer.ok) init.resolve();
      else init.reject(new Error(answer.error ?? 'initialisation failed'));
      return;
    }
    const synth = this.synths.get(answer.id);
    if (!synth) return;
    this.synths.delete(answer.id);
    if (answer.ok && answer.wav) synth.resolve(answer.wav);
    else synth.reject(new Error(answer.error ?? 'synthesis failed'));
  }

  private fail(error: Error): void {
    this.status = 'error';
    this.error = error.message;
    for (const pending of this.inits.values()) pending.reject(error);
    for (const pending of this.synths.values()) pending.reject(error);
    this.inits.clear();
    this.synths.clear();
  }

  /** Synthesize one chunk. `rate` follows the reader's speed (1 = normal). */
  synthesize(text: string, rate = 1): Promise<ArrayBuffer> {
    const worker = this.worker;
    if (!worker || this.status !== 'ready') {
      return Promise.reject(new Error('neural voice not ready'));
    }
    const id = this.nextId++;
    // Piper's `length_scale`: > 1 is slower. The player's rate is the inverse.
    const lengthScale = rate > 0 ? 1 / rate : 1;
    return new Promise<ArrayBuffer>((resolve, reject) => {
      this.synths.set(id, { resolve, reject });
      worker.postMessage({ id, type: 'synth', text, lengthScale });
    });
  }

  dispose(): void {
    this.worker?.terminate();
    this.worker = null;
    this.status = 'idle';
    this.loadPromise = null;
    this.inits.clear();
    this.synths.clear();
  }
}

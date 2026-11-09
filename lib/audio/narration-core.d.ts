/**
 * Types for the framework-agnostic narration engine (NF-AUDIO-001).
 * The implementation is plain ESM in `narration-core.js`, shared by the React
 * public player and the vanilla authoring CMS.
 */

export interface SpeechChunk {
  text: string;
  /** Index of this chunk's first token in the whole text (same `\S+` rule). */
  firstWordIndex: number;
}

export interface AudioWord {
  text: string;
  range: Range;
}

export interface AudioWordMap {
  words: AudioWord[];
  text: string;
}

export function countSpeechWords(text: string): number;
export function normalizeForSpeech(text: string): string;
export const SPEECH_WORDS_PER_MINUTE: number;
/** Target chunk length (a single sentence may reach the 900-char ceiling). */
export const DEFAULT_MAX_CHUNK_LENGTH: number;
export function estimateSpeechMs(text: string, rate?: number): number;
export function splitIntoSpeechChunksWithWordIndex(text: string, maxLength?: number, lang?: string): SpeechChunk[];
export function splitIntoSpeechChunks(text: string, maxLength?: number, lang?: string): string[];
export function sliceFromWord(text: string, skip: number): string;
export function collectAudioWords(root: Element): AudioWordMap;
export function wordIndexAtCaret(words: AudioWord[], node: Node | null, offset: number): number;
export function wordIndexAtPoint(words: AudioWord[], x: number, y: number): number;

export type NarrationMode = 'idle' | 'playing' | 'paused';

/**
 * One chunk handed to a speech backend. The backend answers through the
 * callbacks: `onStart` when audio really begins, `onBoundary` with the number of
 * words already spoken, and `onDone` exactly once when the audio is over.
 */
export interface NarrationRequest {
  text: string;
  lang: string;
  rate: number;
  pitch: number;
  volume: number;
  voice: SpeechSynthesisVoice | null;
  onStart: () => void;
  onBoundary: (wordsSpoken: number) => void;
  onDone: () => void;
}

/**
 * Speech backend. The default is the browser Web Speech API (`SystemSpeaker`).
 * A host can supply another one (a local neural voice, for instance) to replace
 * a mechanical platform voice without touching the reading logic.
 */
export interface NarrationSpeaker {
  speak(request: NarrationRequest): void;
  cancel(): void;
  clearTimers?(): void;
  pause?(): void;
  resume?(): void;
  /** Synthesize a chunk before it is needed (local backends only). */
  prefetch?(text: string, rate: number): void;
}

export class SystemSpeaker implements NarrationSpeaker {
  constructor(engine: NarrationEngine);
  speak(request: NarrationRequest): void;
  cancel(): void;
  clearTimers(): void;
  pause(): void;
  resume(): void;
}

export interface NarrationEngineOptions {
  getRoot: () => Element | null;
  getFallbackText?: () => string;
  getLang?: () => string;
  getVoice?: () => SpeechSynthesisVoice | null;
  /** Overrides the browser speech engine with a host-provided backend. */
  getSpeaker?: () => NarrationSpeaker | null;
  getRate?: () => number;
  getPitch?: () => number;
  getVolume?: () => number;
  isFollow?: () => boolean;
  isLineFocus?: () => boolean;
  shouldStopAfterChunk?: () => boolean;
  getPositionKey?: () => string;
  onMode?: (mode: NarrationMode) => void;
  onProgress?: (index: number, total: number) => void;
  highlightName?: string;
}

export class NarrationEngine {
  constructor(options: NarrationEngineOptions);
  readonly mode: NarrationMode;
  readonly index: number;
  readonly wordOffset: number;
  readonly finished: boolean;
  readonly words: AudioWord[];
  readonly chunks: SpeechChunk[];
  readonly paragraphStarts: number[];
  readonly supported: boolean;
  get total(): number;
  build(): number;
  persist(): void;
  restore(): void;
  play(index?: number, skip?: number): void;
  toggle(): void;
  pause(): void;
  skip(delta: number): void;
  restart(): void;
  seek(index: number): void;
  jumpParagraph(direction: number): void;
  chunkForWord(wordIndex: number): number;
  playFromWord(wordIndex: number): void;
  speakText(text: string): void;
  wordIndexAtPoint(x: number, y: number): number;
  destroy(): void;
}

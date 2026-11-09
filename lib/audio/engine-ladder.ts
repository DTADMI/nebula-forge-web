/**
 * Which engine reads the article, and when to offer the local neural voice.
 *
 * The rule the project committed to (NF-AUDIO-002) is a ladder, from the cheapest
 * and best option to the last resort:
 *
 *  1. a neural system voice (Windows, macOS, iOS, Android, Edge) - nothing to
 *     download, keep it;
 *  2. the local neural voice (Piper in the browser) - offered only when the
 *     platform voice is mechanical or absent, never imposed;
 *  3. the platform voice as it is - still usable, honestly labelled.
 *
 * Pure and framework-free, so the decision is unit tested instead of being
 * rediscovered inside a component.
 */

import type { VoiceFamily } from './voice-catalog';

export type NarrationEngineChoice = 'system' | 'neural';

/** The reader's explicit choice, remembered across visits. */
export type EnginePreference = 'auto' | 'system' | 'neural';

/** `none` = the platform exposes no voice at all (Brave, LibreWolf, Mullvad). */
export type SystemVoiceFamily = VoiceFamily | 'none';

export function systemVoiceIsMechanical(family: SystemVoiceFamily): boolean {
  return family === 'espeak' || family === 'none' || family === 'unknown';
}

export interface EngineChoiceInput {
  systemFamily: SystemVoiceFamily;
  neuralReady: boolean;
  preference: EnginePreference;
}

/**
 * Which engine to use right now. An explicit reader choice wins whenever it can
 * be honoured; `auto` prefers a neural platform voice and only falls back to the
 * local one when the platform voice is mechanical or missing.
 */
export function chooseNarrationEngine(input: EngineChoiceInput): NarrationEngineChoice {
  const { systemFamily, neuralReady, preference } = input;
  if (preference === 'neural') return neuralReady ? 'neural' : 'system';
  if (preference === 'system') return 'system';
  if (neuralReady && systemVoiceIsMechanical(systemFamily)) return 'neural';
  return 'system';
}

export interface NeuralOfferInput {
  systemFamily: SystemVoiceFamily;
  /** The browser can run the local voice (WebAssembly + worker). */
  neuralSupported: boolean;
  neuralReady: boolean;
  preference: EnginePreference;
}

/**
 * Whether to show the download offer. It is shown exactly when it can change
 * something for this reader: a mechanical or missing platform voice, on a browser
 * that can run the local voice, and without a previous "no thanks" (the reader's
 * explicit preference for the system voice is never fought).
 */
export function shouldOfferNeuralVoice(input: NeuralOfferInput): boolean {
  if (!input.neuralSupported) return false;
  if (input.neuralReady) return false;
  if (input.preference === 'system') return false;
  // A known-good platform voice: do not spend 90 MB of the reader's bandwidth.
  return systemVoiceIsMechanical(input.systemFamily);
}

export interface NeuralAutoLoadInput {
  /** The model is already stored on this device (Cache API). */
  cached: boolean;
  preference: EnginePreference;
}

/**
 * Whether to load the local voice again WITHOUT asking, at page load.
 *
 * The defect this prevents is measured and reported by the reader: the voice was
 * downloaded, heard, and then "came back robotic" after restarting Firefox,
 * because activation used to need a click every visit and the fallback is the
 * system voice. A model already on the device is not a download: load it, and
 * let the ladder decide whether it is actually used.
 *
 * A reader who explicitly chose the system voice is never overridden.
 */
export function shouldAutoLoadNeuralVoice(input: NeuralAutoLoadInput): boolean {
  if (!input.cached) return false;
  return input.preference === 'neural' || input.preference === 'auto';
}

/** What the voice control must offer, given the engine that actually speaks. */
export type VoiceSelector = 'system-voices' | 'neural-model';

/**
 * The selectable voice list follows the ENGINE, never the platform.
 *
 * Defect this prevents (measured in VoxForge, 2026-11-09): the toolbar listed
 * the browser's 13 362 espeak-ng variants while the local neural voice was
 * speaking, so the reader saw a long list, and picking a name changed nothing.
 * With the local voice active the honest control is the model that is running,
 * not a menu of voices that cannot be used.
 */
export function voiceSelectorFor(engine: NarrationEngineChoice): VoiceSelector {
  return engine === 'neural' ? 'neural-model' : 'system-voices';
}

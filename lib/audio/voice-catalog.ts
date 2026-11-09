/**
 * Voice catalogue: ranking and curation for the browser speech engine.
 *
 * WHY THIS EXISTS
 * On Linux, Firefox exposes speech-dispatcher's whole default module as voices.
 * With espeak-ng that is thousands of variants ("French (France)+Edward",
 * "Afrikaans+Adam", ...), all reported as `localService: false`, and a Piper
 * voice added to a non-default module is invisible to the browser. The old
 * `pickVoice` took the first exact region match, so a reader could land on an
 * arbitrary mechanical espeak variant, and the selector listed hundreds of
 * options.
 *
 * This module ranks voices so the best available one is used by default, keeps
 * the selector short, and names the family so the UI can say when only a
 * mechanical voice exists. Pure and framework-free, therefore unit tested.
 */

/** Minimal shape of a `SpeechSynthesisVoice`, so this is testable without a DOM. */
export interface VoiceLike {
  name: string;
  lang: string;
  localService?: boolean;
  default?: boolean;
}

export type VoiceFamily = 'neural' | 'espeak' | 'unknown';

/**
 * Voice names known to be neural or vendor-provided. Kept explicit rather than
 * guessed: a false positive promotes a weak voice, a false negative only costs
 * ranking position.
 */
const NEURAL_HINTS =
  /(natural|neural|online|google|microsoft|piper|siwis|lessac|amy|enhanced|premium|multilingual|siri|samantha|thomas)/i;

/** espeak-ng naming under speech-dispatcher: "<Language>+<Variant>". */
const ESPEAK_VARIANT = /\+/;

export function voiceFamily(name: string): VoiceFamily {
  if (NEURAL_HINTS.test(name)) return 'neural';
  // A "+" in the name is the speech-dispatcher / espeak-ng variant marker; it is
  // never part of a vendor voice name.
  if (ESPEAK_VARIANT.test(name)) return 'espeak';
  return 'unknown';
}

const REGION_PREFERENCE: Record<'fr' | 'en', string[]> = {
  fr: ['fr-ca', 'fr-fr'],
  en: ['en-ca', 'en-us', 'en-gb'],
};

/** Higher is better. Neural beats vendor-unknown beats espeak; local and region break ties. */
export function scoreVoice(voice: VoiceLike, lang: 'fr' | 'en'): number {
  let score = 0;
  const family = voiceFamily(voice.name || '');
  if (family === 'neural') score += 100;
  else if (family === 'espeak') score -= 100;

  if (voice.localService) score += 10;
  if (voice.default) score += 5;

  const code = (voice.lang || '').toLowerCase();
  if (REGION_PREFERENCE[lang].includes(code)) score += 20;
  if (code === lang) score += 5;

  return score;
}

/** Voices of `lang`, deduplicated, best first. */
export function rankVoices<V extends VoiceLike>(voices: readonly V[], lang: 'fr' | 'en'): V[] {
  const prefix = lang === 'fr' ? 'fr' : 'en';
  const seen = new Set<string>();
  const candidates: V[] = [];

  for (const voice of voices) {
    const code = (voice.lang || '').toLowerCase();
    if (!code.startsWith(prefix)) continue;
    const key = `${voice.name}|${code}`;
    if (seen.has(key)) continue;
    seen.add(key);
    candidates.push(voice);
  }

  return candidates.sort((a, b) => {
    const diff = scoreVoice(b, lang) - scoreVoice(a, lang);
    if (diff !== 0) return diff;
    return (a.name || '').localeCompare(b.name || '');
  });
}

/** Best available voice for the language, or `null`. */
export function pickVoice<V extends VoiceLike>(voices: readonly V[], lang: 'fr' | 'en'): V | null {
  return rankVoices(voices, lang)[0] ?? null;
}

/**
 * Top voices for the selector. The cap is the point: a browser can expose
 * hundreds of near-identical entries, and a `<select>` with hundreds of options
 * is a dead control, not a choice.
 */
export function curateVoices<V extends VoiceLike>(
  voices: readonly V[],
  lang: 'fr' | 'en',
  limit = 24,
): V[] {
  return rankVoices(voices, lang).slice(0, limit);
}

/** Family of the voice that would actually be used. */
export function bestVoiceFamily(voices: readonly VoiceLike[], lang: 'fr' | 'en'): VoiceFamily {
  const best = pickVoice(voices, lang);
  return best ? voiceFamily(best.name) : 'unknown';
}

/** True when voices exist but the best one is the mechanical espeak family. */
export function onlyMechanicalVoices(voices: readonly VoiceLike[], lang: 'fr' | 'en'): boolean {
  return bestVoiceFamily(voices, lang) === 'espeak';
}

/** The quality a reader will actually hear, once the best voice is chosen. */
export type VoiceQuality = 'neural' | 'mechanical' | 'unknown';

export function heardQuality(voices: readonly VoiceLike[], lang: 'fr' | 'en'): VoiceQuality {
  const family = bestVoiceFamily(voices, lang);
  if (family === 'neural') return 'neural';
  if (family === 'espeak') return 'mechanical';
  return 'unknown';
}

/**
 * One entry of a voice selector, whatever engine is chosen.
 *
 * WHY THIS IS SHARED (ported from VoxForge, 2026-11-09)
 * The player used to build its list inline: the browser voices when the system
 * engine spoke, the shipped model when the local one did. Two places to get wrong,
 * and VoxForge had measured the failure: a selector listing 13 362 espeak-ng
 * variants while a Piper model was speaking, where picking a name changed nothing.
 * The list must follow the ENGINE, and both hosts should derive it the same way.
 */
export interface VoiceOption {
  /** What is stored: a model id for the local engine, a voice name for the system. */
  value: string;
  /** What the reader sees. */
  label: string;
  /** Where it comes from, so the list cannot lie about itself. */
  source: 'local' | 'browser';
}

export interface VoiceOptionSources {
  /** Shipped local models, in the order they should appear. */
  models?: readonly { id: string; label: string }[];
  /** Browser voices, already shaped like `SpeechSynthesisVoice`. */
  browserVoices?: readonly VoiceLike[];
  /** Language used to rank and filter the browser voices. */
  lang?: 'fr' | 'en';
  /** Cap for the browser list; a `<select>` with hundreds of options is dead. */
  limit?: number;
}

/**
 * The options a selector must offer for the engine that actually speaks.
 *
 * `local` returns the shipped models and nothing else: browser voices are useless
 * there. Any other value returns the ranked, capped browser voices. The function is
 * pure, so this contract is unit tested instead of being rediscovered in JSX.
 */
export function voiceOptionsFor(engine: 'local' | 'system', sources: VoiceOptionSources = {}): VoiceOption[] {
  if (engine === 'local') {
    return (sources.models ?? []).map((model) => ({
      value: model.id,
      label: model.label,
      source: 'local' as const,
    }));
  }
  return curateVoices(sources.browserVoices ?? [], sources.lang ?? 'fr', sources.limit ?? 24).map(
    (voice) => ({
      value: voice.name,
      label: `${voice.name} (${voice.lang})`,
      source: 'browser' as const,
    }),
  );
}

'use client';

import * as React from 'react';
import {
  ArrowDownToLine,
  Bookmark,
  BookmarkPlus,
  ChevronDown,
  ChevronUp,
  Headphones,
  Keyboard,
  Moon,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  Trash2,
  Type,
  Volume2,
} from 'lucide-react';

import { useI18n } from '@/lib/i18n/provider';
import { countSpeechWords, splitIntoSpeechChunksWithWordIndex } from '@/lib/audio/plain-text';
import { NarrationEngine, type NarrationMode } from '@/lib/audio/narration-core';
import { bestVoiceFamily, curateVoices, pickVoice, voiceOptionsFor } from '@/lib/audio/voice-catalog';
import {
  chooseNarrationEngine,
  shouldAutoLoadNeuralVoice,
  shouldOfferNeuralVoice,
  voiceSelectorFor,
  type EnginePreference,
  type SystemVoiceFamily,
} from '@/lib/audio/engine-ladder';
import {
  NeuralVoice,
  isAbort,
  neuralDownloadBytes,
  neuralModel,
  neuralModels,
  neuralVoiceSupported,
} from '@/lib/audio/neural-voice';
import { NeuralSpeaker } from '@/lib/audio/neural-speaker';
import { clearSynthCache, countSynthChunks } from '@/lib/audio/synthesis-cache';
import {
  addBookmark,
  createBookmark,
  readBookmarks,
  removeBookmark,
  writeBookmarks,
  type AudioBookmark,
} from '@/lib/audio/bookmarks';
import { cn } from '@/lib/utils';

export interface BlogAudioPlayerProps {
  /** Plain text of the article, read aloud by the browser speech engine. */
  text?: string | null;
  /** Language of the text: `fr` or `en`. */
  lang?: 'fr' | 'en';
  /** Article title, shown as the player label. */
  title?: string;
  /** Stable key (slug) used to remember the reader's position. */
  storageKey?: string;
  /** Selectable reading rates. Defaults to 0.75 / 1 / 1.25 / 1.5 / 2. */
  speeds?: number[];
  className?: string;
  /**
   * CSS selector of the rendered article body. When it resolves, the player
   * tracks the spoken word in that DOM, highlights it, follows it (optionally)
   * and lets the reader click a word to resume from there.
   */
  trackSelector?: string;
  /** Label overrides for projects that do not share the Nebula Forge i18n keys. */
  labels?: Partial<Record<keyof typeof LABEL_KEYS, string>>;
}

const LABEL_KEYS = {
  listen: '',
  play: '',
  pause: '',
  speed: '',
  voice: '',
  seek: '',
  skipBack: '',
  skipForward: '',
  unavailable: '',
  noVoices: '',
  mechanicalVoice: '',
  neuralOffer: '',
  neuralOfferDetail: '',
  neuralDownload: '',
  neuralDownloading: '',
  neuralFailed: '',
  neuralDismiss: '',
  neuralPrivacy: '',
  neuralCredit: '',
  engine: '',
  engineSystem: '',
  engineNeural: '',
  neuralNoPitch: '',
  neuralCancel: '',
  bookmarks: '',
  addBookmark: '',
  noBookmarks: '',
  bookmarkJump: '',
  removeBookmark: '',
  bookmarkAdded: '',
  bookmarkTooltip: '',
  audioCache: '',
  audioCacheClear: '',
  audioCacheTooltip: '',
  restart: '',
  follow: '',
  shortcuts: '',
  clickToRead: '',
  shortcutsHint: '',
  options: '',
  sleep: '',
  sleepOff: '',
  paragraphBack: '',
  paragraphForward: '',
  preview: '',
  volume: '',
  pitch: '',
  readingComfort: '',
  fontSize: '',
  lineHeight: '',
  letterSpacing: '',
  theme: '',
  themeDefault: '',
  themeSepia: '',
  themeContrast: '',
  lineFocus: '',
  readSelection: '',
  remaining: '',
  shortcutsTitle: '',
  reset: '',
  followTooltip: '',
  seekTooltip: '',
  skipBackTooltip: '',
  skipForwardTooltip: '',
  restartTooltip: '',
  volumeTooltip: '',
  pitchTooltip: '',
  fontSizeTooltip: '',
  lineHeightTooltip: '',
  letterSpacingTooltip: '',
  previewTooltip: '',
  readSelectionTooltip: '',
  resetComfortTooltip: '',
  themeTooltip: '',
} as const;

type ReadingTheme = 'default' | 'sepia' | 'contrast';

const DEFAULT_SPEEDS = [0.75, 1, 1.25, 1.5, 2];
const SLEEP_CHOICES = [0, 5, 15, 30, 60];
const PREFS_KEY = 'nf-article-audio-prefs';

interface AudioPrefs {
  speed?: number;
  voiceName?: string;
  engine?: EnginePreference;
  follow?: boolean;
  shortcuts?: boolean;
  lineFocus?: boolean;
  pitch?: number;
  volume?: number;
  fontSize?: number;
  lineHeight?: number;
  letterSpacing?: number;
  theme?: ReadingTheme;
  /** Chosen local voice for this language (a shipped Piper model id). */
  neuralModel?: string;
}

const DEFAULTS = {
  speed: 1,
  pitch: 1,
  volume: 1,
  fontSize: 18,
  lineHeight: 1.8,
  letterSpacing: 0,
  theme: 'default' as ReadingTheme,
};

function readPrefs(): AudioPrefs {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    return raw ? (JSON.parse(raw) as AudioPrefs) : {};
  } catch {
    return {};
  }
}

function savePrefs(prefs: AudioPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Private mode: the player still works, only the preference is not kept.
  }
}

/** True when the browser can paint an arbitrary Range without touching the DOM. */
function supportsHighlights(): boolean {
  if (typeof window === 'undefined') return false;
  const css = CSS as typeof CSS & { highlights?: Map<string, unknown> };
  const HighlightCtor = (window as unknown as { Highlight?: unknown }).Highlight;
  return Boolean(css.highlights && HighlightCtor);
}

export function formatDuration(seconds: number): string {
  const safe = Number.isFinite(seconds) ? Math.max(0, Math.round(seconds)) : 0;
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}

/**
 * Accessible, storage-free narration player (NF-AUDIO-001).
 *
 * The playback engine is shared with the vanilla authoring CMS
 * (`lib/audio/narration-core.js`): one chunk at a time, an explicit
 * `idle | playing | paused` state machine, word highlighting, click-to-read,
 * follow and line focus. This component only owns the UI and the reading
 * comfort settings, and reads the engine state through callbacks.
 *
 * The article text is read by the browser speech engine (`speechSynthesis`):
 * nothing is stored server-side, nothing goes stale, no storage cost. The player
 * renders only when the device exposes a speech engine, and never autoplays.
 */
export function BlogAudioPlayer({
  text,
  lang = 'fr',
  title,
  storageKey,
  speeds = DEFAULT_SPEEDS,
  className,
  trackSelector,
  labels,
}: BlogAudioPlayerProps) {
  const { t } = useI18n();
  const engineRef = React.useRef<NarrationEngine | null>(null);
  const langRef = React.useRef(lang);
  const storageKeyRef = React.useRef(storageKey);
  const fallbackTextRef = React.useRef(text);
  const voiceRef = React.useRef<SpeechSynthesisVoice | null>(null);
  const rateRef = React.useRef(DEFAULTS.speed);
  const pitchRef = React.useRef(DEFAULTS.pitch);
  const volumeRef = React.useRef(DEFAULTS.volume);
  const neuralVoiceRef = React.useRef<NeuralVoice | null>(null);
  const neuralSpeakerRef = React.useRef<NeuralSpeaker | null>(null);
  const engineChoiceRef = React.useRef<'system' | 'neural'>('system');
  const bookmarksRef = React.useRef<AudioBookmark[]>([]);
  const neuralModelIdRef = React.useRef<string>(neuralModel(lang).id);
  const followRef = React.useRef(true);
  const lineFocusRef = React.useRef(false);
  const sleepStopRef = React.useRef(false);
  const keyHandlerRef = React.useRef<(event: KeyboardEvent) => void>(() => {});

  const [speechSupported, setSpeechSupported] = React.useState(false);
  const [voices, setVoices] = React.useState<SpeechSynthesisVoice[]>([]);
  const [voiceName, setVoiceName] = React.useState('');
  const [mode, setMode] = React.useState<NarrationMode>('idle');
  const [speed, setSpeed] = React.useState(DEFAULTS.speed);
  const [pitch, setPitch] = React.useState(DEFAULTS.pitch);
  const [volume, setVolume] = React.useState(DEFAULTS.volume);
  const [failed, setFailed] = React.useState(false);
  // Local neural voice (NF-AUDIO-002): `unsupported` until the mount effect has
  // looked at the browser, `idle` when the offer can be shown, `ready` once the
  // model is loaded, `error` if the download failed.
  const [neuralStatus, setNeuralStatus] = React.useState<
    'unsupported' | 'idle' | 'loading' | 'ready' | 'error'
  >('unsupported');
  // Set once, at mount: whether this browser could run a local voice at all. It
  // must NOT change when the voice becomes ready, otherwise the engine would be
  // recreated on activation and the reading would restart on a second instance.
  const [neuralCapable, setNeuralCapable] = React.useState(false);
  const [neuralProgress, setNeuralProgress] = React.useState(0);
  const [neuralError, setNeuralError] = React.useState<string | null>(null);
  const [enginePreference, setEnginePreference] = React.useState<EnginePreference>('auto');
  const [bookmarks, setBookmarks] = React.useState<AudioBookmark[]>([]);
  /** Which shipped voice the reader wants; one download per model, on demand. */
  const [neuralModelId, setNeuralModelId] = React.useState<string>(() => neuralModel(lang).id);
  const [bookmarkNotice, setBookmarkNotice] = React.useState(false);
  /** How many synthesized chunks we keep on the device (NF-AUDIO-002 privacy). */
  const [cachedChunks, setCachedChunks] = React.useState(0);
  // Voices load asynchronously: `getVoices()` is empty on the first call, and
  // some browsers (Brave, LibreWolf, Mullvad) never expose any voice at all for
  // anti-fingerprinting reasons. We only warn after a grace period, so the
  // notice never flashes on browsers that do expose voices.
  const [voicesChecked, setVoicesChecked] = React.useState(false);
  const [chunkIndex, setChunkIndex] = React.useState(0);
  const [follow, setFollow] = React.useState(true);
  const [shortcuts, setShortcuts] = React.useState(true);
  const [lineFocus, setLineFocus] = React.useState(false);
  const [tracking, setTracking] = React.useState(false);
  const [canHighlight, setCanHighlight] = React.useState(false);
  const [chunkTotal, setChunkTotal] = React.useState(0);
  const [hasSavedPosition, setHasSavedPosition] = React.useState(false);
  const [sleepMinutes, setSleepMinutes] = React.useState(0);
  const [sleepRemaining, setSleepRemaining] = React.useState(0);
  const [fontSize, setFontSize] = React.useState(DEFAULTS.fontSize);
  const [lineHeight, setLineHeight] = React.useState(DEFAULTS.lineHeight);
  const [letterSpacing, setLetterSpacing] = React.useState(DEFAULTS.letterSpacing);
  const [theme, setTheme] = React.useState<ReadingTheme>(DEFAULTS.theme);
  const [hasSelection, setHasSelection] = React.useState(false);

  const playing = mode === 'playing';

  const languageVoices = React.useMemo(
    () => curateVoices(voices, lang),
    [voices, lang],
  );
  // The selectable list follows the ENGINE, and the rule lives in one tested
  // function (`voiceOptionsFor`, ported from VoxForge): browser voices are useless
  // while the local model speaks, and a menu of 13 000 espeak variants is not a
  // choice.
  const localOptions = React.useMemo(
    () => voiceOptionsFor('local', { models: neuralModels(lang).map((model) => ({ id: model.id, label: model.label })) }),
    [lang],
  );
  const systemOptions = React.useMemo(
    () => voiceOptionsFor('system', { browserVoices: voices, lang: lang === 'en' ? 'en' : 'fr' }),
    [voices, lang],
  );
  // The voice the engine will actually use. A saved name that is no longer
  // offered (curated out of the Linux espeak soup) must not leave the selector
  // on a value with no matching option, so the displayed value is derived
  // instead of stored in an effect.
  const selectedVoiceName =
    languageVoices.find((voice) => voice.name === voiceName)?.name ?? languageVoices[0]?.name ?? '';

  const L = React.useMemo(() => {
    const merged = {} as Record<keyof typeof LABEL_KEYS, string>;
    for (const key of Object.keys(LABEL_KEYS) as (keyof typeof LABEL_KEYS)[]) {
      merged[key] = labels?.[key] ?? t(`audio.${key}`);
    }
    return merged;
  }, [labels, t]);

  // Keep the engine getters fresh without recreating it.
  React.useEffect(() => {
    langRef.current = lang;
  }, [lang]);
  React.useEffect(() => {
    storageKeyRef.current = storageKey;
  }, [storageKey]);
  React.useEffect(() => {
    fallbackTextRef.current = text;
  }, [text]);
  React.useEffect(() => {
    rateRef.current = speed;
  }, [speed]);
  React.useEffect(() => {
    pitchRef.current = pitch;
  }, [pitch]);
  React.useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);
  React.useEffect(() => {
    followRef.current = follow;
  }, [follow]);

  // User scroll turns the follower OFF without stopping playback: the reader
  // takes over the page. We listen to *intent* events (wheel, touch, keys)
  // rather than `scroll`, so the engine's own smooth scrollIntoView does not
  // switch the follower off by itself.
  React.useEffect(() => {
    if (!follow) return;
    const stopFollow = (event: Event) => {
      if (event.type === 'keydown') {
        const key = (event as KeyboardEvent).key;
        if (!['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(key)) return;
      }
      setFollow(false);
    };
    window.addEventListener('wheel', stopFollow, { passive: true });
    window.addEventListener('touchmove', stopFollow, { passive: true });
    window.addEventListener('keydown', stopFollow);
    return () => {
      window.removeEventListener('wheel', stopFollow);
      window.removeEventListener('touchmove', stopFollow);
      window.removeEventListener('keydown', stopFollow);
    };
  }, [follow]);
  React.useEffect(() => {
    lineFocusRef.current = lineFocus;
  }, [lineFocus]);
  React.useEffect(() => {
    const chosen = languageVoices.find((voice) => voice.name === voiceName) ?? pickVoice(voices, lang);
    voiceRef.current = chosen ?? null;
  }, [languageVoices, voiceName, voices, lang]);

  // Detect the speech engine and load voices and preferences after mount, so the
  // server render matches the first client render (no hydration mismatch).
  React.useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    const update = () => setVoices(synth.getVoices());
    synth.addEventListener?.('voiceschanged', update);
    const timer = window.setTimeout(() => {
      setSpeechSupported(true);
      update();
      const prefs = readPrefs();
      if (typeof prefs.speed === 'number') setSpeed(prefs.speed);
      if (typeof prefs.pitch === 'number') setPitch(prefs.pitch);
      if (typeof prefs.volume === 'number') setVolume(prefs.volume);
      if (typeof prefs.voiceName === 'string') setVoiceName(prefs.voiceName);
      if (typeof prefs.follow === 'boolean') setFollow(prefs.follow);
      if (typeof prefs.shortcuts === 'boolean') setShortcuts(prefs.shortcuts);
      if (typeof prefs.lineFocus === 'boolean') setLineFocus(prefs.lineFocus);
      if (typeof prefs.fontSize === 'number') setFontSize(prefs.fontSize);
      if (typeof prefs.lineHeight === 'number') setLineHeight(prefs.lineHeight);
      if (typeof prefs.letterSpacing === 'number') setLetterSpacing(prefs.letterSpacing);
      if (prefs.theme) setTheme(prefs.theme);
    }, 0);
    const voicesTimer = window.setTimeout(() => setVoicesChecked(true), 1500);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(voicesTimer);
      synth.removeEventListener?.('voiceschanged', update);
    };
  }, [trackSelector]);

  // Click-to-read and the "click a word" hint do not depend on the browser speech
  // engine: a reader on Brave, LibreWolf or Mullvad hears the local neural voice,
  // and `speechSynthesis` is absent there. Tying this to `speechSupported` is what
  // disabled click-to-read for every neural-only reader.
  React.useEffect(() => {
    // Deferred like the speech-engine detection: the server render and the first
    // client render must agree, and a synchronous setState in an effect cascades.
    const timer = window.setTimeout(() => {
      if (trackSelector) setTracking(Boolean(document.querySelector(trackSelector)));
      setCanHighlight(supportsHighlights());
    }, 0);
    return () => window.clearTimeout(timer);
  }, [trackSelector]);

  // Local neural voice (NF-AUDIO-002). Detection does NOT depend on
  // `speechSynthesis`: on Brave, LibreWolf and Mullvad the platform exposes no
  // voice at all, and the local voice is then the only way to listen. The model is
  // never downloaded on its own; the reader has to ask for it.
  /**
   * Load the local voice and route narration through it, either because the
   * reader clicked (a download) or because the model is already on the device
   * (a reload). Playback still needs a gesture; loading does not.
   */
  const startNeuralVoice = React.useCallback((modelId?: string) => {
    const wanted = neuralModel(langRef.current, modelId ?? neuralModelIdRef.current).id;
    // Switching timbre means another model: a fresh worker, the same page cache.
    if (neuralVoiceRef.current && neuralVoiceRef.current.modelId !== wanted) {
      neuralVoiceRef.current.dispose();
      neuralVoiceRef.current = new NeuralVoice(langRef.current, { modelId: wanted });
    }
    const voice = neuralVoiceRef.current;
    if (!voice) return;
    setNeuralModelId(wanted);
    setNeuralError(null);
    setNeuralProgress(0);
    setNeuralStatus('loading');
    void voice
      .load(({ loaded, total }) => setNeuralProgress(total ? Math.min(1, loaded / total) : 0))
      .then(() => {
        const speaker = new NeuralSpeaker(voice, {
          // Never a silent degradation: a synthesis that fails mid-article used to
          // be skipped chunk after chunk, so the reader "read" the whole note with
          // no sound and no message. Now the reading stops and the interface says
          // what happened, with the retry that already exists.
          onError: (message) => {
            setNeuralError(message);
            setNeuralStatus('error');
            engineRef.current?.pause();
          },
        });
        neuralSpeakerRef.current?.dispose();
        neuralSpeakerRef.current = speaker;
        speaker.unlock();
        setNeuralStatus('ready');
        // The ref is what the engine reads on the next chunk, so it must change
        // before the restart below; the state only drives re-rendering.
        engineChoiceRef.current = 'neural';
        setEnginePreference('neural');
        const engine = engineRef.current;
        if (engine && engine.mode !== 'idle') engine.play(engine.index, engine.wordOffset);
      })
      .catch((error: unknown) => {
        // Cancelled by the reader: back to the offer, with no error message.
        if (isAbort(error)) {
          setNeuralStatus('idle');
          setNeuralError(null);
          return;
        }
        setNeuralStatus('error');
        setNeuralError(error instanceof Error ? error.message : String(error));
      });
  }, []);

  React.useEffect(() => {
    if (!neuralVoiceSupported()) return;
    const voice = new NeuralVoice(lang);
    neuralVoiceRef.current = voice;
    // The state is set from a timer, exactly like the speech-engine detection
    // above: the server render and the first client render must agree, and React
    // Compiler forbids a synchronous setState in an effect body.
    const timer = window.setTimeout(() => {
      setNeuralCapable(true);
      setNeuralStatus((current) => (current === 'ready' ? current : 'idle'));
      const prefs = readPrefs();
      const preference = prefs.engine ?? 'auto';
      if (prefs.engine) setEnginePreference(prefs.engine);
      if (prefs.neuralModel) {
        const restored = neuralModel(langRef.current, prefs.neuralModel);
        neuralModelIdRef.current = restored.id;
        setNeuralModelId(restored.id);
        if (neuralVoiceRef.current && neuralVoiceRef.current.modelId !== restored.id) {
          neuralVoiceRef.current.dispose();
          neuralVoiceRef.current = new NeuralVoice(langRef.current, { modelId: restored.id });
        }
      }
      // A voice already on the device comes back without a click. Without this,
      // the reader heard the neural voice once, restarted the browser, and got
      // the mechanical system voice again: reported as "the robotic voice is
      // back" on 2026-11-09, which is exactly what this restores.
      void voice
        .isCached()
        .then((cached) => {
          if (shouldAutoLoadNeuralVoice({ cached, preference })) startNeuralVoice();
        })
        .catch(() => undefined);
    }, 0);
    return () => {
      window.clearTimeout(timer);
      voice.dispose();
      neuralVoiceRef.current = null;
      neuralSpeakerRef.current?.dispose();
      neuralSpeakerRef.current = null;
    };
  }, [lang, startNeuralVoice]);

  // Bookmarks are per note and local only (NF-UX-013). Read after mount, from a
  // timer, so the server render and the first client render still agree.
  const applyBookmarks = React.useCallback((next: AudioBookmark[]) => {
    bookmarksRef.current = next;
    setBookmarks(next);
    const key = storageKeyRef.current ?? '';
    if (key) writeBookmarks(key, next);
  }, []);

  React.useEffect(() => {
    const key = storageKey ?? '';
    if (!key) return;
    const timer = window.setTimeout(() => {
      bookmarksRef.current = readBookmarks(key);
      setBookmarks(bookmarksRef.current);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [storageKey]);

  React.useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (neuralStatus !== 'ready') {
        setCachedChunks(0);
        return;
      }
      // A short delay: cache writes are fired without blocking playback, so an
      // immediate count would report a stale (usually zero) figure.
      void countSynthChunks().then((count) => {
        if (!cancelled) setCachedChunks(count);
      });
    }, 1200);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [neuralStatus, chunkIndex, mode]);

  const clearCachedAudio = React.useCallback(() => {
    void clearSynthCache().then(() => setCachedChunks(0));
  }, []);

  const bookmarkHere = React.useCallback(() => {
    const engine = engineRef.current;
    const key = storageKeyRef.current ?? '';
    if (!engine || !key) return;
    const chunk = engine.chunks[engine.index];
    const entry = createBookmark({
      chunk: engine.index,
      wordOffset: engine.wordOffset,
      excerpt: chunk ? chunk.text : '',
    });
    applyBookmarks(addBookmark(bookmarksRef.current, entry));
    setBookmarkNotice(true);
    window.setTimeout(() => setBookmarkNotice(false), 2200);
  }, [applyBookmarks]);

  const jumpToBookmark = React.useCallback((bookmark: AudioBookmark) => {
    engineRef.current?.play(bookmark.chunk, bookmark.wordOffset);
  }, []);

  const deleteBookmark = React.useCallback(
    (id: string) => {
      applyBookmarks(removeBookmark(bookmarksRef.current, id));
    },
    [applyBookmarks],
  );

  // Which platform voice family this device offers, so the decision below is a
  // pure function (unit tested) instead of a condition buried in JSX.
  const systemFamily = React.useMemo<SystemVoiceFamily>(
    () => (voices.length ? bestVoiceFamily(voices, lang) : 'none'),
    [voices, lang],
  );
  const neuralReady = neuralStatus === 'ready';

  // Derived, never stored: the active engine is a pure function of the platform
  // voices, the loaded local voice and the reader's preference (engine-ladder.ts).
  // The ref is what the engine reads on the next chunk; the value drives the UI.
  const engineChoice = chooseNarrationEngine({
    systemFamily,
    neuralReady,
    preference: enginePreference,
  });
  React.useEffect(() => {
    engineChoiceRef.current = engineChoice;
  }, [engineChoice]);

  React.useEffect(() => {
    neuralModelIdRef.current = neuralModelId;
  }, [neuralModelId]);

  React.useEffect(() => {
    if (speechSupported || neuralReady) {
      savePrefs({
        speed,
        voiceName,
        engine: enginePreference,
        neuralModel: neuralModelId,
        follow,
        shortcuts,
        lineFocus,
        pitch,
        volume,
        fontSize,
        lineHeight,
        letterSpacing,
        theme,
      });
    }
  }, [speed, voiceName, enginePreference, neuralModelId, follow, shortcuts, lineFocus, pitch, volume, fontSize, lineHeight, letterSpacing, theme, speechSupported, neuralReady]);

  // The shared engine owns playback, highlighting, follow and position. It is
  // recreated when the article (storage key) or the tracked root changes, which
  // stops the previous narration and restores the new article's position.
  const canNarrate = speechSupported || neuralCapable;

  React.useEffect(() => {
    if (!canNarrate) return;
    const engine = new NarrationEngine({
      getRoot: () => (trackSelector ? document.querySelector(trackSelector) : null),
      getFallbackText: () => (fallbackTextRef.current ? String(fallbackTextRef.current) : ''),
      getLang: () => langRef.current,
      getVoice: () => voiceRef.current,
      // The engine asks this getter on every chunk, so switching engine mid-read
      // needs no teardown; `null` means "use the browser speech engine".
      getSpeaker: () => (engineChoiceRef.current === 'neural' ? neuralSpeakerRef.current : null),
      getRate: () => rateRef.current,
      getPitch: () => pitchRef.current,
      getVolume: () => volumeRef.current,
      isFollow: () => followRef.current,
      isLineFocus: () => lineFocusRef.current,
      shouldStopAfterChunk: () => sleepStopRef.current,
      getPositionKey: () => storageKeyRef.current ?? '',
      onMode: (next) => setMode(next),
      onProgress: (index, total) => {
        setChunkIndex(index);
        setChunkTotal(total);
      },
    });
    engineRef.current = engine;
    engine.restore();
    setChunkIndex(engine.index);
    setHasSavedPosition(engine.index > 0 || engine.wordOffset > 0);
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [canNarrate, trackSelector, storageKey]);

  // Apply reading comfort to the article body (external DOM, not React state).
  React.useEffect(() => {
    if (!trackSelector) return;
    const root = document.querySelector<HTMLElement>(trackSelector);
    if (!root) return;
    root.style.fontSize = `${fontSize}px`;
    root.style.lineHeight = String(lineHeight);
    root.style.letterSpacing = `${letterSpacing}em`;
    root.classList.toggle('nf-read-sepia', theme === 'sepia');
    root.classList.toggle('nf-read-contrast', theme === 'contrast');
    if (lineFocus) root.setAttribute('data-audio-line-focus', '');
    else root.removeAttribute('data-audio-line-focus');
  }, [trackSelector, fontSize, lineHeight, letterSpacing, theme, lineFocus]);

  // Sleep timer: countdown only while a delay is set. The engine stops at the
  // end of the current sentence when `sleepStopRef` turns true.
  React.useEffect(() => {
    if (sleepMinutes <= 0) return;
    const end = Date.now() + sleepMinutes * 60_000;
    const timer = window.setInterval(() => {
      const left = Math.max(0, Math.round((end - Date.now()) / 1000));
      setSleepRemaining(left);
      if (left <= 0) sleepStopRef.current = true;
    }, 1000);
    return () => window.clearInterval(timer);
  }, [sleepMinutes]);

  React.useEffect(() => {
    if (mode === 'paused' && sleepStopRef.current) {
      sleepStopRef.current = false;
      setSleepMinutes(0);
      setSleepRemaining(0);
    }
  }, [mode]);

  // Track whether the reader selected text inside the article (for "read selection").
  React.useEffect(() => {
    if (!trackSelector) return;
    const onSelectionChange = () => {
      const selection = window.getSelection();
      const root = document.querySelector(trackSelector);
      const selected = selection?.toString().trim() ?? '';
      setHasSelection(Boolean(selected && selection?.anchorNode && root && root.contains(selection.anchorNode)));
    };
    document.addEventListener('selectionchange', onSelectionChange);
    return () => document.removeEventListener('selectionchange', onSelectionChange);
  }, [trackSelector]);

  const estimatedTotal = React.useMemo(
    () => splitIntoSpeechChunksWithWordIndex((text ?? '').replace(/\s+/g, ' ').trim()).length,
    [text],
  );
  const totalChunks = chunkTotal || estimatedTotal;
  const totalWords = React.useMemo(() => countSpeechWords(text ?? ''), [text]);
  const remainingSeconds = React.useMemo(() => {
    if (!totalChunks) return 0;
    const wordsLeft = Math.max(0, Math.round(totalWords * (1 - chunkIndex / totalChunks)));
    return (wordsLeft / (150 * (speed || 1))) * 60;
  }, [totalWords, totalChunks, chunkIndex, speed]);

  const toggle = React.useCallback(() => {
    setFailed(false);
    // Inside the user gesture: this is where a strict browser (iOS/macOS Safari)
    // grants the audio element the right to play later.
    neuralSpeakerRef.current?.unlock();
    engineRef.current?.toggle();
  }, []);

  const skipTo = React.useCallback((index: number) => {
    engineRef.current?.seek(index);
  }, []);

  const jumpParagraph = React.useCallback((direction: number) => {
    engineRef.current?.jumpParagraph(direction);
  }, []);

  const stepSpeed = React.useCallback(
    (direction: number) => {
      const current = speeds.indexOf(speed);
      const next = speeds[Math.min(Math.max(0, current + direction), speeds.length - 1)];
      if (next !== undefined && next !== speed) {
        rateRef.current = next;
        setSpeed(next);
        const engine = engineRef.current;
        if (engine && engine.mode !== 'idle') engine.play(engine.index, engine.wordOffset);
      }
    },
    [speeds, speed],
  );

  const restartIfActive = React.useCallback(() => {
    const engine = engineRef.current;
    if (engine && engine.mode !== 'idle') engine.play(engine.index, engine.wordOffset);
  }, []);

  /**
   * Download and switch to the local neural voice (NF-AUDIO-002). Nothing is
   * fetched before this click, and the model stays on the device.
   */
  const activateNeural = React.useCallback(() => startNeuralVoice(), [startNeuralVoice]);

  /** Stop a 63 MB download the reader no longer wants. */
  const cancelNeuralDownload = React.useCallback(() => {
    neuralVoiceRef.current?.abort();
    setNeuralProgress(0);
    setNeuralError(null);
    setNeuralStatus('idle');
  }, []);

  /** "Keep the system voice": the offer never comes back on its own. */
  const dismissNeural = React.useCallback(() => {
    setEnginePreference('system');
    setNeuralStatus(neuralStatus === 'error' ? 'error' : 'idle');
    restartIfActive();
  }, [neuralStatus, restartIfActive]);

  const chooseEngine = React.useCallback(
    (preference: EnginePreference) => {
      engineChoiceRef.current = preference === 'neural' && neuralReady ? 'neural' : 'system';
      setEnginePreference(preference);
      restartIfActive();
    },
    [neuralReady, restartIfActive],
  );

  const previewVoice = React.useCallback(() => {
    const sample = lang === 'fr' ? 'Voici la voix sélectionnée pour la lecture.' : 'This is the selected reading voice.';
    engineRef.current?.speakText(sample);
  }, [lang]);

  const readSelection = React.useCallback(() => {
    const selected = window.getSelection()?.toString().trim();
    if (selected) engineRef.current?.speakText(selected);
  }, []);

  const setSleep = React.useCallback((minutes: number) => {
    setSleepMinutes(minutes);
    sleepStopRef.current = false;
    setSleepRemaining(minutes > 0 ? minutes * 60 : 0);
  }, []);

  const resetComfort = React.useCallback(() => {
    setFontSize(DEFAULTS.fontSize);
    setLineHeight(DEFAULTS.lineHeight);
    setLetterSpacing(DEFAULTS.letterSpacing);
    setTheme(DEFAULTS.theme);
  }, []);

  // Click a word in the article to stop or continue narration from there.
  // - while playing: a click pauses (the reader can then click the target word);
  // - while paused or idle: narration resumes from the clicked word.
  // An active text selection is never hijacked, so "read selection" stays usable.
  React.useEffect(() => {
    if (!canNarrate || !trackSelector) return;
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (!target || !target.closest(trackSelector)) return;
      if (target.closest('a') || target.closest('button')) return;
      const engine = engineRef.current;
      if (!engine) return;
      // A double/triple click selects a word: do not turn selection into playback
      // or pause. An active non-collapsed selection is left untouched too, so the
      // "read selection" button keeps its passage.
      if (event.detail > 1) return;
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed && selection.toString().trim()) return;
      const word = engine.wordIndexAtPoint(event.clientX, event.clientY);
      if (word < 0) return;
      if (engine.mode === 'playing') {
        engine.toggle();
        return;
      }
      engine.playFromWord(word);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [canNarrate, trackSelector]);

  // Keyboard shortcuts. Reassigned after every render so the window listener
  // never goes stale; the listener itself is added once per enable toggle.
  React.useEffect(() => {
    keyHandlerRef.current = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      const engine = engineRef.current;
      if (!engine) return;
      switch (event.key) {
        case ' ':
          event.preventDefault();
          toggle();
          break;
        case 'ArrowLeft':
          event.preventDefault();
          engine.skip(-1);
          break;
        case 'ArrowRight':
          event.preventDefault();
          engine.skip(1);
          break;
        case 'PageUp':
          event.preventDefault();
          jumpParagraph(-1);
          break;
        case 'PageDown':
          event.preventDefault();
          jumpParagraph(1);
          break;
        case 'ArrowUp':
          event.preventDefault();
          stepSpeed(1);
          break;
        case 'ArrowDown':
          event.preventDefault();
          stepSpeed(-1);
          break;
        case 'f':
        case 'F':
          setFollow((value) => !value);
          break;
        case 'l':
        case 'L':
          setLineFocus((value) => !value);
          break;
        case 'b':
        case 'B':
          bookmarkHere();
          break;
        case 'Home':
          event.preventDefault();
          engine.restart();
          break;
        case 'Escape':
          engine.pause();
          break;
      }
    };
  });

  React.useEffect(() => {
    if (!canNarrate || !shortcuts) return;
    const onKey = (event: KeyboardEvent) => keyHandlerRef.current(event);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [canNarrate, shortcuts]);

  const hasText = Boolean(text && text.trim()) || tracking;
  if (!canNarrate || !hasText) return null;

  const iconButton =
    'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50';
  const toggleButton =
    'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40';
  const rangeClass = 'h-1.5 w-full min-w-0 cursor-pointer accent-primary';
  // A supported browser with an empty voice list is the Brave / LibreWolf /
  // Mullvad case: the Web Speech API exists but deliberately exposes no voice.
  // We only INFORM: disabling the controls would break real WebKit/Safari cases
  // where voices arrive late, and the engine already owns the failure state.
  // A loaded local voice is a real voice: the "no voices" notice must not
  // replace the progress bar once the reader has one (measured 2026-11-09 in
  // headless Chromium: the seek slider disappeared while the audio played).
  // The local neural voice is offered exactly when it can change something for
  // this reader: a mechanical or missing platform voice, a browser that can run
  // it, and no previous "keep the system voice" (see engine-ladder.ts).
  const offerNeural = shouldOfferNeuralVoice({
    systemFamily,
    neuralSupported: neuralStatus !== 'unsupported',
    neuralReady,
    preference: enginePreference,
  });
  const neuralSizeMb = Math.round(neuralDownloadBytes(lang, neuralModelId) / (1024 * 1024));

  // When the local voice can be offered, the offer IS the explanation: showing
  // "no voice is visible" next to a download button would be redundant and
  // contradictory.
  const noVoices =
    speechSupported && !neuralReady && !offerNeural && voicesChecked && voices.length === 0 && !failed;
  // Voices exist, but the best one is the mechanical espeak family. Inform
  // without blocking: the reader can still listen, and the message says how to
  // get a neural voice and why the browser must be reopened.
  const mechanicalVoice = speechSupported && voicesChecked && !noVoices && systemFamily === 'espeak';

  const fieldClass =
    'rounded-md border border-input bg-background px-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&>option]:bg-background [&>option]:text-foreground';

  return (
    <section
      aria-label={L.listen}
      data-testid="blog-audio-player"
      data-audio-tracking={tracking ? 'on' : 'off'}
      data-audio-highlight={canHighlight ? 'on' : 'off'}
      data-audio-saved={hasSavedPosition ? 'on' : 'off'}
      data-audio-engine={engineChoice}
      data-audio-neural={neuralStatus}
      className={cn('mb-6 rounded-xl border border-border bg-card p-4', className)}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            data-testid="audio-toggle"
            onClick={toggle}
            disabled={failed}
            aria-label={playing ? L.pause : L.play}
            title={playing ? L.pause : L.play}
            className={cn(iconButton, 'bg-primary text-primary-foreground hover:opacity-90')}
          >
            {playing ? <Pause aria-hidden="true" className="h-5 w-5" /> : <Play aria-hidden="true" className="h-5 w-5" />}
          </button>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => skipTo(chunkIndex - 1)}
              aria-label={L.skipBack}
              title={L.skipBackTooltip}
              disabled={failed}
              className={cn(iconButton, 'text-foreground hover:bg-muted')}
            >
              <SkipBack aria-hidden="true" className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => skipTo(chunkIndex + 1)}
              aria-label={L.skipForward}
              title={L.skipForwardTooltip}
              disabled={failed}
              className={cn(iconButton, 'text-foreground hover:bg-muted')}
            >
              <SkipForward aria-hidden="true" className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => engineRef.current?.restart()}
              aria-label={L.restart}
              title={L.restartTooltip}
              disabled={failed}
              className={cn(iconButton, 'text-foreground hover:bg-muted')}
            >
              <RotateCcw aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Headphones aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span className="truncate">{title || L.listen}</span>
            <span className="ml-auto shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
              −{formatDuration(remainingSeconds)}
            </span>
          </div>

          {neuralStatus === 'error' ? (
            <div role="alert" data-testid="audio-neural-error" className="rounded-lg border border-destructive/40 bg-destructive/5 p-2 text-xs text-destructive">
              <p>{L.neuralFailed}</p>
              {neuralError ? <p className="mt-0.5 opacity-80">{neuralError}</p> : null}
              <button
                type="button"
                onClick={() => activateNeural()}
                className="mt-1 rounded-md border border-border px-2 py-1 text-xs text-foreground hover:bg-muted"
              >
                {L.neuralDownload}
              </button>
            </div>
          ) : offerNeural ? (
            <div
              data-testid="audio-neural-offer"
              className="rounded-lg border border-primary/30 bg-primary/5 p-2 text-xs text-foreground"
            >
              <p className="font-medium">{L.neuralOffer}</p>
              <p className="mt-0.5 text-muted-foreground">
                {L.neuralOfferDetail.replace('{size}', String(neuralSizeMb))}
              </p>
              {neuralStatus === 'loading' ? (
                <div className="mt-1.5 flex flex-wrap items-center gap-2" data-testid="audio-neural-progress">
                  <progress
                    className="h-1.5 min-w-24 flex-1"
                    value={neuralProgress}
                    max={1}
                    aria-label={L.neuralDownloading}
                  />
                  <span className="font-mono tabular-nums">{Math.round(neuralProgress * 100)} %</span>
                  <button
                    type="button"
                    onClick={cancelNeuralDownload}
                    data-testid="audio-neural-cancel"
                    className="rounded-md border border-border px-2 py-1 text-xs text-muted-foreground hover:bg-muted"
                  >
                    {L.neuralCancel}
                  </button>
                </div>
              ) : (
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="audio-neural-download"
                    onClick={() => activateNeural()}
                    className="rounded-md bg-primary px-2 py-1 text-xs font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {L.neuralDownload}
                  </button>
                  <button
                    type="button"
                    onClick={dismissNeural}
                    className="rounded-md border border-border px-2 py-1 text-xs text-muted-foreground hover:bg-muted"
                  >
                    {L.neuralDismiss}
                  </button>
                </div>
              )}
              <p className="mt-1 text-[11px] text-muted-foreground">{L.neuralPrivacy}</p>
              <p className="text-[11px] text-muted-foreground">{L.neuralCredit}</p>
            </div>
          ) : mechanicalVoice ? (
            <p className="text-xs text-muted-foreground" role="alert">
              {L.mechanicalVoice}
            </p>
          ) : null}

          {failed ? (
            <p className="text-xs text-destructive" role="alert">{L.unavailable}</p>
          ) : noVoices ? (
            <p className="text-xs text-muted-foreground" role="alert">{L.noVoices}</p>
          ) : (
            <div className="flex items-center gap-3">
              <span className="w-10 shrink-0 text-right font-mono text-xs tabular-nums text-muted-foreground">
                {chunkIndex + 1}
              </span>
              <input
                type="range"
                min={0}
                max={Math.max(0, totalChunks - 1)}
                value={chunkIndex}
                onChange={(event) => skipTo(Number(event.target.value))}
                aria-label={L.seek}
                title={L.seekTooltip}
                className={rangeClass}
              />
              <span className="w-10 shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                {totalChunks}
              </span>
            </div>
          )}

          <p className="truncate text-xs text-muted-foreground" title={`${L.clickToRead} ${L.shortcutsHint}`}>
            {tracking ? `${L.clickToRead} ` : ''}
            {shortcuts ? L.shortcutsHint : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {tracking ? (
            <>
              <button
                type="button"
                onClick={() => setFollow((value) => !value)}
                aria-label={L.follow}
                aria-pressed={follow}
                title={L.followTooltip}
                className={cn(toggleButton, follow ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:bg-muted')}
              >
                <ArrowDownToLine aria-hidden="true" className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setLineFocus((value) => !value)}
                aria-label={L.lineFocus}
                aria-pressed={lineFocus}
                title={L.lineFocus}
                className={cn(toggleButton, lineFocus ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:bg-muted')}
              >
                <Type aria-hidden="true" className="h-4 w-4" />
              </button>
            </>
          ) : null}
          <button
            type="button"
            onClick={() => setShortcuts((value) => !value)}
            aria-label={L.shortcuts}
            aria-pressed={shortcuts}
            title={L.shortcuts}
            className={cn(toggleButton, shortcuts ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:bg-muted')}
          >
            <Keyboard aria-hidden="true" className="h-4 w-4" />
          </button>

          {neuralReady ? (
            <select
              value={enginePreference === 'system' ? 'system' : 'neural'}
              onChange={(event) => chooseEngine(event.target.value as EnginePreference)}
              aria-label={L.engine}
              title={L.engine}
              data-testid="audio-engine"
              className={cn(fieldClass, 'h-9 max-w-44')}
            >
              <option value="neural">{L.engineNeural}</option>
              <option value="system">{L.engineSystem}</option>
            </select>
          ) : null}

          {voiceSelectorFor(engineChoice) === 'neural-model' ? (
            // The list follows the engine: system voices are useless here. With
            // one model per language this is a read-only label; with two timbres
            // it becomes the choice, and picking another one downloads it.
            neuralModels(lang).length > 1 ? (
              <select
                value={neuralModelId}
                onChange={(event) => {
                  setNeuralModelId(event.target.value);
                  setEnginePreference('neural');
                  startNeuralVoice(event.target.value);
                }}
                aria-label={L.engineNeural}
                title={neuralModel(lang, neuralModelId).credit}
                data-testid="audio-neural-voice"
                className={cn(fieldClass, 'h-9 max-w-44')}
              >
                {localOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : (
              <span
                data-testid="audio-neural-voice"
                title={neuralModel(lang, neuralModelId).credit}
                className="max-w-44 truncate rounded-md border border-input bg-background px-2 py-1 text-xs text-muted-foreground"
              >
                {neuralModel(lang, neuralModelId).label}
              </span>
            )
          ) : null}

          {voiceSelectorFor(engineChoice) === 'system-voices' && languageVoices.length > 0 ? (
            <select
              value={selectedVoiceName}
              onChange={(event) => {
                setVoiceName(event.target.value);
                restartIfActive();
              }}
              aria-label={L.voice}
              className={cn(fieldClass, 'h-9 max-w-36')}
            >
              {systemOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          ) : null}

          <select
            value={speed}
            onChange={(event) => {
              const value = Number(event.target.value);
              rateRef.current = value;
              setSpeed(value);
              restartIfActive();
            }}
            aria-label={L.speed}
            title={L.speed}
            className={cn(fieldClass, 'h-9')}
          >
            {speeds.map((rate) => (
              <option key={rate} value={rate}>
                {rate === 1 ? '1\u00d7' : `${rate}\u00d7`}
              </option>
            ))}
          </select>
        </div>
      </div>

      <details className="group mt-3 border-t border-border pt-3">
        <summary className="flex cursor-pointer list-none items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground">
          <ChevronDown aria-hidden="true" className="h-3.5 w-3.5 group-open:hidden" />
          <ChevronUp aria-hidden="true" className="hidden h-3.5 w-3.5 group-open:block" />
          {L.options}
        </summary>

        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex flex-col gap-2">
            <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
              {L.preview}
            </span>
            <button type="button" onClick={previewVoice} title={L.previewTooltip} className={cn(fieldClass, 'h-8 hover:bg-muted')}>
              {L.preview}
            </button>
            <button
              type="button"
              onClick={readSelection}
              title={L.readSelectionTooltip}
              disabled={!hasSelection}
              className={cn(fieldClass, 'h-8 hover:bg-muted disabled:opacity-40')}
            >
              {L.readSelection}
            </button>
          </div>

          <div className="flex flex-col gap-1">
            <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Moon aria-hidden="true" className="h-3.5 w-3.5" />
              {L.sleep}
              {sleepMinutes > 0 ? ` · ${formatDuration(sleepRemaining)}` : ''}
            </span>
            <select
              value={sleepMinutes}
              onChange={(event) => setSleep(Number(event.target.value))}
              aria-label={L.sleep}
              className={cn(fieldClass, 'h-8')}
            >
              {SLEEP_CHOICES.map((minutes) => (
                <option key={minutes} value={minutes}>
                  {minutes === 0 ? L.sleepOff : `${minutes} min`}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => jumpParagraph(-1)}
                aria-label={L.paragraphBack}
                title={L.paragraphBack}
                className={cn(toggleButton, 'text-muted-foreground hover:bg-muted')}
              >
                <ChevronUp aria-hidden="true" className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => jumpParagraph(1)}
                aria-label={L.paragraphForward}
                title={L.paragraphForward}
                className={cn(toggleButton, 'text-muted-foreground hover:bg-muted')}
              >
                <ChevronDown aria-hidden="true" className="h-4 w-4" />
              </button>
              <span className="text-xs text-muted-foreground">{L.paragraphForward}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Volume2 aria-hidden="true" className="h-3.5 w-3.5" />
              {L.volume}
            </span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(event) => setVolume(Number(event.target.value))}
              aria-label={L.volume}
              title={L.volumeTooltip}
              className={rangeClass}
            />
            {/* Piper has no pitch control: showing a dead slider would be a lie,
                so the row says why instead (no dead controls). */}
            {engineChoice === 'system' ? (
              <>
                <span className="text-xs font-medium text-muted-foreground">{L.pitch}</span>
                <input
                  type="range"
                  min={0.5}
                  max={1.5}
                  step={0.05}
                  value={pitch}
                  onChange={(event) => setPitch(Number(event.target.value))}
                  aria-label={L.pitch}
                  title={L.pitchTooltip}
                  className={rangeClass}
                />
              </>
            ) : (
              <p className="text-xs text-muted-foreground">{L.neuralNoPitch}</p>
            )}
          </div>

          <div className="flex flex-col gap-2 sm:col-span-2 lg:col-span-4">
            <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Type aria-hidden="true" className="h-3.5 w-3.5" />
              {L.readingComfort}
            </span>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="flex flex-col gap-1 text-xs text-muted-foreground">
                {L.fontSize}
                <input
                  type="range"
                  min={14}
                  max={26}
                  step={1}
                  value={fontSize}
                  onChange={(event) => setFontSize(Number(event.target.value))}
                  title={L.fontSizeTooltip}
                  className={rangeClass}
                />
              </label>
              <label className="flex flex-col gap-1 text-xs text-muted-foreground">
                {L.lineHeight}
                <input
                  type="range"
                  min={1.3}
                  max={2.4}
                  step={0.1}
                  value={lineHeight}
                  onChange={(event) => setLineHeight(Number(event.target.value))}
                  title={L.lineHeightTooltip}
                  className={rangeClass}
                />
              </label>
              <label className="flex flex-col gap-1 text-xs text-muted-foreground">
                {L.letterSpacing}
                <input
                  type="range"
                  min={0}
                  max={0.15}
                  step={0.01}
                  value={letterSpacing}
                  onChange={(event) => setLetterSpacing(Number(event.target.value))}
                  title={L.letterSpacingTooltip}
                  className={rangeClass}
                />
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={theme}
                onChange={(event) => setTheme(event.target.value as ReadingTheme)}
                aria-label={L.theme}
                title={L.themeTooltip}
                className={cn(fieldClass, 'h-8')}
              >
                <option value="default">{L.themeDefault}</option>
                <option value="sepia">{L.themeSepia}</option>
                <option value="contrast">{L.themeContrast}</option>
              </select>
              <button type="button" onClick={resetComfort} title={L.resetComfortTooltip} className={cn(fieldClass, 'h-8 hover:bg-muted')}>
                {L.reset}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:col-span-2 lg:col-span-4">
            <span className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Bookmark aria-hidden="true" className="h-3.5 w-3.5" />
              {L.bookmarks}
              {bookmarks.length > 0 ? ` (${bookmarks.length})` : ''}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="audio-bookmark-add"
                onClick={bookmarkHere}
                title={L.bookmarkTooltip}
                className={cn(fieldClass, 'inline-flex h-8 items-center gap-1.5 hover:bg-muted')}
              >
                <BookmarkPlus aria-hidden="true" className="h-3.5 w-3.5" />
                {L.addBookmark}
              </button>
              {bookmarkNotice ? (
                <span role="status" className="text-xs text-primary">
                  {L.bookmarkAdded}
                </span>
              ) : null}
            </div>
            {neuralReady ? (
              <p
                data-testid="audio-cache"
                className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
              >
                <span>
                  {L.audioCache}: {cachedChunks}
                </span>
                <button
                  type="button"
                  onClick={clearCachedAudio}
                  title={L.audioCacheTooltip}
                  className="rounded px-1 underline decoration-dotted hover:text-foreground"
                >
                  {L.audioCacheClear}
                </button>
              </p>
            ) : null}
            {bookmarks.length > 0 ? (
              <ul data-testid="audio-bookmarks" className="flex flex-col gap-1">
                {bookmarks.map((bookmark) => (
                  <li key={bookmark.id} className="flex min-w-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => jumpToBookmark(bookmark)}
                      title={L.bookmarkJump}
                      className="min-w-0 flex-1 truncate rounded px-1 py-0.5 text-left text-xs text-foreground hover:bg-muted hover:text-primary"
                    >
                      <span className="font-mono tabular-nums text-muted-foreground">{bookmark.chunk + 1}</span>{' '}
                      {bookmark.excerpt}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteBookmark(bookmark.id)}
                      aria-label={L.removeBookmark}
                      title={L.removeBookmark}
                      className="shrink-0 rounded p-1 text-muted-foreground hover:bg-muted hover:text-destructive"
                    >
                      <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground">{L.noBookmarks}</p>
            )}
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <p className="text-xs font-medium text-muted-foreground">{L.shortcutsTitle}</p>
            <p className="mt-1 text-xs text-muted-foreground">{L.shortcutsHint}</p>
          </div>
        </div>
      </details>
    </section>
  );
}

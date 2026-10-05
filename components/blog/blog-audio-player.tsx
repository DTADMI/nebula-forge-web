'use client';

import * as React from 'react';
import {
  ArrowDownToLine,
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
  Type,
  Volume2,
} from 'lucide-react';

import { useI18n } from '@/lib/i18n/provider';
import {
  countSpeechWords,
  splitIntoSpeechChunksWithWordIndex,
  type SpeechChunk,
} from '@/lib/audio/plain-text';
import {
  collectAudioWords,
  sliceFromWord,
  wordIndexAtPoint,
  type AudioWord,
} from '@/lib/audio/word-tracking';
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
} as const;

type PlayMode = 'idle' | 'playing' | 'paused';
type ReadingTheme = 'default' | 'sepia' | 'contrast';

const DEFAULT_SPEEDS = [0.75, 1, 1.25, 1.5, 2];
const SLEEP_CHOICES = [0, 5, 15, 30, 60];
const PREFS_KEY = 'nf-article-audio-prefs';
const POSITIONS_KEY = 'nf-article-audio-positions';
const HIGHLIGHT_NAME = 'nf-audio-word';

interface AudioPrefs {
  speed?: number;
  voiceName?: string;
  follow?: boolean;
  shortcuts?: boolean;
  lineFocus?: boolean;
  pitch?: number;
  volume?: number;
  fontSize?: number;
  lineHeight?: number;
  letterSpacing?: number;
  theme?: ReadingTheme;
}

interface SavedPosition {
  chunk: number;
  word: number;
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

function pickVoice(voices: SpeechSynthesisVoice[], lang: 'fr' | 'en'): SpeechSynthesisVoice | null {
  const prefix = lang === 'fr' ? 'fr' : 'en';
  const candidates = voices.filter((voice) => voice.lang?.toLowerCase().startsWith(prefix));
  const regions = lang === 'fr' ? ['fr-ca', 'fr-fr'] : ['en-ca', 'en-us', 'en-gb'];
  for (const region of regions) {
    const exact = candidates.filter((voice) => voice.lang.toLowerCase() === region);
    const local = exact.find((voice) => voice.localService);
    if (local) return local;
    if (exact[0]) return exact[0];
  }
  return candidates.find((voice) => voice.localService) ?? candidates[0] ?? null;
}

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

function readPosition(key: string): SavedPosition | null {
  if (typeof window === 'undefined' || !key) return null;
  try {
    const raw = window.localStorage.getItem(POSITIONS_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, SavedPosition>) : {};
    return map[key] ?? null;
  } catch {
    return null;
  }
}

function savePosition(key: string, position: SavedPosition): void {
  if (typeof window === 'undefined' || !key) return;
  try {
    const raw = window.localStorage.getItem(POSITIONS_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, SavedPosition>) : {};
    map[key] = position;
    window.localStorage.setItem(POSITIONS_KEY, JSON.stringify(map));
  } catch {
    // Private mode: position is simply not remembered.
  }
}

/** True when the browser can paint an arbitrary Range without touching the DOM. */
function supportsHighlights(): boolean {
  if (typeof window === 'undefined') return false;
  const css = CSS as typeof CSS & { highlights?: Map<string, unknown> };
  const HighlightCtor = (window as unknown as { Highlight?: unknown }).Highlight;
  return Boolean(css.highlights && HighlightCtor);
}

function paintHighlight(range: Range | null): void {
  const css = CSS as typeof CSS & { highlights?: Map<string, unknown> };
  const HighlightCtor = (window as unknown as { Highlight?: new (...ranges: Range[]) => unknown }).Highlight;
  if (!css.highlights || !HighlightCtor) return;
  if (!range) {
    css.highlights.delete(HIGHLIGHT_NAME);
    return;
  }
  css.highlights.set(HIGHLIGHT_NAME, new HighlightCtor(range));
}

export function formatDuration(seconds: number): string {
  const safe = Number.isFinite(seconds) ? Math.max(0, Math.round(seconds)) : 0;
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}

const BLOCK_SELECTOR = 'p, li, blockquote, h1, h2, h3, h4, td, figcaption';

/**
 * Accessible, storage-free narration player (NF-AUDIO-001). Copy of the canonical ascent-legacy player; keep the two in sync.
 *
 * The article text is read by the browser speech engine (`speechSynthesis`):
 * nothing is stored server-side, nothing goes stale, and there is no storage
 * cost. The player renders only when the device exposes a speech engine, so it
 * adapts to the material conditions of the environment. No autoplay, no
 * tracking.
 *
 * Playback speaks ONE chunk at a time and chains the next from `onend`. State is
 * owned here (`idle | playing | paused`) because `speechSynthesis.speaking` and
 * `paused` do not reliably clear after `pause()`/`cancel()` in Chromium.
 *
 * With a `trackSelector`, the spoken word is highlighted (CSS Custom Highlight
 * API, no DOM mutation), the viewport can follow, and clicking a word resumes
 * from it. Reading comfort (font size, line height, spacing, theme), line focus,
 * speed, voice, pitch, volume, sleep timer, follow and shortcuts are all
 * remembered locally. The reading position is remembered per article.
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
  const rateRef = React.useRef(DEFAULTS.speed);
  const pitchRef = React.useRef(DEFAULTS.pitch);
  const volumeRef = React.useRef(DEFAULTS.volume);
  const indexRef = React.useRef(0);
  const wordOffsetRef = React.useRef(0);
  const chunksRef = React.useRef<SpeechChunk[]>([]);
  const wordsRef = React.useRef<AudioWord[]>([]);
  const paragraphStartsRef = React.useRef<number[]>([]);
  const currentBlockRef = React.useRef<HTMLElement | null>(null);
  const followRef = React.useRef(true);
  const lineFocusRef = React.useRef(false);
  const modeRef = React.useRef<PlayMode>('idle');
  const finishedRef = React.useRef(false);
  const sleepStopRef = React.useRef(false);
  const sleepEndRef = React.useRef(0);
  const keyHandlerRef = React.useRef<(event: KeyboardEvent) => void>(() => {});
  const speakChunkRef = React.useRef<(index: number, skipWords: number, restart: boolean) => void>(() => {});

  const [speechSupported, setSpeechSupported] = React.useState(false);
  const [voices, setVoices] = React.useState<SpeechSynthesisVoice[]>([]);
  const [voiceName, setVoiceName] = React.useState('');
  const [mode, setMode] = React.useState<PlayMode>('idle');
  const [speed, setSpeed] = React.useState(DEFAULTS.speed);
  const [pitch, setPitch] = React.useState(DEFAULTS.pitch);
  const [volume, setVolume] = React.useState(DEFAULTS.volume);
  const [failed, setFailed] = React.useState(false);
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
    () => voices.filter((voice) => voice.lang?.toLowerCase().startsWith(lang === 'fr' ? 'fr' : 'en')),
    [voices, lang],
  );

  const L = React.useMemo(() => {
    const merged = {} as Record<keyof typeof LABEL_KEYS, string>;
    for (const key of Object.keys(LABEL_KEYS) as (keyof typeof LABEL_KEYS)[]) {
      merged[key] = labels?.[key] ?? t(`audio.${key}`);
    }
    return merged;
  }, [labels, t]);

  // Detect the speech engine and load voices, preferences and the saved position
  // after mount, so the server render matches the first client render.
  React.useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    const update = () => setVoices(synth.getVoices());
    synth.addEventListener?.('voiceschanged', update);
    const timer = window.setTimeout(() => {
      setSpeechSupported(true);
      update();
      const prefs = readPrefs();
      if (typeof prefs.speed === 'number') {
        setSpeed(prefs.speed);
        rateRef.current = prefs.speed;
      }
      if (typeof prefs.pitch === 'number') {
        setPitch(prefs.pitch);
        pitchRef.current = prefs.pitch;
      }
      if (typeof prefs.volume === 'number') {
        setVolume(prefs.volume);
        volumeRef.current = prefs.volume;
      }
      if (typeof prefs.voiceName === 'string') setVoiceName(prefs.voiceName);
      if (typeof prefs.follow === 'boolean') {
        setFollow(prefs.follow);
        followRef.current = prefs.follow;
      }
      if (typeof prefs.shortcuts === 'boolean') setShortcuts(prefs.shortcuts);
      if (typeof prefs.lineFocus === 'boolean') {
        setLineFocus(prefs.lineFocus);
        lineFocusRef.current = prefs.lineFocus;
      }
      if (typeof prefs.fontSize === 'number') setFontSize(prefs.fontSize);
      if (typeof prefs.lineHeight === 'number') setLineHeight(prefs.lineHeight);
      if (typeof prefs.letterSpacing === 'number') setLetterSpacing(prefs.letterSpacing);
      if (prefs.theme) setTheme(prefs.theme);
      if (trackSelector) setTracking(Boolean(document.querySelector(trackSelector)));
      setCanHighlight(supportsHighlights());
      if (storageKey) {
        const saved = readPosition(storageKey);
        if (saved && Number.isFinite(saved.chunk)) {
          indexRef.current = Math.max(0, saved.chunk);
          wordOffsetRef.current = Math.max(0, saved.word ?? 0);
          setChunkIndex(indexRef.current);
          setHasSavedPosition(true);
        }
      }
    }, 0);
    return () => {
      window.clearTimeout(timer);
      synth.removeEventListener?.('voiceschanged', update);
    };
  }, [trackSelector, storageKey]);

  React.useEffect(() => {
    rateRef.current = speed;
    followRef.current = follow;
    lineFocusRef.current = lineFocus;
    if (speechSupported) {
      savePrefs({
        speed,
        voiceName,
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
  }, [
    speed,
    voiceName,
    follow,
    shortcuts,
    lineFocus,
    pitch,
    volume,
    fontSize,
    lineHeight,
    letterSpacing,
    theme,
    speechSupported,
  ]);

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

  React.useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      paintHighlight(null);
      if (storageKey) savePosition(storageKey, { chunk: indexRef.current, word: wordOffsetRef.current });
    };
  }, [storageKey]);

  // Sleep timer: countdown only while a delay is set. Stops at the end of the
  // current sentence (checked in `onend`), never mid-sentence.
  React.useEffect(() => {
    if (sleepMinutes <= 0) return;
    sleepEndRef.current = Date.now() + sleepMinutes * 60_000;
    const timer = window.setInterval(() => {
      const left = Math.max(0, Math.round((sleepEndRef.current - Date.now()) / 1000));
      setSleepRemaining(left);
      if (left <= 0) sleepStopRef.current = true;
    }, 1000);
    return () => window.clearInterval(timer);
  }, [sleepMinutes]);

  // Track whether the reader selected text inside the article (for "read selection").
  React.useEffect(() => {
    if (!trackSelector) return;
    const onSelectionChange = () => {
      const selection = window.getSelection();
      const root = document.querySelector(trackSelector);
      const text = selection?.toString().trim() ?? '';
      setHasSelection(
        Boolean(text && selection?.anchorNode && root && root.contains(selection.anchorNode)),
      );
    };
    document.addEventListener('selectionchange', onSelectionChange);
    return () => document.removeEventListener('selectionchange', onSelectionChange);
  }, [trackSelector]);

  /** Build the chunk list (word map + paragraph starts when tracking). */
  const buildChunks = React.useCallback((): SpeechChunk[] => {
    if (trackSelector) {
      const root = document.querySelector(trackSelector);
      if (root) {
        const map = collectAudioWords(root);
        wordsRef.current = map.words;
        const domChunks = splitIntoSpeechChunksWithWordIndex(map.text);
        if (domChunks.length) {
          const starts: number[] = [];
          let previous: Element | null = null;
          for (let i = 0; i < domChunks.length; i += 1) {
            const word = map.words[domChunks[i].firstWordIndex];
            const block = word?.range.startContainer.parentElement?.closest(BLOCK_SELECTOR) ?? null;
            if (block && block !== previous) {
              starts.push(i);
              previous = block;
            }
          }
          paragraphStartsRef.current = starts.length ? starts : domChunks.map((_, i) => i);
          return domChunks;
        }
      }
    }
    wordsRef.current = [];
    paragraphStartsRef.current = [];
    const source = (text ?? '').replace(/\s+/g, ' ').trim();
    return source ? splitIntoSpeechChunksWithWordIndex(source) : [];
  }, [text, trackSelector]);

  const estimatedTotal = React.useMemo(
    () => splitIntoSpeechChunksWithWordIndex((text ?? '').replace(/\s+/g, ' ').trim()).length,
    [text],
  );
  const totalChunks = chunkTotal || estimatedTotal;

  const totalWords = React.useMemo(() => countSpeechWords(text ?? ''), [text]);

  // Rough time estimate: remaining words / (spoken words per minute x rate).
  const remainingSeconds = React.useMemo(() => {
    if (!totalChunks) return 0;
    const wordsLeft = Math.max(0, Math.round(totalWords * (1 - chunkIndex / totalChunks)));
    const wordsPerMinute = 150 * (speed || 1);
    return (wordsLeft / wordsPerMinute) * 60;
  }, [totalWords, totalChunks, chunkIndex, speed]);

  /** Paint a word range (or the whole chunk when boundary events never fire). */
  const paint = React.useCallback((fromWord: number, toWord: number) => {
    const words = wordsRef.current;
    if (!words.length || fromWord < 0 || fromWord >= words.length) {
      paintHighlight(null);
      return;
    }
    const last = Math.min(Math.max(toWord, fromWord), words.length - 1);
    const range = document.createRange();
    range.setStart(words[fromWord].range.startContainer, words[fromWord].range.startOffset);
    range.setEnd(words[last].range.endContainer, words[last].range.endOffset);
    paintHighlight(range);
    if (lineFocusRef.current) {
      const block = words[fromWord].range.startContainer.parentElement?.closest(BLOCK_SELECTOR) as HTMLElement | null;
      if (block !== currentBlockRef.current) {
        currentBlockRef.current?.classList.remove('nf-audio-current');
        block?.classList.add('nf-audio-current');
        currentBlockRef.current = block;
      }
    }
    if (!followRef.current) return;
    const rect = range.getBoundingClientRect();
    const margin = window.innerHeight * 0.25;
    if (rect.top < margin || rect.bottom > window.innerHeight - margin) {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      words[fromWord].range.startContainer.parentElement?.scrollIntoView({
        block: 'center',
        behavior: reduced ? 'auto' : 'smooth',
      });
    }
  }, []);

  const persistPosition = React.useCallback(() => {
    if (storageKey) savePosition(storageKey, { chunk: indexRef.current, word: wordOffsetRef.current });
  }, [storageKey]);

  /** Speak a single chunk, chaining the next one from `onend`. */
  const speakChunk = React.useCallback(
    (index: number, skipWords: number, restart: boolean) => {
      const synth = window.speechSynthesis;
      const chunks = chunksRef.current;
      if (index >= chunks.length) {
        finishedRef.current = true;
        modeRef.current = 'idle';
        setMode('idle');
        paintHighlight(null);
        persistPosition();
        return;
      }
      const spoken = sliceFromWord(chunks[index].text, skipWords);
      const baseWord = chunks[index].firstWordIndex + skipWords;
      const chosen = languageVoices.find((voice) => voice.name === voiceName) ?? pickVoice(voices, lang);
      const utterance = new SpeechSynthesisUtterance(spoken);
      utterance.lang = lang === 'fr' ? 'fr-CA' : 'en-CA';
      utterance.rate = rateRef.current;
      utterance.pitch = pitchRef.current;
      utterance.volume = volumeRef.current;
      if (chosen) {
        utterance.voice = chosen;
        utterance.lang = chosen.lang;
      }
      utterance.onstart = () => {
        indexRef.current = index;
        wordOffsetRef.current = skipWords;
        setChunkIndex(index);
        const next = chunks[index + 1]?.firstWordIndex;
        paint(baseWord, (next ?? wordsRef.current.length) - 1);
      };
      utterance.onboundary = (event) => {
        if (event.name && event.name !== 'word') return;
        const local = countSpeechWords(spoken.slice(0, event.charIndex));
        wordOffsetRef.current = skipWords + local;
        paint(baseWord + local, baseWord + local);
      };
      utterance.onend = () => {
        if (sleepStopRef.current) {
          sleepStopRef.current = false;
          setSleepMinutes(0);
          setSleepRemaining(0);
          if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
          modeRef.current = 'paused';
          setMode('paused');
          setHasSavedPosition(true);
          persistPosition();
          return;
        }
        if (modeRef.current === 'playing') {
          speakChunkRef.current(index + 1, 0, false);
        } else {
          persistPosition();
        }
      };
      utterance.onerror = (event) => {
        if (event.error === 'interrupted' || event.error === 'canceled') return;
        setFailed(true);
        modeRef.current = 'idle';
        setMode('idle');
      };
      if (restart) {
        // Chromium quirk: `cancel()` does not always clear a paused engine, and
        // an immediate `speak()` after `cancel()` can be dropped. Resume on the
        // next macrotask, then speak, so a restart always produces sound.
        synth.cancel();
        window.setTimeout(() => {
          if (modeRef.current !== 'playing') return;
          synth.resume();
          synth.speak(utterance);
        }, 0);
      } else {
        synth.speak(utterance);
      }
    },
    [paint, languageVoices, voiceName, voices, lang, persistPosition],
  );

  React.useEffect(() => {
    speakChunkRef.current = speakChunk;
  });

  const speakFrom = React.useCallback(
    (startChunk: number, skipWords = 0) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const chunks = buildChunks();
      chunksRef.current = chunks;
      setChunkTotal(chunks.length);
      if (!chunks.length) return;
      modeRef.current = 'playing';
      finishedRef.current = false;
      setMode('playing');
      paintHighlight(null);
      speakChunk(Math.max(0, Math.min(startChunk, chunks.length - 1)), Math.max(0, skipWords), true);
    },
    [buildChunks, speakChunk],
  );

  const saveAndPause = React.useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    modeRef.current = 'paused';
    setMode('paused');
    setHasSavedPosition(true);
    persistPosition();
  }, [persistPosition]);

  const toggle = React.useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (modeRef.current === 'playing') {
      saveAndPause();
      return;
    }
    if (modeRef.current === 'paused') {
      speakFrom(indexRef.current, wordOffsetRef.current);
      return;
    }
    speakFrom(finishedRef.current ? 0 : indexRef.current, finishedRef.current ? 0 : wordOffsetRef.current);
  }, [saveAndPause, speakFrom]);

  const skipTo = React.useCallback(
    (index: number) => {
      const total = chunksRef.current.length || buildChunks().length;
      const target = Math.max(0, Math.min(index, Math.max(0, total - 1)));
      if (modeRef.current === 'idle') {
        chunksRef.current = chunksRef.current.length ? chunksRef.current : buildChunks();
        setChunkTotal(chunksRef.current.length);
        indexRef.current = target;
        wordOffsetRef.current = 0;
        setChunkIndex(target);
        paint(chunksRef.current[target]?.firstWordIndex ?? -1, chunksRef.current[target]?.firstWordIndex ?? -1);
        return;
      }
      speakFrom(target, 0);
    },
    [buildChunks, speakFrom, paint],
  );

  const jumpParagraph = React.useCallback(
    (direction: number) => {
      const starts = paragraphStartsRef.current.length
        ? paragraphStartsRef.current
        : (chunksRef.current.length ? chunksRef.current : buildChunks()).map((_, i) => i);
      const current = indexRef.current;
      if (direction < 0) {
        const previous = [...starts].reverse().find((start) => start < current);
        skipTo(previous ?? 0);
      } else {
        const next = starts.find((start) => start > current);
        if (next !== undefined) skipTo(next);
      }
    },
    [buildChunks, skipTo],
  );

  const restartIfActive = React.useCallback(() => {
    if (modeRef.current !== 'idle') speakFrom(indexRef.current, wordOffsetRef.current);
  }, [speakFrom]);

  const stepSpeed = React.useCallback(
    (direction: number) => {
      const current = speeds.indexOf(speed);
      const next = speeds[Math.min(Math.max(0, current + direction), speeds.length - 1)];
      if (next !== undefined && next !== speed) {
        rateRef.current = next;
        setSpeed(next);
        restartIfActive();
      }
    },
    [speeds, speed, restartIfActive],
  );

  const previewVoice = React.useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    paintHighlight(null);
    modeRef.current = 'idle';
    setMode('idle');
    const chosen = languageVoices.find((voice) => voice.name === voiceName) ?? pickVoice(voices, lang);
    const sample = lang === 'fr' ? 'Voici la voix sélectionnée pour la lecture.' : 'This is the selected reading voice.';
    const utterance = new SpeechSynthesisUtterance(sample);
    utterance.lang = chosen?.lang ?? (lang === 'fr' ? 'fr-CA' : 'en-CA');
    utterance.rate = rateRef.current;
    utterance.pitch = pitchRef.current;
    utterance.volume = volumeRef.current;
    if (chosen) utterance.voice = chosen;
    synth.resume();
    synth.speak(utterance);
  }, [languageVoices, voiceName, voices, lang]);

  const readSelection = React.useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const selected = window.getSelection()?.toString().trim();
    if (!selected) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    paintHighlight(null);
    modeRef.current = 'idle';
    setMode('idle');
    const chosen = languageVoices.find((voice) => voice.name === voiceName) ?? pickVoice(voices, lang);
    const utterance = new SpeechSynthesisUtterance(selected);
    utterance.lang = chosen?.lang ?? (lang === 'fr' ? 'fr-CA' : 'en-CA');
    utterance.rate = rateRef.current;
    utterance.pitch = pitchRef.current;
    utterance.volume = volumeRef.current;
    if (chosen) utterance.voice = chosen;
    synth.resume();
    synth.speak(utterance);
  }, [languageVoices, voiceName, voices, lang]);

  const setSleep = React.useCallback((minutes: number) => {
    setSleepMinutes(minutes);
    if (minutes > 0) {
      sleepEndRef.current = Date.now() + minutes * 60_000;
      setSleepRemaining(minutes * 60);
    } else {
      setSleepRemaining(0);
      sleepStopRef.current = false;
    }
  }, []);

  const resetComfort = React.useCallback(() => {
    setFontSize(DEFAULTS.fontSize);
    setLineHeight(DEFAULTS.lineHeight);
    setLetterSpacing(DEFAULTS.letterSpacing);
    setTheme(DEFAULTS.theme);
  }, []);

  // Click a word in the article to resume from it.
  React.useEffect(() => {
    if (!speechSupported || !trackSelector) return;
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (!target || !target.closest(trackSelector)) return;
      if (target.closest('a') || target.closest('button')) return;
      if (!wordsRef.current.length) chunksRef.current = buildChunks();
      if (!wordsRef.current.length) return;
      const word = wordIndexAtPoint(wordsRef.current, event.clientX, event.clientY);
      if (word < 0) return;
      const chunks = chunksRef.current;
      let chunk = 0;
      for (let i = 0; i < chunks.length; i += 1) {
        if (chunks[i].firstWordIndex <= word) chunk = i;
        else break;
      }
      speakFrom(chunk, Math.max(0, word - chunks[chunk].firstWordIndex));
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [speechSupported, trackSelector, buildChunks, speakFrom]);

  // Keyboard shortcuts. Reassigned after every render so the window listener
  // never goes stale; the listener itself is added once per enable toggle.
  React.useEffect(() => {
    keyHandlerRef.current = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      switch (event.key) {
        case ' ':
          event.preventDefault();
          toggle();
          break;
        case 'ArrowLeft':
          event.preventDefault();
          skipTo(indexRef.current - 1);
          break;
        case 'ArrowRight':
          event.preventDefault();
          skipTo(indexRef.current + 1);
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
        case 'Home':
          event.preventDefault();
          speakFrom(0, 0);
          break;
        case 'Escape':
          saveAndPause();
          break;
      }
    };
  });

  React.useEffect(() => {
    if (!speechSupported || !shortcuts) return;
    const onKey = (event: KeyboardEvent) => keyHandlerRef.current(event);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [speechSupported, shortcuts]);

  const hasText = Boolean(text && text.trim()) || tracking;
  if (!speechSupported || !hasText) return null;

  const iconButton =
    'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50';
  const toggleButton =
    'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40';
  const rangeClass = 'h-1.5 w-full min-w-0 cursor-pointer accent-primary';
  const fieldClass =
    'rounded-md border border-input bg-transparent px-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

  return (
    <section
      aria-label={L.listen}
      data-testid="blog-audio-player"
      data-audio-tracking={tracking ? 'on' : 'off'}
      data-audio-highlight={canHighlight ? 'on' : 'off'}
      data-audio-saved={hasSavedPosition ? 'on' : 'off'}
      className={cn('mb-6 rounded-xl border border-border bg-card p-4', className)}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggle}
            disabled={failed}
            aria-label={playing ? L.pause : L.play}
            className={cn(iconButton, 'bg-primary text-primary-foreground hover:opacity-90')}
          >
            {playing ? <Pause aria-hidden="true" className="h-5 w-5" /> : <Play aria-hidden="true" className="h-5 w-5" />}
          </button>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => skipTo(indexRef.current - 1)}
              aria-label={L.skipBack}
              disabled={failed}
              className={cn(iconButton, 'text-foreground hover:bg-muted')}
            >
              <SkipBack aria-hidden="true" className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => skipTo(indexRef.current + 1)}
              aria-label={L.skipForward}
              disabled={failed}
              className={cn(iconButton, 'text-foreground hover:bg-muted')}
            >
              <SkipForward aria-hidden="true" className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => speakFrom(0, 0)}
              aria-label={L.restart}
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

          {failed ? (
            <p className="text-xs text-destructive" role="alert">{L.unavailable}</p>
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
                title={L.follow}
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
                className={cn(
                  toggleButton,
                  lineFocus ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:bg-muted',
                )}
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

          {languageVoices.length > 0 ? (
            <select
              value={voiceName}
              onChange={(event) => setVoiceName(event.target.value)}
              aria-label={L.voice}
              className={cn(fieldClass, 'h-9 max-w-36')}
            >
              {languageVoices.map((voice) => (
                <option key={voice.name} value={voice.name}>
                  {voice.name}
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
            <button type="button" onClick={previewVoice} className={cn(fieldClass, 'h-8 hover:bg-muted')}>
              {L.preview}
            </button>
            <button
              type="button"
              onClick={readSelection}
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
              className={rangeClass}
            />
            <span className="text-xs font-medium text-muted-foreground">{L.pitch}</span>
            <input
              type="range"
              min={0.5}
              max={1.5}
              step={0.05}
              value={pitch}
              onChange={(event) => setPitch(Number(event.target.value))}
              aria-label={L.pitch}
              className={rangeClass}
            />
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
                  className={rangeClass}
                />
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={theme}
                onChange={(event) => setTheme(event.target.value as ReadingTheme)}
                aria-label={L.theme}
                className={cn(fieldClass, 'h-8')}
              >
                <option value="default">{L.themeDefault}</option>
                <option value="sepia">{L.themeSepia}</option>
                <option value="contrast">{L.themeContrast}</option>
              </select>
              <button type="button" onClick={resetComfort} className={cn(fieldClass, 'h-8 hover:bg-muted')}>
                {L.reset}
              </button>
            </div>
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

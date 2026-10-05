'use client';

import * as React from 'react';
import {
  ArrowDownToLine,
  Headphones,
  Keyboard,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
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
  labels?: Partial<{
    listen: string;
    play: string;
    pause: string;
    speed: string;
    voice: string;
    seek: string;
    skipBack: string;
    skipForward: string;
    unavailable: string;
    restart: string;
    follow: string;
    shortcuts: string;
    clickToRead: string;
    shortcutsHint: string;
  }>;
}

type PlayMode = 'idle' | 'playing' | 'paused';

const DEFAULT_SPEEDS = [0.75, 1, 1.25, 1.5, 2];
const PREFS_KEY = 'nf-article-audio-prefs';
const POSITIONS_KEY = 'nf-article-audio-positions';
const HIGHLIGHT_NAME = 'nf-audio-word';

interface AudioPrefs {
  speed?: number;
  voiceName?: string;
  follow?: boolean;
  shortcuts?: boolean;
}

interface SavedPosition {
  chunk: number;
  word: number;
}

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

function savePrefs(prefs: Required<AudioPrefs>): void {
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

/**
 * Accessible, storage-free narration player (NF-AUDIO-001). Copy of the canonical ascent-legacy player; keep the two in sync.
 *
 * The article text is read by the browser speech engine (`speechSynthesis`):
 * nothing is stored server-side, nothing goes stale, and there is no storage
 * cost. The player renders only when the device exposes a speech engine, so it
 * adapts to the material conditions of the environment. No autoplay, no
 * tracking.
 *
 * Playback speaks ONE chunk at a time and chains the next from `onend`. The
 * older "queue every chunk at once" design relied on `speechSynthesis.speaking`
 * and `paused`, which do not reliably clear after `pause()`/`cancel()` in
 * Chromium, so pressing play again could call `resume()` on an empty queue and
 * produce no sound. The state machine here owns `idle | playing | paused`.
 *
 * With a `trackSelector`, the spoken word is highlighted (CSS Custom Highlight
 * API, no DOM mutation), the viewport can follow, and clicking a word resumes
 * from it. Speed, voice, follow and shortcuts are remembered locally, and the
 * reading position is remembered per article so it resumes where it stopped.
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
  const rateRef = React.useRef(1);
  const indexRef = React.useRef(0);
  const wordOffsetRef = React.useRef(0);
  const chunksRef = React.useRef<SpeechChunk[]>([]);
  const wordsRef = React.useRef<AudioWord[]>([]);
  const followRef = React.useRef(true);
  const modeRef = React.useRef<PlayMode>('idle');
  const finishedRef = React.useRef(false);
  const keyHandlerRef = React.useRef<(event: KeyboardEvent) => void>(() => {});
  const speakChunkRef = React.useRef<(index: number, skipWords: number, restart: boolean) => void>(() => {});

  const [speechSupported, setSpeechSupported] = React.useState(false);
  const [voices, setVoices] = React.useState<SpeechSynthesisVoice[]>([]);
  const [voiceName, setVoiceName] = React.useState('');
  const [mode, setMode] = React.useState<PlayMode>('idle');
  const [speed, setSpeed] = React.useState(1);
  const [failed, setFailed] = React.useState(false);
  const [chunkIndex, setChunkIndex] = React.useState(0);
  const [follow, setFollow] = React.useState(true);
  const [shortcuts, setShortcuts] = React.useState(true);
  const [tracking, setTracking] = React.useState(false);
  const [canHighlight, setCanHighlight] = React.useState(false);
  const [chunkTotal, setChunkTotal] = React.useState(0);
  const [hasSavedPosition, setHasSavedPosition] = React.useState(false);

  const playing = mode === 'playing';

  const languageVoices = React.useMemo(
    () => voices.filter((voice) => voice.lang?.toLowerCase().startsWith(lang === 'fr' ? 'fr' : 'en')),
    [voices, lang],
  );

  const L = {
    listen: labels?.listen ?? t('audio.listen'),
    play: labels?.play ?? t('audio.play'),
    pause: labels?.pause ?? t('audio.pause'),
    speed: labels?.speed ?? t('audio.speed'),
    voice: labels?.voice ?? t('audio.voice'),
    seek: labels?.seek ?? t('audio.seek'),
    skipBack: labels?.skipBack ?? t('audio.skipBack'),
    skipForward: labels?.skipForward ?? t('audio.skipForward'),
    unavailable: labels?.unavailable ?? t('audio.unavailable'),
    restart: labels?.restart ?? t('audio.restart'),
    follow: labels?.follow ?? t('audio.follow'),
    shortcuts: labels?.shortcuts ?? t('audio.shortcuts'),
    clickToRead: labels?.clickToRead ?? t('audio.clickToRead'),
    shortcutsHint: labels?.shortcutsHint ?? t('audio.shortcutsHint'),
  };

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
      if (typeof prefs.voiceName === 'string') setVoiceName(prefs.voiceName);
      if (typeof prefs.follow === 'boolean') {
        setFollow(prefs.follow);
        followRef.current = prefs.follow;
      }
      if (typeof prefs.shortcuts === 'boolean') setShortcuts(prefs.shortcuts);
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
    if (speechSupported) savePrefs({ speed, voiceName, follow, shortcuts });
  }, [speed, voiceName, follow, shortcuts, speechSupported]);

  React.useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      paintHighlight(null);
      if (storageKey) savePosition(storageKey, { chunk: indexRef.current, word: wordOffsetRef.current });
    };
  }, [storageKey]);

  /** Build the chunk list (and the word map when a container is tracked). */
  const buildChunks = React.useCallback((): SpeechChunk[] => {
    if (trackSelector) {
      const root = document.querySelector(trackSelector);
      if (root) {
        const map = collectAudioWords(root);
        wordsRef.current = map.words;
        const domChunks = splitIntoSpeechChunksWithWordIndex(map.text);
        if (domChunks.length) return domChunks;
      }
    }
    wordsRef.current = [];
    const source = (text ?? '').replace(/\s+/g, ' ').trim();
    return source ? splitIntoSpeechChunksWithWordIndex(source) : [];
  }, [text, trackSelector]);

  // Chunk count for the seek display. Before the first play it is estimated from
  // the text prop; once playing it is the exact tracked count.
  const estimatedTotal = React.useMemo(
    () => splitIntoSpeechChunksWithWordIndex((text ?? '').replace(/\s+/g, ' ').trim()).length,
    [text],
  );
  const totalChunks = chunkTotal || estimatedTotal;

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
    // idle: restart from the beginning only when the article was fully read.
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

  // Click a word in the article to resume from it.
  React.useEffect(() => {
    if (!speechSupported || !trackSelector) return;
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (!target || !target.closest(trackSelector)) return;
      if (target.closest('a')) return; // never hijack a link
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
    'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

  return (
    <section
      aria-label={L.listen}
      data-testid="blog-audio-player"
      data-audio-tracking={tracking ? 'on' : 'off'}
      data-audio-highlight={canHighlight ? 'on' : 'off'}
      data-audio-saved={hasSavedPosition ? 'on' : 'off'}
      className={cn(
        'mb-6 flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:gap-5',
        className,
      )}
    >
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
              className="h-1.5 w-full min-w-0 cursor-pointer accent-primary"
            />
            <span className="w-10 shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
              {totalChunks}
            </span>
          </div>
        )}

        <p className="text-xs text-muted-foreground">
          {tracking ? `${L.clickToRead} ` : ''}
          {shortcuts ? L.shortcutsHint : ''}
        </p>
      </div>

      <div className="flex items-center gap-2">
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
              onClick={() => setShortcuts((value) => !value)}
              aria-label={L.shortcuts}
              aria-pressed={shortcuts}
              title={L.shortcuts}
              className={cn(
                toggleButton,
                shortcuts ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:bg-muted',
              )}
            >
              <Keyboard aria-hidden="true" className="h-4 w-4" />
            </button>
          </>
        ) : null}

        {languageVoices.length > 0 ? (
          <select
            value={voiceName}
            onChange={(event) => {
              setVoiceName(event.target.value);
              restartIfActive();
            }}
            aria-label={L.voice}
            className="h-9 max-w-40 rounded-md border border-input bg-transparent px-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
          className="h-9 rounded-md border border-input bg-transparent px-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {speeds.map((rate) => (
            <option key={rate} value={rate}>
              {rate === 1 ? '1\u00d7' : `${rate}\u00d7`}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}

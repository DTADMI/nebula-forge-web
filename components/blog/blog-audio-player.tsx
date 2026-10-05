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

const DEFAULT_SPEEDS = [0.75, 1, 1.25, 1.5, 2];
const PREFS_KEY = 'nf-article-audio-prefs';
const HIGHLIGHT_NAME = 'nf-audio-word';

interface AudioPrefs {
  speed?: number;
  voiceName?: string;
  follow?: boolean;
  shortcuts?: boolean;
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
 * nothing is stored, nothing goes stale, and there is no storage cost. The
 * player renders only when the current device actually exposes a speech engine,
 * so it adapts to the material conditions of the environment. No autoplay, no
 * tracking.
 *
 * Beyond playback, when a `trackSelector` resolves: the spoken word is
 * highlighted in the article (CSS Custom Highlight API, no DOM mutation), the
 * viewport can follow the reading, and clicking a word resumes from it. Keyboard
 * shortcuts cover play/pause, sentence jumps, speed and follow. Every preference
 * (speed, voice, follow, shortcuts) is remembered locally.
 */
export function BlogAudioPlayer({
  text,
  lang = 'fr',
  title,
  speeds = DEFAULT_SPEEDS,
  className,
  trackSelector,
  labels,
}: BlogAudioPlayerProps) {
  const { t } = useI18n();
  const rateRef = React.useRef(1);
  const indexRef = React.useRef(0);
  const chunksRef = React.useRef<SpeechChunk[]>([]);
  const wordsRef = React.useRef<AudioWord[]>([]);
  const followRef = React.useRef(true);
  const keyHandlerRef = React.useRef<(event: KeyboardEvent) => void>(() => {});

  const [speechSupported, setSpeechSupported] = React.useState(false);
  const [voices, setVoices] = React.useState<SpeechSynthesisVoice[]>([]);
  const [voiceName, setVoiceName] = React.useState('');
  const [playing, setPlaying] = React.useState(false);
  const [speed, setSpeed] = React.useState(1);
  const [failed, setFailed] = React.useState(false);
  const [chunkIndex, setChunkIndex] = React.useState(0);
  const [follow, setFollow] = React.useState(true);
  const [shortcuts, setShortcuts] = React.useState(true);
  const [tracking, setTracking] = React.useState(false);
  const [canHighlight, setCanHighlight] = React.useState(false);
  const [chunkTotal, setChunkTotal] = React.useState(0);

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

  // Detect the speech engine and load voices/preferences after mount, so the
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
    }, 0);
    return () => {
      window.clearTimeout(timer);
      synth.removeEventListener?.('voiceschanged', update);
    };
  }, [trackSelector]);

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
    };
  }, []);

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

  // Chunk count for the progress display. Before the first play it is estimated
  // from the text prop; once playing it is the exact tracked count.
  const estimatedTotal = React.useMemo(
    () => splitIntoSpeechChunksWithWordIndex((text ?? '').replace(/\s+/g, ' ').trim()).length,
    [text],
  );
  const totalChunks = chunkTotal || estimatedTotal;

  /** Paint the word (or the whole chunk when boundary events are unavailable). */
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

  const speakFrom = React.useCallback(
    (startChunk: number, skipWords = 0) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const chunks = buildChunks();
      chunksRef.current = chunks;
      setChunkTotal(chunks.length);
      if (!chunks.length) return;
      const synth = window.speechSynthesis;
      synth.cancel();
      paintHighlight(null);
      const chosen = languageVoices.find((voice) => voice.name === voiceName) ?? pickVoice(voices, lang);
      const first = Math.max(0, Math.min(startChunk, chunks.length - 1));
      for (let i = first; i < chunks.length; i += 1) {
        const skip = i === first ? Math.max(0, skipWords) : 0;
        const spoken = sliceFromWord(chunks[i].text, skip);
        const baseWord = chunks[i].firstWordIndex + skip;
        const utterance = new SpeechSynthesisUtterance(spoken);
        utterance.lang = lang === 'fr' ? 'fr-CA' : 'en-CA';
        utterance.rate = rateRef.current;
        if (chosen) {
          utterance.voice = chosen;
          utterance.lang = chosen.lang;
        }
        utterance.onstart = () => {
          indexRef.current = i;
          setChunkIndex(i);
          const next = chunks[i + 1]?.firstWordIndex;
          paint(baseWord, (next ?? wordsRef.current.length) - 1);
        };
        utterance.onboundary = (event) => {
          if (event.name && event.name !== 'word') return;
          const local = countSpeechWords(spoken.slice(0, event.charIndex));
          paint(baseWord + local, baseWord + local);
        };
        if (i === chunks.length - 1) {
          utterance.onend = () => {
            setPlaying(false);
            paintHighlight(null);
          };
        }
        utterance.onerror = (event) => {
          if (event.error !== 'interrupted' && event.error !== 'canceled') setFailed(true);
        };
        synth.speak(utterance);
      }
      setPlaying(true);
    },
    [buildChunks, paint, languageVoices, voiceName, voices, lang],
  );

  const restartIfPlaying = React.useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.speaking) {
      speakFrom(indexRef.current);
    }
  }, [speakFrom]);

  const toggle = React.useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    if (synth.speaking && !synth.paused) {
      synth.pause();
      setPlaying(false);
      return;
    }
    if (synth.paused) {
      synth.resume();
      setPlaying(true);
      return;
    }
    speakFrom(0);
  }, [speakFrom]);

  const skipBy = React.useCallback(
    (delta: number) => {
      const total = chunksRef.current.length || buildChunks().length;
      speakFrom(Math.min(Math.max(0, indexRef.current + (delta > 0 ? 1 : -1)), Math.max(0, total - 1)));
    },
    [speakFrom, buildChunks],
  );

  const stepSpeed = React.useCallback(
    (direction: number) => {
      const current = speeds.indexOf(speed);
      const next = speeds[Math.min(Math.max(0, current + direction), speeds.length - 1)];
      if (next !== undefined && next !== speed) {
        rateRef.current = next;
        setSpeed(next);
        restartIfPlaying();
      }
    },
    [speeds, speed, restartIfPlaying],
  );

  // Click a word in the article to resume from it.
  React.useEffect(() => {
    if (!speechSupported || !trackSelector) return;
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (!target || !target.closest(trackSelector)) return;
      if (target.closest('a')) return; // never hijack a link
      if (!wordsRef.current.length) {
        chunksRef.current = buildChunks();
      }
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
          skipBy(-1);
          break;
        case 'ArrowRight':
          event.preventDefault();
          skipBy(1);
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
          speakFrom(0);
          break;
        case 'Escape':
          window.speechSynthesis.cancel();
          setPlaying(false);
          paintHighlight(null);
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
      onKeyDown={(event) => {
        if (event.key === 'Escape') window.speechSynthesis?.cancel();
      }}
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
            onClick={() => skipBy(-1)}
            aria-label={L.skipBack}
            disabled={failed}
            className={cn(iconButton, 'text-foreground hover:bg-muted')}
          >
            <SkipBack aria-hidden="true" className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => skipBy(1)}
            aria-label={L.skipForward}
            disabled={failed}
            className={cn(iconButton, 'text-foreground hover:bg-muted')}
          >
            <SkipForward aria-hidden="true" className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => speakFrom(0)}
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
            <progress
              value={chunkIndex + 1}
              max={Math.max(1, totalChunks)}
              aria-label={L.seek}
              className="h-1.5 w-full min-w-0 overflow-hidden rounded-full"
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
              restartIfPlaying();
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
            restartIfPlaying();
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

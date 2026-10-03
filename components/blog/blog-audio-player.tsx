"use client";

import * as React from "react";
import { Download, Headphones, Pause, Play, RotateCcw, RotateCw, Volume2, VolumeX } from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";

export interface BlogAudioPlayerProps {
  /** Public URL of a pre-generated narration. When absent, speech synthesis is used. */
  src?: string | null;
  /** Plain text of the note, read aloud by the speech-synthesis fallback. */
  text?: string;
  /** Note title, shown as the player label. */
  title?: string;
  /** Language of the note, used by the speech-synthesis fallback. */
  lang?: "fr" | "en";
  /** Known duration in seconds from the generation step. */
  durationSeconds?: number | null;
  /** Selectable playback rates. Defaults to 0.75 / 1 / 1.25 / 1.5 / 2. */
  speeds?: number[];
  /** Suggested filename for the download link. */
  downloadFileName?: string;
  className?: string;
}

const DEFAULT_SPEEDS = [0.75, 1, 1.25, 1.5, 2];
const SKIP_SECONDS = 15;
// Chrome truncates very long utterances; split on sentence boundaries.
const MAX_CHUNK = 200;

function formatTime(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return "0:00";
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function splitIntoChunks(text: string): string[] {
  const sentences = text.match(/[^.!?…]+[.!?…]*\s*/g) ?? [text];
  const chunks: string[] = [];
  let current = "";
  for (const sentence of sentences) {
    if ((current + sentence).length > MAX_CHUNK && current.length > 0) {
      chunks.push(current.trim());
      current = sentence;
    } else {
      current += sentence;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks.length > 0 ? chunks : [text];
}

/**
 * Accessible narration player rendered at the top of a blog note.
 *
 * No autoplay, no tracking. When a pre-generated file exists it is used;
 * otherwise the browser's speech synthesis reads the note, so audio works even
 * before the offline TTS pipeline has run. Speed is a first-class control in
 * both modes (playbackRate for files, utterance rate for speech synthesis).
 */
export function BlogAudioPlayer({
  src,
  text,
  title,
  lang = "fr",
  durationSeconds,
  speeds = DEFAULT_SPEEDS,
  downloadFileName,
  className,
}: BlogAudioPlayerProps) {
  const { t } = useI18n();
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const rateRef = React.useRef(1);
  const chunksRef = React.useRef<string[]>([]);
  const indexRef = React.useRef(0);
  const [playing, setPlaying] = React.useState(false);
  const [currentTime, setCurrentTime] = React.useState(0);
  const [duration, setDuration] = React.useState(durationSeconds ?? 0);
  const [speed, setSpeed] = React.useState(1);
  const [muted, setMuted] = React.useState(false);
  const [failed, setFailed] = React.useState<"file" | "unsupported" | null>(null);

  const hasFile = Boolean(src);
  const hasText = Boolean(text && text.trim().length > 0);

  React.useEffect(() => {
    rateRef.current = speed;
    const audio = audioRef.current;
    if (audio) audio.playbackRate = speed;
  }, [speed]);

  React.useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!hasFile && !hasText) return null;

  const speakFrom = (startIndex: number) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setFailed("unsupported");
      return;
    }
    const synth = window.speechSynthesis;
    synth.cancel();
    if (chunksRef.current.length === 0) chunksRef.current = splitIntoChunks(text ?? "");
    indexRef.current = startIndex;
    setPlaying(true);
    for (let i = startIndex; i < chunksRef.current.length; i += 1) {
      const utterance = new SpeechSynthesisUtterance(chunksRef.current[i]);
      utterance.lang = lang === "fr" ? "fr-CA" : "en-CA";
      utterance.rate = rateRef.current;
      if (i === chunksRef.current.length - 1) {
        utterance.onend = () => {
          setPlaying(false);
        };
      }
      utterance.onerror = () => {
        setFailed("file");
        setPlaying(false);
      };
      synth.speak(utterance);
      indexRef.current = i;
    }
  };

  const toggleSpeech = () => {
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
    setPlaying(true);
  };

  const toggleFile = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      void audio.play().catch(() => setFailed("file"));
    } else {
      audio.pause();
    }
  };

  const seekTo = (value: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setCurrentTime(value);
  };

  const skipBy = (delta: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const max = Number.isFinite(audio.duration) ? audio.duration : duration;
    audio.currentTime = Math.min(Math.max(0, audio.currentTime + delta), max || 0);
    setCurrentTime(audio.currentTime);
  };

  const onToggle = hasFile ? toggleFile : toggleSpeech;
  const controlsDisabled = Boolean(failed);

  return (
    <section
      aria-label={t("audio.listen")}
      className={`blog-audio-player${className ? ` ${className}` : ""}`}
      data-testid="blog-audio-player"
    >
      {hasFile && (
        <audio
          ref={audioRef}
          src={src ?? undefined}
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
          onLoadedMetadata={(event) => {
            const audio = event.currentTarget;
            audio.playbackRate = speed;
            if (Number.isFinite(audio.duration)) setDuration(audio.duration);
          }}
          onError={() => setFailed("file")}
          className="hidden"
        />
      )}

      <div className="blog-audio-controls">
        <button
          type="button"
          onClick={onToggle}
          disabled={controlsDisabled}
          aria-label={playing ? t("audio.pause") : t("audio.play")}
          className="blog-audio-btn blog-audio-btn-primary"
        >
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </button>

        {hasFile && (
          <div className="blog-audio-skip">
            <button
              type="button"
              onClick={() => skipBy(-SKIP_SECONDS)}
              disabled={controlsDisabled}
              aria-label={t("audio.skipBack")}
              className="blog-audio-btn"
            >
              <RotateCcw aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => skipBy(SKIP_SECONDS)}
              disabled={controlsDisabled}
              aria-label={t("audio.skipForward")}
              className="blog-audio-btn"
            >
              <RotateCw aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <div className="blog-audio-main">
        <p className="blog-audio-title">
          <Headphones aria-hidden="true" className="blog-audio-icon" />
          <span className="truncate">{title || t("audio.listen")}</span>
        </p>

        {failed ? (
          <p className="blog-audio-error" role="alert">
            {failed === "unsupported" ? t("audio.notSupported") : t("audio.error")}
          </p>
        ) : hasFile ? (
          <div className="blog-audio-track">
            <span className="blog-audio-time">{formatTime(currentTime)}</span>
            <input
              type="range"
              min={0}
              max={duration > 0 ? duration : 0}
              step={0.1}
              value={currentTime}
              onChange={(event) => seekTo(Number(event.target.value))}
              aria-label={t("audio.seek")}
              className="blog-audio-range"
            />
            <span className="blog-audio-time">{formatTime(duration)}</span>
          </div>
        ) : (
          <p className="blog-audio-note">{t("audio.fallback")}</p>
        )}
      </div>

      <div className="blog-audio-actions">
        <label className="sr-only" htmlFor="blog-audio-speed">
          {t("audio.speed")}
        </label>
        <select
          id="blog-audio-speed"
          value={speed}
          onChange={(event) => setSpeed(Number(event.target.value))}
          aria-label={t("audio.speed")}
          className="blog-audio-select"
        >
          {speeds.map((rate) => (
            <option key={rate} value={rate}>
              {rate === 1 ? "1\u00d7" : `${rate}\u00d7`}
            </option>
          ))}
        </select>

        {hasFile && (
          <>
            <button
              type="button"
              onClick={() => {
                const audio = audioRef.current;
                if (!audio) return;
                audio.muted = !audio.muted;
                setMuted(audio.muted);
              }}
              aria-label={muted ? t("audio.unmute") : t("audio.mute")}
              className="blog-audio-btn"
            >
              {muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
            </button>
            <a
              href={src ?? undefined}
              download={downloadFileName}
              aria-label={t("audio.download")}
              className="blog-audio-btn"
            >
              <Download aria-hidden="true" />
            </a>
          </>
        )}
      </div>
    </section>
  );
}

"use client";

import * as React from "react";
import { Download, Headphones, Pause, Play, RotateCcw, RotateCw, Volume2, VolumeX } from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";

export interface BlogAudioPlayerProps {
  /** Optional pre-generated narration URL. When absent, speech synthesis is used. */
  src?: string | null;
  /** Plain text of the note, read aloud by the speech-synthesis fallback. */
  text?: string;
  /** Note title, shown as the player label. */
  title?: string;
  /** Language of the note, used to pick a matching voice. */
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
// Chrome truncates very long utterances; keep each one small and natural.
const MAX_CHUNK = 180;
const PREFS_KEY = "nfw-blog-audio-prefs";

function formatTime(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return "0:00";
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function splitIntoChunks(text: string): string[] {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= MAX_CHUNK) return [normalized];
  const sentences = normalized.match(/[^.!?…]+[.!?…]*\s*/g) ?? [normalized];
  const chunks: string[] = [];
  let current = "";
  const flush = () => {
    if (current.trim()) chunks.push(current.trim());
    current = "";
  };
  for (const sentence of sentences) {
    if ((current + sentence).length <= MAX_CHUNK) {
      current += sentence;
      continue;
    }
    flush();
    if (sentence.length <= MAX_CHUNK) {
      current = sentence;
      continue;
    }
    let wordBuffer = "";
    for (const word of sentence.split(" ")) {
      if ((wordBuffer + " " + word).trim().length > MAX_CHUNK) {
        if (wordBuffer.trim()) chunks.push(wordBuffer.trim());
        wordBuffer = "";
      }
      wordBuffer += (wordBuffer ? " " : "") + word;
    }
    if (wordBuffer.trim()) chunks.push(wordBuffer.trim());
  }
  flush();
  return chunks.length > 0 ? chunks : [normalized];
}

function pickVoice(voices: SpeechSynthesisVoice[], lang: "fr" | "en"): SpeechSynthesisVoice | null {
  const prefix = lang === "fr" ? "fr" : "en";
  const candidates = voices.filter((voice) => voice.lang?.toLowerCase().startsWith(prefix));
  const regions = lang === "fr" ? ["fr-ca", "fr-fr"] : ["en-ca", "en-us", "en-gb"];
  for (const region of regions) {
    const exact = candidates.filter((voice) => voice.lang.toLowerCase() === region);
    const local = exact.find((voice) => voice.localService);
    if (local) return local;
    if (exact[0]) return exact[0];
  }
  return candidates.find((voice) => voice.localService) ?? candidates[0] ?? null;
}

function readPrefs(): { speed?: number; voiceName?: string } {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    return raw ? (JSON.parse(raw) as { speed?: number; voiceName?: string }) : {};
  } catch {
    return {};
  }
}

function savePrefs(prefs: { speed: number; voiceName: string }): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // storage unavailable (private mode); the player still works.
  }
}

/**
 * Accessible narration player rendered at the top of a blog note.
 *
 * No autoplay, no tracking. Speech synthesis is the primary engine: it needs no
 * generated file, never goes stale, and costs nothing. When a pre-generated
 * `src` exists it is used instead. Speed, voice and paragraph progress are
 * first-class controls in both modes.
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

  const [voices, setVoices] = React.useState<SpeechSynthesisVoice[]>([]);
  const [voiceName, setVoiceName] = React.useState("");
  const [playing, setPlaying] = React.useState(false);
  const [currentTime, setCurrentTime] = React.useState(0);
  const [duration, setDuration] = React.useState(durationSeconds ?? 0);
  const [speed, setSpeed] = React.useState(1);
  const [muted, setMuted] = React.useState(false);
  const [failed, setFailed] = React.useState<"file" | "unsupported" | null>(null);
  const [chunkIndex, setChunkIndex] = React.useState(0);
  const [chunkCount, setChunkCount] = React.useState(0);

  const hasFile = Boolean(src);
  const hasText = Boolean(text && text.trim().length > 0);

  const languageVoices = React.useMemo(
    () => voices.filter((voice) => voice.lang?.toLowerCase().startsWith(lang === "fr" ? "fr" : "en")),
    [voices, lang]
  );

  // Voices load asynchronously; prefs are read once after mount (deferred to
  // avoid a synchronous setState inside the effect).
  React.useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const update = () => setVoices(synth.getVoices());
    synth.addEventListener?.("voiceschanged", update);
    const timer = window.setTimeout(() => {
      update();
      const prefs = readPrefs();
      if (typeof prefs.speed === "number") setSpeed(prefs.speed);
      if (typeof prefs.voiceName === "string") setVoiceName(prefs.voiceName);
    }, 0);
    return () => {
      window.clearTimeout(timer);
      synth.removeEventListener?.("voiceschanged", update);
    };
  }, []);

  React.useEffect(() => {
    rateRef.current = speed;
    const audio = audioRef.current;
    if (audio) audio.playbackRate = speed;
    savePrefs({ speed, voiceName });
  }, [speed, voiceName]);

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
    setChunkCount(chunksRef.current.length);
    const chosen = languageVoices.find((voice) => voice.name === voiceName) ?? pickVoice(voices, lang);
    for (let i = startIndex; i < chunksRef.current.length; i += 1) {
      const utterance = new SpeechSynthesisUtterance(chunksRef.current[i]);
      utterance.lang = lang === "fr" ? "fr-CA" : "en-CA";
      utterance.rate = rateRef.current;
      if (chosen) {
        utterance.voice = chosen;
        utterance.lang = chosen.lang;
      }
      utterance.onstart = () => {
        indexRef.current = i;
        setChunkIndex(i);
      };
      if (i === chunksRef.current.length - 1) {
        utterance.onend = () => setPlaying(false);
      }
      utterance.onerror = (event) => {
        if (event.error !== "interrupted" && event.error !== "canceled") setFailed("file");
      };
      synth.speak(utterance);
    }
    setPlaying(true);
  };

  const restartSpeechIfPlaying = () => {
    if (!hasFile && typeof window !== "undefined" && "speechSynthesis" in window && window.speechSynthesis.speaking) {
      speakFrom(indexRef.current);
    }
  };

  const onToggle = () => {
    if (hasFile) {
      const audio = audioRef.current;
      if (!audio) return;
      if (audio.paused) void audio.play().catch(() => setFailed("file"));
      else audio.pause();
      return;
    }
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setFailed("unsupported");
      return;
    }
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
  };

  const changeSpeed = (value: number) => {
    rateRef.current = value;
    setSpeed(value);
    restartSpeechIfPlaying();
  };

  const changeVoice = (value: string) => {
    setVoiceName(value);
    restartSpeechIfPlaying();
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
          disabled={Boolean(failed)}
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
              disabled={Boolean(failed)}
              aria-label={t("audio.skipBack")}
              className="blog-audio-btn"
            >
              <RotateCcw aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => skipBy(SKIP_SECONDS)}
              disabled={Boolean(failed)}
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
          <p className="blog-audio-note">
            {t("audio.fallback")}
            {chunkCount > 0 && (
              <span className="blog-audio-count" aria-label={t("audio.progress")}>
                {" "}
                {Math.min(chunkIndex + 1, chunkCount)} / {chunkCount}
              </span>
            )}
          </p>
        )}
      </div>

      <div className="blog-audio-actions">
        {languageVoices.length > 1 && (
          <>
            <label className="sr-only" htmlFor="blog-audio-voice">
              {t("audio.voice")}
            </label>
            <select
              id="blog-audio-voice"
              value={voiceName}
              onChange={(event) => changeVoice(event.target.value)}
              aria-label={t("audio.voice")}
              className="blog-audio-select"
            >
              <option value="">{t("audio.voiceAuto")}</option>
              {languageVoices.map((voice) => (
                <option key={voice.name} value={voice.name}>
                  {voice.name} ({voice.localService ? t("audio.local") : t("audio.online")})
                </option>
              ))}
            </select>
          </>
        )}

        <label className="sr-only" htmlFor="blog-audio-speed">
          {t("audio.speed")}
        </label>
        <select
          id="blog-audio-speed"
          value={speed}
          onChange={(event) => changeSpeed(Number(event.target.value))}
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

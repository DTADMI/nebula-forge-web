import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { NarrationEngine, estimateSpeechMs } from "@/lib/audio/narration-core";

class FakeUtterance {
  text: string;
  lang = "";
  rate = 1;
  pitch = 1;
  volume = 1;
  voice: SpeechSynthesisVoice | null = null;
  onstart: (() => void) | null = null;
  onend: (() => void) | null = null;
  onboundary: ((event: { name?: string; charIndex: number }) => void) | null = null;
  onerror: ((event: { error: string }) => void) | null = null;
  constructor(text: string) {
    this.text = text;
  }
}

let spoken: FakeUtterance[];
let progress: Array<[number, number]>;
let speechSynth: { speaking: boolean; paused: boolean; pending: boolean };

/** Ten real sentences -> at least two chunks at the 360-char target. */
function longText() {
  return Array.from(
    { length: 10 },
    (_, i) => `Phrase ${i} avec plusieurs mots ordinaires pour depasser largement la borne de morceau.`,
  ).join(" ");
}

function installSpeechMock() {
  spoken = [];
  const synth = {
    speaking: false,
    paused: false,
    pending: false,
    speak: (utterance: FakeUtterance) => {
      spoken.push(utterance);
      synth.speaking = true;
    },
    cancel: () => {
      // A cancel clears the audible state: the engine must not poll forever.
      synth.speaking = false;
      synth.pending = false;
      /* the queue is tracked through `spoken` */
    },
    resume: () => {
      synth.paused = false;
    },
    pause: () => {
      synth.paused = true;
    },
    getVoices: () => [],
  };
  speechSynth = synth;
  Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
  Object.defineProperty(window, "SpeechSynthesisUtterance", {
    value: FakeUtterance,
    configurable: true,
  });
  Object.defineProperty(window, "Highlight", { value: class {}, configurable: true });
  Object.defineProperty(window, "CSS", {
    value: { highlights: new Map<string, unknown>() },
    configurable: true,
  });
}

function makeEngine(root: Element) {
  progress = [];
  return new NarrationEngine({
    getRoot: () => root,
    getFallbackText: () => "",
    getLang: () => "fr",
    getRate: () => 1,
    getVoice: () => null,
    onProgress: (index, total) => progress.push([index, total]),
  });
}

/** Flush only the `setTimeout(0)` restart, never the duration gate or watchdog. */
function flushRestart() {
  vi.advanceTimersByTime(0);
}

describe("NarrationEngine (shared engine, NF-AUDIO-001)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = "";
    installSpeechMock();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("speaks one chunk at a time and chains the next from onend", () => {
    document.body.innerHTML = `<div id='root'><p>${longText()}</p></div>`;
    const engine = makeEngine(document.getElementById("root")!);

    engine.play();
    flushRestart();
    expect(engine.mode).toBe("playing");
    expect(engine.total).toBeGreaterThan(1);
    expect(spoken).toHaveLength(1);

    spoken[0].onstart?.();
    expect(progress.at(-1)?.[1]).toBe(engine.total);

    // An honest `end` (the engine is already silent) chains immediately.
    speechSynth.speaking = false;
    spoken[0].onend?.();
    expect(spoken).toHaveLength(2);
    expect(spoken[1].text).not.toBe(spoken[0].text);
  });

  it("waits for real silence when onend arrives while the audio still plays", () => {
    document.body.innerHTML = `<div id='root'><p>${longText()}</p></div>`;
    const engine = makeEngine(document.getElementById("root")!);

    engine.play();
    flushRestart();
    expect(spoken).toHaveLength(1);

    // Firefox reported `end` while the utterance was still audible. Starting
    // the next chunk here made speech-dispatcher cancel the current one, which
    // is how long segments went silent (measured 2026-10-19, reader at 2x).
    spoken[0].onend?.();
    expect(spoken).toHaveLength(1);

    vi.advanceTimersByTime(1000);
    expect(spoken).toHaveLength(1);

    // The engine falls silent: the next chunk starts on the next poll.
    speechSynth.speaking = false;
    vi.advanceTimersByTime(101);
    expect(spoken).toHaveLength(2);
  });

  it("advances by watchdog when the browser fires neither end nor error", () => {
    document.body.innerHTML = `<div id='root'><p>${longText()}</p></div>`;
    const engine = makeEngine(document.getElementById("root")!);

    engine.play();
    flushRestart();
    expect(spoken).toHaveLength(1);
    vi.advanceTimersByTime(estimateSpeechMs(spoken[0].text, 1) * 2 + 5001);
    expect(spoken).toHaveLength(2);
  });

  it("stops polling and advances when speaking never clears", () => {
    document.body.innerHTML = `<div id='root'><p>${longText()}</p></div>`;
    const engine = makeEngine(document.getElementById("root")!);

    engine.play();
    flushRestart();
    // `end` arrives, but `speaking` stays stuck true forever. The reader must
    // not stall: the poll gives up after its cap and chains the next chunk.
    spoken[0].onend?.();
    vi.advanceTimersByTime(8100);
    expect(spoken).toHaveLength(2);
  });

  it("keeps the page language and never copies the voice language tag", () => {
    document.body.innerHTML = `<div id='root'><p>Bonjour le monde. Une deuxieme phrase.</p></div>`;
    const voice = {
      name: "fr_FR-siwis-medium",
      lang: "en-US",
      localService: false,
      default: false,
    } as SpeechSynthesisVoice;
    const engine = new NarrationEngine({
      getRoot: () => document.getElementById("root"),
      getFallbackText: () => "",
      getLang: () => "fr",
      getRate: () => 1,
      getVoice: () => voice,
    });

    engine.play();
    flushRestart();
    expect(spoken[0].voice).toBe(voice);
    // Firefox can report en-US for the French voice; copying that tag made the
    // host load the English Piper model and read French with an English voice.
    expect(spoken[0].lang).toBe("fr-CA");
  });

  it("ignores onend from an utterance cancelled by a restart (no parallel chain)", () => {
    document.body.innerHTML = `<div id='root'><p>${longText()}</p></div>`;
    const engine = makeEngine(document.getElementById("root")!);

    engine.play();
    flushRestart();
    const cancelled = spoken[0];
    expect(spoken).toHaveLength(1);

    // Restart before the first utterance ends: speed change, seek, click-to-read.
    engine.play(0, 0);
    flushRestart();
    expect(spoken).toHaveLength(2);

    // Firefox can still deliver `onend` for the cancelled utterance. Ignoring it
    // is what prevents a second chain from advancing in parallel: without it the
    // reader skipped and repeated whole passages (measured on the deployed site).
    cancelled.onend?.();
    vi.advanceTimersByTime(1000);
    expect(spoken).toHaveLength(2);
  });

  it("pauses and remembers the position, then resumes from there", () => {
    document.body.innerHTML = `<div id='root'><p>${longText()}</p></div>`;
    const engine = makeEngine(document.getElementById("root")!);

    engine.play();
    flushRestart();
    spoken[0].onstart?.();
    speechSynth.speaking = false;
    spoken[0].onend?.();
    const secondText = spoken[1].text;
    spoken[1].onstart?.();

    engine.pause();
    expect(engine.mode).toBe("paused");
    const index = engine.index;

    engine.toggle();
    flushRestart();
    expect(engine.mode).toBe("playing");
    expect(engine.index).toBe(index);
    expect(spoken.at(-1)?.text).toBe(secondText);
  });

  it("applies the current speed to every chunk (speed control)", () => {
    document.body.innerHTML = `<div id='root'><p>${longText()}</p></div>`;
    let rate = 1;
    const engine = new NarrationEngine({
      getRoot: () => document.getElementById("root"),
      getFallbackText: () => "",
      getLang: () => "fr",
      getRate: () => rate,
      getVoice: () => null,
    });

    engine.play();
    flushRestart();
    expect(spoken[0].rate).toBe(1);

    // The speed control changes the getter and restarts the narration. The NEXT
    // utterance must carry the new rate: otherwise the control is dead, which is
    // exactly what happened once Piper became the default voice on Linux.
    rate = 1.75;
    engine.play(engine.index, engine.wordOffset);
    flushRestart();
    expect(spoken.at(-1)?.rate).toBe(1.75);
  });

  it("starts at the clicked word", () => {
    document.body.innerHTML = "<div id='root'><p>alpha beta gamma delta</p></div>";
    const root = document.getElementById("root")!;
    const engine = makeEngine(root);
    engine.build();
    const target = engine.words.findIndex((word) => word.text === "gamma");
    expect(target).toBeGreaterThanOrEqual(0);

    engine.playFromWord(target);
    flushRestart();
    expect(spoken.at(-1)?.text.startsWith("gamma")).toBe(true);
  });

  it("writes the spoken word into a custom highlight", () => {
    document.body.innerHTML = "<div id='root'><p>alpha beta gamma</p></div>";
    const engine = makeEngine(document.getElementById("root")!);
    engine.play();
    flushRestart();
    spoken[0].onstart?.();
    spoken[0].onboundary?.({ name: "word", charIndex: 0 });
    const highlights = (window.CSS as unknown as { highlights: Map<string, unknown> }).highlights;
    expect(highlights.has("nf-audio-word")).toBe(true);
  });

  it("does not rebuild the word map on every play (no Range churn)", () => {
    document.body.innerHTML = `<div id='root'><p>${longText()}</p></div>`;
    const engine = makeEngine(document.getElementById("root")!);
    engine.build();
    const firstWords = engine.words;
    const firstChunks = engine.chunks;
    // `play()` is called on every seek, speed change and restart. Rebuilding
    // here allocated one Range per word each time (measured 2026-10-19).
    engine.build();
    expect(engine.words).toBe(firstWords);
    expect(engine.chunks).toBe(firstChunks);
  });
});

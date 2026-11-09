/**
 * Framework-agnostic narration engine (NF-AUDIO-001).
 *
 * Single source of truth for reading a text aloud with the browser speech
 * engine, shared by the React public player (`components/blog/blog-audio-player.tsx`)
 * and the vanilla authoring CMS (`scripts/authoring-editor.html`). No framework,
 * no storage, no network, no build step.
 *
 * Design (learned the hard way):
 *  - ONE chunk is spoken at a time. The next starts only when the current
 *    utterance is finished AND the engine is silent (`speechSynthesis.speaking
 *    === false`), never from `onend` alone: Firefox can fire `onend` while the
 *    audio still plays, and speaking the next chunk then makes speech-dispatcher
 *    cancel the one in flight, so whole segments went silent (measured
 *    2026-10-19: long chunks failed, short ones succeeded).
 *  - The mode (`idle | playing | paused`) is owned here, never read from the
 *    browser speech flags.
 *  - A restart calls `cancel()`, then `resume()` and `speak()` on the next
 *    macrotask, so a restart always produces sound.
 *  - The spoken word is painted with the CSS Custom Highlight API over a DOM
 *    `Range`; the article DOM is never mutated.
 */

/** Token rule used for both the DOM word map and the chunk word index. */
const WORD_PATTERN = /\S+/g;
const BLOCK_SELECTOR = 'p, li, blockquote, h1, h2, h3, h4, td, figcaption';
const DEFAULT_HIGHLIGHT_NAME = 'nf-audio-word';

/** Extra time granted to the browser before the watchdog advances on its own. */
const ADVANCE_WATCHDOG_MS = 5000;
/** Poll interval and hard cap while waiting for `speechSynthesis.speaking` to clear. */
const SPEAKING_POLL_MS = 100;
const SPEAKING_POLL_MAX_MS = 8000;
/** A chunk shorter than this (or with no letter) is merged into its predecessor. */
const MIN_SPEECH_CHUNK = 12;
/**
 * Target chunk length. A sentence of the corpus has a median of 94 chars and a
 * p90 of 219; 7.4 % exceed 240 and only 2.8 % exceed 360. Keeping 360 means
 * almost every sentence stays whole, so the reader stops at sentence ends, not
 * mid-sentence, and the tone is reset far less often. Synthesis stays cheap
 * (measured 2026-10-19: 0.58 s for 480 chars, 1.07 s for 960), so the silence
 * between chunks is negligible.
 */
export const DEFAULT_MAX_CHUNK_LENGTH = 360;
/**
 * Hard ceiling for a SINGLE sentence. Firefox and Piper were measured speaking
 * 1200+ chars without truncation (ratio 0.92 of the expected duration), so a
 * long sentence without a clause mark is kept whole up to this ceiling instead
 * of being cut mid-sentence. Only the rare sentence beyond it is split.
 */
const MAX_SENTENCE_LENGTH = 900;

/**
 * Words per minute of the speech engine at `rate: 1`, used only to estimate how
 * long an utterance should take. Calibrated on Piper: 30 words gave a 9.26 s WAV
 * at rate 1.0 and 5.4 s at rate 1.75.
 */
export const SPEECH_WORDS_PER_MINUTE = 190;

/**
 * Expected spoken duration of a text, in milliseconds. It feeds ONLY the
 * watchdog and the silence-poll cap; it never decides when the next chunk
 * starts.
 *
 * WHY THIS EXISTS. Firefox's speech-dispatcher backend can fire `onend` before
 * the audio has finished. The old engine trusted `onend` alone and started the
 * next chunk while the current one was still playing; speech-dispatcher then
 * cancelled the utterance in flight and the reader skipped, repeated, or went
 * silent on entire segments. Chaining now waits for real silence; this estimate
 * only bounds how long the reader may stall if neither `end` nor `error` ever
 * arrives. The nominal rate is used on purpose: the watchdog must be generous,
 * and Piper's `length_scale` saturates (measured 2026-10-19: rate 2x produced a
 * 1.56x audio speed, not 2x), so overestimating the duration is safe.
 */
export function estimateSpeechMs(text, rate = 1) {
  const words = countSpeechWords(text);
  const effective = SPEECH_WORDS_PER_MINUTE * (Number.isFinite(rate) && rate > 0 ? rate : 1);
  return Math.max(400, Math.round((words / effective) * 60000));
}

/**
 * Normalise the text just before it is handed to the speech engine. This is
 * TOKEN-PRESERVING on purpose: the engine maps a global word index computed from
 * the raw DOM onto these chunks, so removing or adding a token here would shift
 * every highlight, click-to-read and paragraph jump.
 *
 * Measured needs (espeak-ng 1.51 FR via speech-dispatcher):
 *  - the middle dot used to separate references is read aloud as "point"
 *    (`a · b · c` -> `a pwɛ̃ be pwɛ̃ se`), so it becomes a comma pause;
 *  - typographic apostrophes are folded to `'`, the form the phonemizer treats
 *    as French elision in every position (quotes included).
 */
export function normalizeForSpeech(text) {
  return String(text || '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\u00AD/g, '')
    .replace(/[\u2018\u2019\u201A\u201B\u2032\u00B4`]/g, "'")
    .replace(/\u00B7/g, ',')
    // Collapse spaces and tabs but KEEP newlines: a paragraph break is a hard
    // boundary the chunker must not cut across (see `sentenceBoundaries`).
    .replace(/[^\S\n]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{2,}/g, '\n')
    .trim();
}

/**
 * Sentence boundaries as character offsets in `text`. `Intl.Segmenter` is
 * language-aware and keeps decimals (`1.5`) and reference numbers intact, where
 * the old hand-rolled regex split `1.5` into `1.` + `5`. Falls back to the regex
 * when the host lacks the API.
 */
const segmenterCache = new Map();
function sentenceBoundaries(text, lang) {
  const marks = [];
  // A paragraph break is a HARD boundary even without punctuation. Without it,
  // a long paragraph/sentence that `Intl.Segmenter` merged across the break was
  // cut mid-way, so a chunk could end right after the first word of the next
  // paragraph and the reader appeared to start that paragraph at its SECOND
  // word (reported 2026-10-19).
  for (let i = 0; i < text.length; i += 1) if (text[i] === '\n') marks.push(i);
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    try {
      const key = lang || 'und';
      let segmenter = segmenterCache.get(key);
      if (!segmenter) {
        segmenter = new Intl.Segmenter(key, { granularity: 'sentence' });
        segmenterCache.set(key, segmenter);
      }
      for (const part of segmenter.segment(text)) {
        marks.push(part.index + part.segment.length);
      }
      if (marks.length) return marks.sort((a, b) => a - b);
    } catch {
      /* unsupported locale: use the regex below */
    }
  }
  const re = /[^.!?]+[.!?]+(?=\s|$)|\S[^.!?]*$/g;
  let match;
  while ((match = re.exec(text)) !== null) marks.push(match.index + match[0].length);
  return marks.sort((a, b) => a - b);
}

/**
 * Cut `text` into pieces at the sentence boundaries, but never inside a token:
 * each boundary is snapped forward to the next space, because the DOM word map
 * counts `\S+` and a cut inside a token (`down."`) would shift every highlight
 * after it.
 *
 * The snap is now CONDITIONAL. `Intl.Segmenter` includes the trailing whitespace
 * of a sentence, so its boundary already points at the NEXT sentence's first
 * character; the old unconditional snap advanced to the space after that first
 * word and ate it. Every chunk therefore ended with the first word of the next
 * sentence and the following chunk started mid-sentence (measured 2026-10-19:
 * "... courant. La" then "psychanalyste ..."), which also reset the voice tone
 * in the middle of a sentence.
 */
function splitIntoSentences(text, lang) {
  const boundaries = [0];
  for (const mark of sentenceBoundaries(text, lang)) {
    let boundary = mark;
    const insideToken =
      boundary > 0 &&
      boundary < text.length &&
      text[boundary - 1] !== ' ' &&
      text[boundary - 1] !== '\n' &&
      text[boundary] !== ' ' &&
      text[boundary] !== '\n';
    if (insideToken) {
      while (boundary < text.length && text[boundary] !== ' ') boundary += 1;
    }
    if (boundary > boundaries[boundaries.length - 1]) boundaries.push(boundary);
  }
  if (boundaries[boundaries.length - 1] < text.length) boundaries.push(text.length);
  const pieces = [];
  for (let i = 0; i < boundaries.length - 1; i += 1) {
    const piece = text.slice(boundaries[i], boundaries[i + 1]).trim();
    if (piece) pieces.push(piece);
  }
  return pieces;
}

/**
 * Clause punctuation where a long sentence may breathe. A comma, a colon or a
 * dash is a natural pause: cutting there is not heard as a broken sentence.
 */
const CLAUSE_MARK = /[;:,…»]| [-–] |\u2014/g;

/** Offset just after the last clause mark inside `limit`, or -1. */
function lastClauseCut(text, limit) {
  const re = new RegExp(CLAUSE_MARK.source, 'g');
  let best = -1;
  let match;
  while ((match = re.exec(text)) !== null) {
    const end = match.index + match[0].length;
    if (end > limit) break;
    // Only a mark followed by a space is a real clause boundary. Cutting after a
    // comma welded inside a token ("Katz,Mair", from the `\u00b7` reference
    // separator) would split one DOM word into two and shift the highlight.
    if (end < text.length && text[end] !== ' ') continue;
    // Keep the head long enough to be natural: a cut at the very start of the
    // sentence is worse than a cut at a space.
    if (end >= limit * 0.5) best = end;
  }
  return best;
}

/**
 * Bound one sentence to `maxLength`. A reference list with no final punctuation
 * used to become a single 200..2600 character utterance; the browser speech
 * pipeline then truncated it silently and the tail was never heard. Splitting
 * only on spaces keeps the token count, and therefore the word mapping, exact.
 *
 * The cut now prefers a CLAUSE boundary (comma, colon, dash) over an arbitrary
 * space. Cutting at a space made the reader stop mid-sentence and resume at the
 * start of the next one, with an unnatural cadence and a tone reset at every
 * boundary (measured 2026-10-19: `...Personne` then `ne vous a demande.`).
 *
 * A single token longer than `maxLength` (a bare URL or DOI) is kept whole:
 * cutting it would turn one DOM word into two spoken words and shift every
 * highlight after it. That rare case is the only one allowed to exceed the bound.
 */
function splitOversized(piece, maxLength) {
  if (piece.length <= maxLength) return [piece];
  const parts = [];
  let rest = piece;
  while (rest.length > maxLength) {
    let cut = lastClauseCut(rest, maxLength);
    if (cut <= 0) cut = rest.lastIndexOf(' ', maxLength);
    if (cut <= 0) {
      parts.push(rest);
      return parts;
    }
    const head = rest.slice(0, cut).trim();
    if (head) parts.push(head);
    rest = rest.slice(cut).trim();
  }
  if (rest) parts.push(rest);
  return parts;
}

/** Count tokens with the same rule the DOM map uses. */
export function countSpeechWords(text) {
  let count = 0;
  const re = new RegExp(WORD_PATTERN.source, 'g');
  while (re.exec(text) !== null) count += 1;
  return count;
}

/**
 * Split text into sentence-sized chunks and record each chunk's first word
 * index, so an `onboundary` character index maps to a global word index without
 * depending on whitespace.
 */
export function splitIntoSpeechChunksWithWordIndex(text, maxLength = DEFAULT_MAX_CHUNK_LENGTH, lang) {
  const normalized = normalizeForSpeech(text);
  if (!normalized) return [];
  const sentences = splitIntoSentences(normalized, lang);
  const chunks = [];
  let current = '';
  let currentFirst = 0;
  let wordCursor = 0;
  for (const sentence of sentences) {
    const pieces =
      sentence.length <= MAX_SENTENCE_LENGTH ? [sentence] : splitOversized(sentence, maxLength);
    for (const piece of pieces) {
      const words = countSpeechWords(piece);
      if (current && current.length + piece.length + 1 > maxLength) {
        chunks.push({ text: current, firstWordIndex: currentFirst });
        current = piece;
        currentFirst = wordCursor;
      } else if (current) {
        current = `${current} ${piece}`;
      } else {
        current = piece;
        currentFirst = wordCursor;
      }
      wordCursor += words;
    }
  }
  if (current) chunks.push({ text: current, firstWordIndex: currentFirst });
  // Never emit a degenerate fragment: a lone "»", a page range ("p. 419-439,")
  // or "couple. La". Sent to the speech engine, such a fragment produced an
  // empty synthesis (HTTP 500 in the warm server) and an unnatural pause
  // (measured 2026-10-19). Merge it into the previous chunk, whose word indices
  // already cover it.
  const merged = [];
  for (const chunk of chunks) {
    // A fragment with no letter, or shorter than MIN_SPEECH_CHUNK, can never be
    // spoken well (Piper answers "empty synthesis" for "«" or "p. 419-439,").
    // Merge it into the previous chunk instead of dropping it, so no token of
    // the DOM word map is lost.
    const previous = merged[merged.length - 1];
    const degenerate =
      !/[A-Za-z\u00c0-\u024f0-9]/.test(chunk.text) || chunk.text.length < MIN_SPEECH_CHUNK;
    if (
      previous &&
      degenerate &&
      previous.text.length + chunk.text.length + 1 <= maxLength + 80
    ) {
      previous.text = `${previous.text} ${chunk.text}`;
      continue;
    }
    merged.push({ ...chunk });
  }
  // A degenerate FIRST chunk has no predecessor: merge it into the next one.
  if (
    merged.length > 1 &&
    (!/[A-Za-z\u00c0-\u024f0-9]/.test(merged[0].text) || merged[0].text.length < MIN_SPEECH_CHUNK)
  ) {
    const [first] = merged.splice(0, 1);
    merged[0].text = `${first.text} ${merged[0].text}`;
  }
  return merged;
}

export function splitIntoSpeechChunks(text, maxLength = DEFAULT_MAX_CHUNK_LENGTH, lang) {
  return splitIntoSpeechChunksWithWordIndex(text, maxLength, lang).map((chunk) => chunk.text);
}

/** Slice a chunk's text so speech starts at its `skip`-th token. */
export function sliceFromWord(text, skip) {
  if (skip <= 0) return text;
  const re = new RegExp(WORD_PATTERN.source, 'g');
  let match;
  let seen = 0;
  while ((match = re.exec(text)) !== null) {
    if (seen === skip) return text.slice(match.index);
    seen += 1;
  }
  return text;
}

/**
 * Collect every spoken word in `root`, in document order, with the range that
 * covers it. Text inside script/style, `aria-hidden` or `[data-audio-skip]`
 * nodes is ignored.
 */
export function collectAudioWords(root) {
  const parts = [];
  const words = [];
  if (!root || typeof document === 'undefined') return { words, text: '' };
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const value = node.nodeValue;
      if (!value || !value.trim()) return NodeFilter.FILTER_REJECT;
      const parent = node.parentElement;
      if (
        parent &&
        parent.closest('script, style, [aria-hidden="true"], [data-audio-skip], [data-testid="blog-audio-player"]')
      ) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  let node = walker.nextNode();
  let previousBlock = null;
  while (node) {
    const value = node.nodeValue || '';
    // Keep a paragraph break in the text so the chunker can treat it as a hard
    // boundary. Without it, two blocks merged into one whitespace run and a cut
    // could orphan the next paragraph's first word (reported 2026-10-19).
    const block = node.parentElement ? node.parentElement.closest(BLOCK_SELECTOR) : null;
    if (previousBlock !== null && block !== previousBlock) parts.push('\n');
    previousBlock = block;
    parts.push(value);
    const re = new RegExp(WORD_PATTERN.source, 'g');
    let match;
    while ((match = re.exec(value)) !== null) {
      const range = document.createRange();
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      words.push({ text: match[0], range });
    }
    node = walker.nextNode();
  }
  return { words, text: parts.join(' ') };
}

/** Word index whose range contains the given caret (text node + offset), or -1. */
export function wordIndexAtCaret(words, node, offset) {
  if (!node) return -1;
  for (let i = 0; i < words.length; i += 1) {
    const { startContainer, startOffset, endContainer, endOffset } = words[i].range;
    if (startContainer === node && endContainer === node) {
      if (offset >= startOffset && offset <= endOffset) return i;
    } else if (startContainer === node && offset >= startOffset) {
      return i;
    }
  }
  return -1;
}

/** Word index under a viewport point, or -1. */
export function wordIndexAtPoint(words, x, y) {
  const doc = document;
  if (typeof doc.caretPositionFromPoint === 'function') {
    const position = doc.caretPositionFromPoint(x, y);
    if (position) {
      const caret = wordIndexAtCaret(words, position.offsetNode, position.offset);
      if (caret >= 0) return caret;
    }
  }
  if (typeof doc.caretRangeFromPoint === 'function') {
    const range = doc.caretRangeFromPoint(x, y);
    if (range) {
      const caret = wordIndexAtCaret(words, range.startContainer, range.startOffset);
      if (caret >= 0) return caret;
    }
  }
  for (let i = 0; i < words.length; i += 1) {
    const rect = words[i].range.getBoundingClientRect();
    if (rect.width > 0 && x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
      return i;
    }
  }
  return -1;
}

/**
 * Default speech backend: the browser Web Speech API.
 *
 * The engine does not speak by itself; it asks a backend to speak ONE chunk and
 * the backend answers through three callbacks. That seam is what lets a host
 * replace a mechanical platform voice (espeak-ng on Linux, which is the voice
 * speech-dispatcher gives every browser there) with a local neural voice, without
 * duplicating the chunk map, the highlight, the follow-scroll or the position.
 *
 * Contract:
 *  - `speak(request)` starts one chunk; it calls `request.onStart()` when audio
 *    really begins, `request.onBoundary(wordsSpoken)` when the platform reports a
 *    boundary, and EXACTLY ONE of `request.onDone()` (audio over) or nothing
 *    (cancelled).
 *  - `cancel()` stops immediately and must NOT call `onDone`.
 *  - `pause()` / `resume()` are optional and may be no-ops.
 */
export class SystemSpeaker {
  /** @param {import('./narration-core').NarrationEngine} engine */
  constructor(engine) {
    this.engine = engine;
    /** @type {ReturnType<typeof setTimeout>|null} */
    this.timer = null;
    this.speaking = false;
  }

  _synth() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
  }

  /** Cancel the pending duration gate / watchdog. */
  clearTimers() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  cancel() {
    this.clearTimers();
    const synth = this._synth();
    if (synth) synth.cancel();
  }

  pause() {
    const synth = this._synth();
    if (synth) synth.pause();
  }

  resume() {
    const synth = this._synth();
    if (synth) synth.resume();
  }

  /**
   * Wait until the engine is really silent before chaining. `onend` can arrive
   * while the audio still plays (measured 2026-10-19); `speechSynthesis.speaking`
   * stayed true for the whole utterance and cleared at the true end. Polling it
   * keeps the next chunk from cancelling the current one. A hard cap stops a
   * stuck flag from stalling the reader forever.
   */
  _waitForSilence(done) {
    const synth = this._synth();
    const maxTicks = Math.ceil(SPEAKING_POLL_MAX_MS / SPEAKING_POLL_MS);
    let ticks = 0;
    this.clearTimers();
    const tick = () => {
      ticks += 1;
      if (!synth || !synth.speaking || ticks >= maxTicks) {
        done();
        return;
      }
      this.timer = setTimeout(tick, SPEAKING_POLL_MS);
    };
    this.timer = setTimeout(tick, SPEAKING_POLL_MS);
  }

  /** @param {import('./narration-core').NarrationRequest} request */
  speak(request) {
    const synth = this._synth();
    if (!synth) return;
    const expected = estimateSpeechMs(request.text, request.rate);
    let done = false;
    let finishing = false;
    const commit = () => {
      if (done) return;
      done = true;
      this.speaking = false;
      this.clearTimers();
      request.onDone();
    };
    // Chain only on real silence. Firefox can deliver `onend` while the audio
    // is still playing; speaking the next chunk then made speech-dispatcher
    // cancel the current one, so long segments were never heard.
    const finish = () => {
      if (done || finishing) return;
      if (synth.speaking) {
        finishing = true;
        this._waitForSilence(() => {
          finishing = false;
          // The poll already waited for silence or hit its cap: chain now.
          // Calling `finish()` again would re-enter the poll forever when the
          // flag stays stuck true.
          commit();
        });
        return;
      }
      commit();
    };
    const utterance = new SpeechSynthesisUtterance(request.text);
    utterance.lang = request.lang;
    utterance.rate = request.rate;
    if (typeof request.pitch === 'number') utterance.pitch = request.pitch;
    if (typeof request.volume === 'number') utterance.volume = request.volume;
    if (request.voice) {
      utterance.voice = request.voice;
      // Do NOT copy voice.lang into utterance.lang. Firefox can report the same
      // language tag (en-US) for every speech-dispatcher voice; on the host that
      // tag decides which Piper model is loaded, so a French voice was read by
      // the English model (measured 2026-10-19: lang=en-US with
      // voice=fr_FR-siwis-medium). The page language is the stable signal, and
      // the voice selector is already filtered by it.
    }
    utterance.onstart = () => {
      this.speaking = true;
      request.onStart();
    };
    utterance.onboundary = (event) => {
      if (event.name && event.name !== 'word') return;
      if (request.onBoundary) {
        request.onBoundary(countSpeechWords(request.text.slice(0, event.charIndex)));
      }
    };
    utterance.onend = finish;
    utterance.onerror = (event) => {
      if (event.error === 'interrupted' || event.error === 'canceled') return;
      finish();
    };
    this.clearTimers();
    // Watchdog: never stall if the browser emits neither `end` nor `error`.
    this.timer = setTimeout(commit, expected * 2 + ADVANCE_WATCHDOG_MS);
    synth.speak(utterance);
  }
}

function highlighter() {
  if (typeof window === 'undefined') return null;
  const css = window.CSS;
  const HighlightCtor = window.Highlight;
  return css && css.highlights && HighlightCtor ? { css, HighlightCtor } : null;
}

/**
 * Differently-typed inputs, one behaviour. The consumer supplies getters and
 * callbacks; the engine never touches the UI or storage on its own beyond the
 * optional position helpers.
 */
export class NarrationEngine {
  /**
   * @param {object} options
   * @param {() => (Element|null)} options.getRoot
   * @param {() => string} [options.getFallbackText]
   * @param {() => string} [options.getLang]
   * @param {() => (SpeechSynthesisVoice|null)} [options.getVoice]
   * @param {() => number} [options.getRate]
   * @param {() => number} [options.getPitch]
   * @param {() => number} [options.getVolume]
   * @param {() => boolean} [options.isFollow]
   * @param {() => boolean} [options.isLineFocus]
   * @param {() => boolean} [options.shouldStopAfterChunk]
   * @param {() => string} [options.getPositionKey]
   * @param {(mode: "idle"|"playing"|"paused") => void} [options.onMode]
   * @param {(index: number, total: number) => void} [options.onProgress]
   * @param {string} [options.highlightName]
   */
  constructor(options) {
    this.options = options || {};
    this.words = [];
    this.chunks = [];
    this.paragraphStarts = [];
    this.mode = 'idle';
    this.index = 0;
    this.wordOffset = 0;
    this.finished = false;
    this.currentBlock = null;
    // Monotonic epoch. Every `cancel()` (play/restart, pause, speakText, destroy)
    // bumps it, and every utterance handler ignores events from a stale epoch.
    // Without this, Firefox still fires `onend` for a cancelled utterance: the
    // stale handler chained `index + 1` while the new chain also advanced, so two
    // chains interleaved and the reader skipped and repeated whole passages
    // (measured 2026-10-19: 143 chunks in 48 s, with repeated sentences and
    // BrokenPipeError on the Piper server as speech-dispatcher cancelled the
    // requests still in flight).
    this.generation = 0;
    /** Pending duration-gate / watchdog timer for the current utterance. */
    this._advanceTimer = null;
    /** Key of the DOM map currently built, so `play()` does not rebuild it. */
    this._buildKey = null;
    this.highlightName = this.options.highlightName || DEFAULT_HIGHLIGHT_NAME;
    /** Default backend: the browser speech engine. */
    this.systemSpeaker = new SystemSpeaker(this);
    this.supported = Boolean(
      (typeof window !== 'undefined' && 'speechSynthesis' in window) || this.options.getSpeaker,
    );
  }

  get total() {
    return this.chunks.length;
  }

  _synth() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
  }

  /**
   * Backend that will actually speak: the host-provided one when it exists (a
   * local neural voice), otherwise the browser speech engine.
   * @returns {{speak: Function, cancel: Function, clearTimers?: Function, pause?: Function, resume?: Function, prefetch?: Function}|null}
   */
  _speaker() {
    const custom = this.options.getSpeaker ? this.options.getSpeaker() : null;
    if (custom) return custom;
    return this._synth() ? this.systemSpeaker : null;
  }

  _setMode(mode) {
    this.mode = mode;
    if (this.options.onMode) this.options.onMode(mode);
  }

  _lang() {
    return this.options.getLang ? this.options.getLang() : 'fr';
  }

  _rate() {
    return this.options.getRate ? this.options.getRate() : 1;
  }

  _voice() {
    return this.options.getVoice ? this.options.getVoice() : null;
  }

  _clearHighlight() {
    const painter = highlighter();
    if (painter) painter.css.highlights.delete(this.highlightName);
  }

  /** Cancel any pending duration-gate or watchdog timer in the active backend. */
  _clearAdvanceTimer() {
    const speaker = this.options.getSpeaker ? this.options.getSpeaker() : null;
    if (speaker && speaker.clearTimers) speaker.clearTimers();
    if (this.systemSpeaker) this.systemSpeaker.clearTimers();
  }

  _paint(from, to) {
    const painter = highlighter();
    if (!painter || !this.words.length || from < 0 || from >= this.words.length) {
      this._clearHighlight();
      return;
    }
    const last = Math.min(Math.max(to, from), this.words.length - 1);
    const range = document.createRange();
    range.setStart(this.words[from].range.startContainer, this.words[from].range.startOffset);
    range.setEnd(this.words[last].range.endContainer, this.words[last].range.endOffset);
    painter.css.highlights.set(this.highlightName, new painter.HighlightCtor(range));

    if (this.options.isLineFocus && this.options.isLineFocus()) {
      const anchor = this.words[from].range.startContainer.parentElement;
      const block = anchor ? anchor.closest(BLOCK_SELECTOR) : null;
      if (block !== this.currentBlock) {
        if (this.currentBlock) this.currentBlock.classList.remove('nf-audio-current');
        if (block) block.classList.add('nf-audio-current');
        this.currentBlock = block;
      }
    }

    if (this.options.isFollow && !this.options.isFollow()) return;
    if (typeof range.getBoundingClientRect !== 'function') return;
    const rect = range.getBoundingClientRect();
    const margin = window.innerHeight * 0.25;
    if (rect.top < margin || rect.bottom > window.innerHeight - margin) {
      const scrollAnchor = this.words[from].range.startContainer.parentElement;
      if (scrollAnchor && scrollAnchor.scrollIntoView) {
        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        scrollAnchor.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
      }
    }
  }

  /** Rebuild words, chunks and paragraph starts from the current root. */
  build(force = false) {
    const root = this.options.getRoot ? this.options.getRoot() : null;
    // Building the map creates one Range per word (measured 2026-10-19: 2 480
    // words for a 12-minute article). `play()` is called on every seek, speed
    // change and restart, so rebuilding each time allocated thousands of Ranges
    // per click. Rebuild only when the article or its language changes.
    const key = `${this._lang()}|${root ? root.textContent.length : -1}`;
    if (!force && this._buildKey === key && this.words.length && this.chunks.length) {
      return this.chunks.length;
    }
    this._buildKey = key;
    if (root) {
      const map = collectAudioWords(root);
      this.words = map.words;
      this.chunks = splitIntoSpeechChunksWithWordIndex(map.text, DEFAULT_MAX_CHUNK_LENGTH, this._lang());
    } else {
      this.words = [];
      this.chunks = splitIntoSpeechChunksWithWordIndex(
        this.options.getFallbackText ? this.options.getFallbackText() : '',
        DEFAULT_MAX_CHUNK_LENGTH,
        this._lang(),
      );
    }
    if (!this.words.length || !this.chunks.length) {
      this.words = [];
      this.chunks = splitIntoSpeechChunksWithWordIndex(
        this.options.getFallbackText ? this.options.getFallbackText() : '',
        DEFAULT_MAX_CHUNK_LENGTH,
        this._lang(),
      );
    }
    const starts = [];
    let previous = null;
    for (let i = 0; i < this.chunks.length; i += 1) {
      const word = this.words[this.chunks[i].firstWordIndex];
      const block = word ? word.range.startContainer.parentElement?.closest(BLOCK_SELECTOR) || null : null;
      if (block && block !== previous) {
        starts.push(i);
        previous = block;
      }
    }
    this.paragraphStarts = starts.length ? starts : this.chunks.map((_, i) => i);
    if (this.options.onProgress) this.options.onProgress(this.index, this.chunks.length);
    return this.chunks.length;
  }

  /** Persist the current position when a key is configured. */
  persist() {
    const key = this.options.getPositionKey ? this.options.getPositionKey() : '';
    if (!key || typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem('nf-article-audio-positions');
      const map = raw ? JSON.parse(raw) : {};
      map[key] = { chunk: this.index, word: this.wordOffset };
      window.localStorage.setItem('nf-article-audio-positions', JSON.stringify(map));
    } catch {
      /* private mode: position is simply not remembered */
    }
  }

  /** Load the stored position for the current key. */
  restore() {
    const key = this.options.getPositionKey ? this.options.getPositionKey() : '';
    if (!key || typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem('nf-article-audio-positions');
      const map = raw ? JSON.parse(raw) : {};
      const saved = map[key];
      if (saved && Number.isFinite(saved.chunk)) {
        this.index = Math.max(0, saved.chunk);
        this.wordOffset = Math.max(0, saved.word || 0);
      }
    } catch {
      /* ignore */
    }
  }

  /**
   * Speak one chunk. The next is chained from the utterance's end, but the end
   * is only trusted once the estimated duration has elapsed (see
   * `estimateSpeechMs`): an early `end` is delayed, it never truncates the audio.
   */
  _say(index, skip, restart) {
    const speaker = this._speaker();
    if (!speaker) return;
    if (index >= this.chunks.length) {
      this.finished = true;
      this._setMode('idle');
      this._clearHighlight();
      this.persist();
      return;
    }
    const spoken = sliceFromWord(this.chunks[index].text, skip);
    // A degenerate utterance (no letter) makes the host answer "empty synthesis"
    // and stalls; skip it. Its words stay mapped, so the highlight is unaffected.
    if (!/[A-Za-z\u00c0-\u024f0-9]/.test(spoken)) {
      this._say(index + 1, 0, false);
      return;
    }
    const baseWord = this.chunks[index].firstWordIndex + skip;
    const generation = this.generation;
    let advanced = false;
    const done = () => {
      if (advanced || generation !== this.generation) return;
      advanced = true;
      this._advance(index);
    };
    /** @type {import('./narration-core').NarrationRequest} */
    const request = {
      text: spoken,
      lang: this._lang() === 'en' ? 'en-CA' : 'fr-CA',
      rate: this._rate(),
      pitch: this.options.getPitch ? this.options.getPitch() : 1,
      volume: this.options.getVolume ? this.options.getVolume() : 1,
      voice: this._voice(),
      onStart: () => {
        if (generation !== this.generation) return;
        this.index = index;
        this.wordOffset = skip;
        if (this.options.onProgress) this.options.onProgress(index, this.chunks.length);
        const next = this.chunks[index + 1] ? this.chunks[index + 1].firstWordIndex : this.words.length;
        this._paint(baseWord, next - 1);
        // Synthesizing the next chunk now removes the silence between sentences
        // on a backend that synthesizes locally (measured: 1.1 s per 6.6 s of
        // audio). A backend without `prefetch` ignores this.
        this._prefetchAhead(index);
      },
      onBoundary: (wordsSoFar) => {
        if (generation !== this.generation) return;
        this.wordOffset = skip + wordsSoFar;
        this._paint(baseWord + wordsSoFar, baseWord + wordsSoFar);
      },
      onDone: done,
    };
    if (restart) {
      speaker.cancel();
      window.setTimeout(() => {
        if (this.mode !== 'playing' || generation !== this.generation) return;
        // `resume()` when the synthesizer is NOT paused is a known source of
        // stalls on Firefox/Linux; `cancel()` already returns it to idle.
        const synth = this._synth();
        if (speaker.resume && synth && synth.paused) speaker.resume();
        speaker.speak(request);
      }, 0);
    } else {
      speaker.speak(request);
    }
  }

  /** Speak the chunk after `index` ahead of time, when the backend can. */
  _prefetchAhead(index) {
    const speaker = this._speaker();
    if (!speaker || !speaker.prefetch) return;
    const next = this.chunks[index + 1];
    if (!next) return;
    speaker.prefetch(next.text, this._rate());
  }

  /** The chunk is over: stop for the sleep timer, or speak the next one. */
  _advance(index) {
    this._clearAdvanceTimer();
    if (this.options.shouldStopAfterChunk && this.options.shouldStopAfterChunk()) {
      this.pause();
      return;
    }
    if (this.mode === 'playing') this._say(index + 1, 0, false);
    else this.persist();
  }
  /** Start or restart narration, optionally at a chunk/word. */
  play(index, skip) {
    if (!this._speaker()) return;
    this.build();
    if (!this.chunks.length) return;
    const target = Math.max(0, Math.min(Number.isFinite(index) ? index : this.index, this.chunks.length - 1));
    // New epoch: any utterance still in flight is now stale, even if the browser
    // fires its `onend` after the `cancel()` below.
    this.generation += 1;
    this._clearAdvanceTimer();
    this._setMode('playing');
    this.finished = false;
    this._clearHighlight();
    this._say(target, Math.max(0, skip || 0), true);
  }

  /** Resume, or start from the remembered position. */
  toggle() {
    if (!this._speaker()) return;
    if (this.mode === 'playing') {
      this.pause();
      return;
    }
    this.play(this.index, this.wordOffset);
  }

  /** Stop and remember the position. */
  pause() {
    const speaker = this._speaker();
    if (speaker) speaker.cancel();
    this.generation += 1;
    this._clearAdvanceTimer();
    this._setMode('paused');
    this._clearHighlight();
    this.persist();
  }

  skip(delta) {
    if (!this.chunks.length) this.build();
    if (!this.chunks.length) return;
    this.play(Math.max(0, Math.min(this.index + delta, this.chunks.length - 1)), 0);
  }

  restart() {
    this.play(0, 0);
  }

  /** Move without starting playback (used by a seek control while idle). */
  seek(index) {
    if (!this.chunks.length) this.build();
    if (!this.chunks.length) return;
    const target = Math.max(0, Math.min(index, this.chunks.length - 1));
    if (this.mode === 'idle') {
      this.index = target;
      this.wordOffset = 0;
      if (this.options.onProgress) this.options.onProgress(target, this.chunks.length);
      this._paint(this.chunks[target].firstWordIndex, this.chunks[target].firstWordIndex);
      return;
    }
    this.play(target, 0);
  }

  jumpParagraph(direction) {
    if (!this.chunks.length) this.build();
    const starts = this.paragraphStarts.length ? this.paragraphStarts : this.chunks.map((_, i) => i);
    if (direction < 0) {
      const previous = [...starts].reverse().find((start) => start < this.index);
      this.seek(previous === undefined ? 0 : previous);
    } else {
      const next = starts.find((start) => start > this.index);
      if (next !== undefined) this.seek(next);
    }
  }

  /** Find the chunk that contains a global word index. */
  chunkForWord(wordIndex) {
    let chunk = 0;
    for (let i = 0; i < this.chunks.length; i += 1) {
      if (this.chunks[i].firstWordIndex <= wordIndex) chunk = i;
      else break;
    }
    return chunk;
  }

  /** Start narration at a global word index (click-to-read). */
  playFromWord(wordIndex) {
    if (!this.words.length) this.build();
    if (!this.words.length) return;
    const chunk = this.chunkForWord(wordIndex);
    this.play(chunk, Math.max(0, wordIndex - this.chunks[chunk].firstWordIndex));
  }

  /** Read an arbitrary text once (selection, voice sample). */
  speakText(text) {
    const speaker = this._speaker();
    if (!speaker || !text) return;
    speaker.cancel();
    this.generation += 1;
    this._clearAdvanceTimer();
    this._clearHighlight();
    this._setMode('idle');
    const synth = this._synth();
    if (synth && synth.paused) synth.resume();
    speaker.speak({
      text,
      lang: this._lang() === 'en' ? 'en-CA' : 'fr-CA',
      rate: this._rate(),
      pitch: this.options.getPitch ? this.options.getPitch() : 1,
      volume: this.options.getVolume ? this.options.getVolume() : 1,
      voice: this._voice(),
      onStart: () => {},
      onBoundary: () => {},
      onDone: () => {},
    });
  }

  wordIndexAtPoint(x, y) {
    if (!this.words.length) this.build();
    return wordIndexAtPoint(this.words, x, y);
  }

  destroy() {
    const speaker = this._speaker();
    if (speaker) speaker.cancel();
    this.generation += 1;
    this._clearAdvanceTimer();
    this._clearHighlight();
    this.persist();
  }
}

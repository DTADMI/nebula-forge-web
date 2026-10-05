/**
 * Canonical plain-text extraction for narration.
 *
 * Narration is storage-free (browser speech synthesis): the article text is
 * converted to plain text on the server and handed to the client player, which
 * reads it aloud. There is no generation script and no stored audio file.
 */
export function markdownToPlainText(markdown: string | null | undefined): string {
  if (typeof markdown !== 'string' || !markdown.trim()) return '';
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s{0,3}>\s?/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+[.)]\s+/gm, '')
    .replace(/^\s*\|.*\|\s*$/gm, ' ')
    .replace(/^\s*[-*_]{3,}\s*$/gm, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Split narration text into sentence-sized chunks. The Web Speech API can
 * truncate very long utterances in some browsers, and chunking also gives a
 * usable progress indicator and per-chunk navigation.
 */
export interface SpeechChunk {
  text: string;
  /** Index of this chunk's first token in the whole text (same `\S+` rule). */
  firstWordIndex: number;
}

const WORD_PATTERN = /\S+/g;

/** Count tokens with the same rule `collectAudioWords` uses to build ranges. */
export function countSpeechWords(text: string): number {
  let count = 0;
  const re = new RegExp(WORD_PATTERN.source, 'g');
  while (re.exec(text) !== null) count += 1;
  return count;
}

/**
 * Chunk narration text, tracking the index of each chunk's first word. This is
 * what lets a `SpeechSynthesisUtterance` boundary event (a character index) be
 * mapped to a word range in the article DOM without depending on whitespace.
 */
export function splitIntoSpeechChunksWithWordIndex(text: string, maxLength = 240): SpeechChunk[] {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized) return [];
  const sentences = normalized.match(/[^.!?]+[.!?]+|\S[^.!?]*$/g) ?? [normalized];
  const chunks: SpeechChunk[] = [];
  let current = '';
  let currentFirst = 0;
  let wordCursor = 0;
  for (const sentence of sentences) {
    const piece = sentence.trim();
    if (!piece) continue;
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
  if (current) chunks.push({ text: current, firstWordIndex: currentFirst });
  return chunks;
}

export function splitIntoSpeechChunks(text: string, maxLength = 240): string[] {
  return splitIntoSpeechChunksWithWordIndex(text, maxLength).map((chunk) => chunk.text);
}

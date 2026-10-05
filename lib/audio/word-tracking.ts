/**
 * Word-level tracking for narration (NF-AUDIO-001).
 *
 * The browser speech engine reads the article text, and `onboundary` reports a
 * character index. To highlight the spoken word *in the rendered article* and
 * to let a reader click a word to resume from there, we need a map from word
 * order to a DOM `Range`. This module builds that map from any container and
 * resolves a click or caret position back to a word index.
 *
 * Storage-free by design: nothing is persisted, nothing is sent anywhere.
 */

export interface AudioWord {
  /** The spoken token, exactly the `\S+` slice of its text node. */
  text: string;
  /** The DOM range covering the token. */
  range: Range;
}

export interface AudioWordMap {
  words: AudioWord[];
  /** Full text of the container, tokens separated by a space, for chunking. */
  text: string;
}

const WORD_PATTERN = /\S+/g;

/**
 * Collect every spoken word in `root`, in document order, with the range that
 * covers it. Text inside script/style, `aria-hidden` or `[data-audio-skip]`
 * nodes is ignored so the narration never reads controls or hidden copy.
 */
export function collectAudioWords(root: Element): AudioWordMap {
  const parts: string[] = [];
  const words: AudioWord[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const value = node.nodeValue;
      if (!value || !value.trim()) return NodeFilter.FILTER_REJECT;
      const parent = (node as Text).parentElement;
      if (
        parent &&
        parent.closest('script, style, [aria-hidden="true"], [data-audio-skip], [data-testid="blog-audio-player"]')
      ) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  let node = walker.nextNode() as Text | null;
  while (node) {
    const value = node.nodeValue ?? '';
    parts.push(value);
    const re = new RegExp(WORD_PATTERN.source, 'g');
    let match: RegExpExecArray | null;
    while ((match = re.exec(value)) !== null) {
      const range = document.createRange();
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      words.push({ text: match[0], range });
    }
    node = walker.nextNode() as Text | null;
  }

  return { words, text: parts.join(' ') };
}

/** Word index whose range contains the given caret (text node + offset), or -1. */
export function wordIndexAtCaret(words: AudioWord[], node: Node | null, offset: number): number {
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

/**
 * Word index under a viewport point, using the browser caret API when present.
 * Falls back to testing the rendered rectangles so the feature still works
 * where `caretPositionFromPoint` is unavailable.
 */
export function wordIndexAtPoint(words: AudioWord[], x: number, y: number): number {
  const doc = document as Document & {
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null;
    caretRangeFromPoint?: (x: number, y: number) => Range | null;
  };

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

/** Slice a chunk's text so speech starts at its `skip`-th token. */
export function sliceFromWord(text: string, skip: number): string {
  if (skip <= 0) return text;
  const re = new RegExp(WORD_PATTERN.source, 'g');
  let match: RegExpExecArray | null;
  let seen = 0;
  while ((match = re.exec(text)) !== null) {
    if (seen === skip) return text.slice(match.index);
    seen += 1;
  }
  return text;
}

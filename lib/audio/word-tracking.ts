/**
 * Word-level tracking for narration. The implementation now lives in the shared
 * framework-agnostic engine (`narration-core.js`); this module keeps the public
 * import path used across the app and the tests.
 */
export { collectAudioWords, sliceFromWord, wordIndexAtCaret, wordIndexAtPoint } from './narration-core';
export type { AudioWord, AudioWordMap } from './narration-core';

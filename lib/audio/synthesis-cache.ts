/**
 * Persistent cache for locally synthesized speech (NF-AUDIO-002).
 *
 * WHY THIS EXISTS
 * The neural voice synthesizes about 1.1 s of compute for 6.6 s of audio
 * (measured 2026-11-09). Without a cache, listening to the same note again, or
 * going back a sentence, pays that cost every time. VoxForge solved the same
 * problem on its side with an LRU keyed by engine + voice + rate + text; the web
 * player had none, so a re-read re-synthesized everything.
 *
 * WHAT IS STORED, AND WHAT IS NOT
 * Only the WAV bytes of a chunk, in the Cache API, keyed by model + rate + text.
 * No text of the article is stored as such (the key carries a 32-bit hash and the
 * length, not the sentence), nothing leaves the device, and clearing the site's
 * storage removes all of it. The cache is bounded (entries and quota), because an
 * unbounded cache is a slow disk leak.
 */

/** One versioned cache, so a format change can never replay stale audio. */
export const SYNTH_CACHE_NAME = 'nf-neural-voice-audio-v1';

/**
 * A 12-minute note is ~58 chunks of ~400 KB; 240 entries is roughly four notes,
 * about 100 MB. Beyond that, re-synthesizing is cheaper than holding the disk.
 */
export const DEFAULT_MAX_ENTRIES = 240;

/** Stop writing above this share of the storage quota (readers may be full). */
const QUOTA_CEILING = 0.85;

/**
 * FNV-1a, 32 bits, hex. A cryptographic hash would be nicer, but `crypto.subtle`
 * is asynchronous and unavailable outside a secure context; this key is not a
 * security boundary, it only has to be stable and collision-poor for the few
 * thousand sentences a reader hears.
 */
export function hashText(text: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

export interface ChunkKeyParts {
  /** Model id, so two voices never share an entry. */
  model: string;
  /** Speaking rate; the inverse of Piper's length scale. */
  rate: number;
  text: string;
}

/**
 * Cache-API key for one chunk. The rate is normalised to two decimals so that
 * `1` and `1.0000001` are the same entry, and the length is part of the key so a
 * hash collision would still have to match the sentence length.
 */
export function chunkCacheKey(parts: ChunkKeyParts): string {
  const rate = Number.isFinite(parts.rate) ? Math.round(parts.rate * 100) / 100 : 1;
  return `/audio-voices/__synth__/${encodeURIComponent(parts.model)}/${rate}/${hashText(parts.text)}-${parts.text.length}`;
}

export function synthesisCacheAvailable(): boolean {
  return typeof caches !== 'undefined';
}

/** Bytes of audio need room; a nearly full device keeps working, uncached. */
async function hasRoom(): Promise<boolean> {
  try {
    const estimate = await navigator.storage?.estimate?.();
    if (!estimate || !estimate.quota) return true;
    return (estimate.usage ?? 0) / estimate.quota < QUOTA_CEILING;
  } catch {
    return true;
  }
}

export async function readSynthChunk(key: string): Promise<ArrayBuffer | null> {
  if (!synthesisCacheAvailable()) return null;
  try {
    const cache = await caches.open(SYNTH_CACHE_NAME);
    const hit = await cache.match(key);
    return hit ? await hit.arrayBuffer() : null;
  } catch {
    return null;
  }
}

/** Keep the cache bounded by dropping the oldest entries. Returns how many went. */
export async function pruneSynthCache(maxEntries = DEFAULT_MAX_ENTRIES): Promise<number> {
  if (!synthesisCacheAvailable()) return 0;
  try {
    const cache = await caches.open(SYNTH_CACHE_NAME);
    const keys = await cache.keys();
    if (keys.length <= maxEntries) return 0;
    const excess = keys.slice(0, keys.length - maxEntries);
    for (const request of excess) await cache.delete(request);
    return excess.length;
  } catch {
    return 0;
  }
}

export async function writeSynthChunk(key: string, wav: ArrayBuffer): Promise<boolean> {
  if (!synthesisCacheAvailable()) return false;
  if (!(await hasRoom())) return false;
  try {
    const cache = await caches.open(SYNTH_CACHE_NAME);
    // A fresh Response owns its own copy: the caller keeps its buffer to play it.
    await cache.put(key, new Response(wav.slice(0), { headers: { 'content-type': 'audio/wav' } }));
    await pruneSynthCache();
    return true;
  } catch {
    // Private mode or a hard quota: the chunk still plays, it is just not stored.
    return false;
  }
}

/** How many chunks are stored, so the reader can see what we keep (and clear it). */
export async function countSynthChunks(): Promise<number> {
  if (!synthesisCacheAvailable()) return 0;
  try {
    const cache = await caches.open(SYNTH_CACHE_NAME);
    return (await cache.keys()).length;
  } catch {
    return 0;
  }
}

/** Remove every synthesized chunk (used by the privacy/debug path). */
export async function clearSynthCache(): Promise<void> {
  if (!synthesisCacheAvailable()) return;
  try {
    await caches.delete(SYNTH_CACHE_NAME);
  } catch {
    // Nothing to clear.
  }
}

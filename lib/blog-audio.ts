import { BLOG_AUDIO, type BlogAudioEntry } from "./blog-audio.generated";

/**
 * Returns the pre-generated narration for a blog note, if one exists.
 * When it returns null, the reader still gets audio through the browser's
 * speech synthesis (see `components/blog/blog-audio-player.tsx`).
 */
export function getBlogAudio(slug: string, lang: "fr" | "en"): BlogAudioEntry | null {
  return BLOG_AUDIO[`${slug}:${lang}`] ?? null;
}

import { ImageResponse } from "next/og";

import { getBlogPost } from "@/lib/data";

/**
 * Dynamic Open Graph image for a blog note.
 *
 * Why: the article page overrode the layout metadata with title/description
 * only, so a pasted link unfurled as a bare URL (no thumbnail). A per-article
 * image is what social crawlers (WhatsApp, Signal, Telegram, Discord, Slack,
 * LinkedIn, X) need to build a card. Next.js wires this file convention to
 * `og:image` and `twitter:image` automatically - no metadata duplication.
 */
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Nebula Forge - note de blog";

export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPost(slug);

  const title = post?.title ?? "Nebula Forge";
  const category = post?.category ?? "Note";  // Long titles must still fit the card: clamp to a readable length.
  const shown = title.length > 92 ? `${title.slice(0, 89)}...` : title;

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0b0b12",
          backgroundImage: "radial-gradient(circle at 12% 18%, #2a1b4d 0%, #0b0b12 58%)",
          padding: "72px",
          color: "#f5f3ff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              fontSize: 26,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: "#b9a6ff",
            }}
          >
            {category}
          </div>
        </div>

        <div style={{ display: "flex", fontSize: 62, fontWeight: 700, lineHeight: 1.15 }}>
          {shown}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 34, fontWeight: 700 }}>Nebula Forge</div>
            <div style={{ fontSize: 24, color: "#a1a1b5" }}>www.nebulaforge.ca/blog</div>
          </div>
          <div style={{ display: "flex", fontSize: 22, color: "#b9a6ff" }}>Analyse et critique</div>
        </div>
      </div>
    ),
    size,
  );
}

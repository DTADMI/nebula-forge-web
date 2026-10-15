import { ImageResponse } from "next/og";

/**
 * Site-wide Open Graph image.
 *
 * Why: without this file Next declares no `og:image`, so a pasted link shows a
 * bare URL with no thumbnail in WhatsApp, Signal, Telegram, Discord, Slack,
 * LinkedIn or X. Next wires this file convention to `og:image` and
 * `twitter:image` on every page automatically.
 */
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "nebula forge web - Nebula Forge Digital Studio - multi-project commercialization portfolio com...";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#07131f",
          backgroundImage: "radial-gradient(circle at 18% 16%, #123a52 0%, #07131f 60%)",
          padding: "72px",
          color: "#f7f7fb",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 26, letterSpacing: 4, color: "#6fd3ff" }}>
          NEBULA FORGE WEB
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", fontSize: 72, fontWeight: 700, lineHeight: 1.1 }}>
            Nebula Forge Digital Studio - multi-project commercialization portfolio com...
          </div>
          <div style={{ display: "flex", fontSize: 30, color: "#b9b9c7" }}>Analyse, outils et projets ouverts.</div>
        </div>
        <div style={{ display: "flex", fontSize: 24, color: "#6fd3ff" }}>nebulaforgeweb.ca</div>
      </div>
    ),
    size,
  );
}

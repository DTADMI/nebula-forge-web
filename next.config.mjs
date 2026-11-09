import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  agentRules: false,
  turbopack: {
    root: __dirname,
  },
  cacheComponents: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.nebulaforge.ca" },
      { protocol: "https", hostname: "questhunt.app" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
    unoptimized: process.env.NEXT_PUBLIC_UNOPTIMIZED_IMAGES === "1",
  },
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "date-fns",
    ],
    staleTimes: {
      dynamic: 30,
      static: 300,
    },
  },
  async headers() {
    const isDev = process.env.NODE_ENV !== "production";
    const csp = [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob: https://vercel.live https://*.vercel-scripts.com${isDev ? " 'unsafe-eval'" : ""}`,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com https://fonts.googleapis.com data: blob:",
      "img-src 'self' data: blob: https:",
      // The local neural voice (NF-AUDIO-002) synthesizes a WAV in the browser and
      // plays it from an object URL. Without an explicit `media-src`, the browser
      // falls back to `default-src 'self'` and refuses every blob: URL: the reader
      // then looks dead with a CSP error only visible in the console.
      "media-src 'self' blob:",
      "connect-src 'self' blob: https://vitals.vercel-insights.com https://*.vercel-insights.com",
      "frame-src 'self' https://vercel.live",
      "worker-src 'self' blob:",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'self'",
    ].join("; ");

    return [
      {
        // Voice models are content-addressed by the fetch script (verified by
        // SHA-256): they never change under the same name, so a year is safe.
        // Without this, every visit re-downloads 63 MB where the Cache API is
        // unavailable (measured in WebKit, 2026-11-09).
        source: "/audio-voices/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/:path*",
        headers: [
            { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          {
            key: "Content-Security-Policy",
            value: csp,
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=(), accelerometer=(), gyroscope=(), magnetometer=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;

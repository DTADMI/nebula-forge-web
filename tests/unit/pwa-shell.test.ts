import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const read = (relative: string) => fs.readFileSync(path.join(ROOT, relative), "utf8");

/**
 * Garde de la coquille PWA (decision P6-05 du 2026-11-30 : une PWA plutot
 * qu'un binaire Tauri). Les trois proprietes qui rendent l'installation
 * possible sont verifiees ici, parce qu'elles se perdent en silence.
 */
describe("coquille PWA", () => {
  it("le manifeste porte les icones installables, une portee et un mode autonome", () => {
    const manifest = JSON.parse(read("public/manifest.webmanifest")) as {
      scope?: string;
      display?: string;
      start_url?: string;
      icons: Array<{ sizes: string }>;
    };
    expect(manifest.display).toBe("standalone");
    expect(manifest.start_url).toBe("/");
    expect(manifest.scope).toBe("/");
    expect(manifest.icons.map((icon) => icon.sizes)).toEqual(
      expect.arrayContaining(["192x192", "512x512"]),
    );
  });

  it("le service worker ne met en cache que la meme origine", () => {
    const worker = read("public/sw.js");
    expect(worker).toContain("url.origin !== self.location.origin");
    expect(worker).toContain('request.mode === "navigate"');
    expect(worker).not.toContain("importScripts");
  });

  it("le service worker est enregistre par la coquille", () => {
    expect(read("app/layout.tsx")).toContain("ServiceWorkerRegistrar");
    expect(read("components/layout/service-worker-registrar.tsx")).toContain('"/sw.js"');
  });
});

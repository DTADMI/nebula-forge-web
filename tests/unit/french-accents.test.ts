import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

// Regression guard for the accent-stripping incident (2026-09-26).
// See scripts/check-french-accents.mjs and docs/technical/french-content-quality.md.

const SCRIPT = path.resolve("scripts/check-french-accents.mjs");

function runGuard(contentDir: string): { status: number; stdout: string; stderr: string } {
  try {
    const stdout = execFileSync(process.execPath, [SCRIPT], {
      encoding: "utf8",
      env: { ...process.env, NF_BLOG_CONTENT_DIR: contentDir },
    });
    return { status: 0, stdout, stderr: "" };
  } catch (error) {
    const err = error as { status?: number; stdout?: string; stderr?: string };
    return { status: err.status ?? 1, stdout: err.stdout ?? "", stderr: err.stderr ?? "" };
  }
}

function writeNote(dir: string, name: string, body: string): void {
  fs.writeFileSync(
    path.join(dir, name),
    `---\nid: ${name.replace(/\.md$/, "")}\ntitle: Titre\ndate: 2026-01-01\nslug: ${name.replace(/\.md$/, "")}\n---\n\n${body}\n`,
    "utf8"
  );
}

describe("check-french-accents guard", () => {
  it("fails on an unaccented French word", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nfw-accents-"));
    try {
      writeNote(dir, "corrupt.md", "Le mecanisme de la domination est ancien.");
      const result = runGuard(dir);
      expect(result.status).toBe(1);
      expect(result.stderr).toContain("mecanisme");
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it("does not flag the accented form (Unicode word boundary)", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nfw-accents-"));
    try {
      writeNote(dir, "clean.md", "La clé du mécanisme est l'île aux accents été.");
      const result = runGuard(dir);
      expect(result.status).toBe(0);
      expect(result.stdout).toContain("clean");
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it("fails on an unreplaced placeholder and on mojibake", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nfw-accents-"));
    try {
      writeNote(dir, "placeholder.md", "Les baisses d'imp{oo}ts ont augmenté.");
      writeNote(dir, "mojibake.md", "Une phrase cassée â€” avec du bruit.");
      const result = runGuard(dir);
      expect(result.status).toBe(1);
      expect(result.stderr).toContain("{oo}");
      expect(result.stderr.toLowerCase()).toContain("cp1252");
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it("fails on an em-dash in any content file", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nfw-accents-"));
    try {
      writeNote(dir, "emdash.md", "Une phrase — avec un tiret cadratin.");
      const result = runGuard(dir);
      expect(result.status).toBe(1);
      expect(result.stderr).toContain("U+2014");
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});

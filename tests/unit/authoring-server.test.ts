// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { Server } from "node:http";

// The authoring server reads CONTENT_DIR at import time, so the sandbox env var
// must be set before the dynamic import below.
type Frontmatter = Record<string, unknown>;
interface Note {
  slug: string;
  frontmatter: Frontmatter;
  fr: string;
  en: string;
  words: number;
}
interface AuthoringModule {
  parseFrontmatter: (text: string) => { frontmatter: Frontmatter; body: string };
  wordCount: (text: string) => number;
  listNotes: () => Array<Record<string, unknown>>;
  readNote: (slug: string) => Note | null;
  writeNote: (note: { slug: string; frontmatter: Frontmatter; fr: string; en: string }) => void;
  nextOrder: () => number;
  deleteNote: (slug: string) => boolean;
  renameNote: (oldSlug: string, newSlug: string) => { ok: boolean; error?: string };
  hashContent: (text: string) => string;
  createServer: () => Server;
}

const FR = `---\nid: test-note\norder: 5\ntitle: "Titre test"\ntitleEn: "Test title"\ncategory: Test\ndate: 2026-01-01\nstatus: draft\nslug: test-note\n---\n\n## Section\n\nCorps francais avec accents: ete, cle, foret.\n`;
const EN = `## Section\n\nEnglish body with an accent test.\n`;

let sandbox: string;
let mod: AuthoringModule;
let server: Server;
let baseUrl = "";

beforeAll(async () => {
  sandbox = fs.mkdtempSync(path.join(os.tmpdir(), "nfw-author-"));
  process.env.NF_AUTHOR_CONTENT_DIR = sandbox;
  fs.writeFileSync(path.join(sandbox, "test-note.md"), FR, "utf8");
  fs.writeFileSync(path.join(sandbox, "test-note.en.md"), EN, "utf8");
  mod = (await import("../../scripts/authoring-server.mjs")) as unknown as AuthoringModule;
  server = mod.createServer();
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;
  baseUrl = `http://127.0.0.1:${port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  delete process.env.NF_AUTHOR_CONTENT_DIR;
  fs.rmSync(sandbox, { recursive: true, force: true });
});

describe("parseFrontmatter", () => {
  it("splits YAML frontmatter from the body", () => {
    const { frontmatter, body } = mod.parseFrontmatter(FR);
    expect(frontmatter.title).toBe("Titre test");
    expect(frontmatter.status).toBe("draft");
    expect(body).toContain("Corps francais");
    expect(body).not.toContain("---");
  });

  it("treats text without frontmatter as body", () => {
    const { frontmatter, body } = mod.parseFrontmatter("just text");
    expect(frontmatter).toEqual({});
    expect(body).toBe("just text");
  });
});

describe("wordCount", () => {
  it("counts words and ignores blank input", () => {
    expect(mod.wordCount("un deux trois")).toBe(3);
    expect(mod.wordCount("   \n  ")).toBe(0);
  });
});

describe("notes CRUD", () => {
  it("lists the note with its metadata", () => {
    const notes = mod.listNotes();
    const note = notes.find((n) => n.slug === "test-note");
    expect(note).toBeTruthy();
    expect(note?.status).toBe("draft");
    expect(note?.order).toBe(5);
  });

  it("reads FR and EN bodies", () => {
    const note = mod.readNote("test-note");
    expect(note?.fr).toContain("Corps francais");
    expect(note?.en).toContain("English body");
    expect(note?.words).toBeGreaterThan(3);
  });

  it("returns null for an unknown slug", () => {
    expect(mod.readNote("does-not-exist")).toBeNull();
  });

  it("computes the next order after the highest existing one", () => {
    expect(mod.nextOrder()).toBe(6);
  });

  it("writes both language files and round-trips them", () => {
    mod.writeNote({
      slug: "second-note",
      frontmatter: { id: "second-note", order: 6, title: "Deuxieme", date: "2026-01-02", status: "draft", slug: "second-note" },
      fr: "## Titre\n\nContenu deuxieme.",
      en: "## Title\n\nSecond content.",
    });
    expect(fs.existsSync(path.join(sandbox, "second-note.md"))).toBe(true);
    expect(fs.existsSync(path.join(sandbox, "second-note.en.md"))).toBe(true);
    const note = mod.readNote("second-note");
    expect(note?.fr).toContain("Contenu deuxieme");
    expect(note?.en).toContain("Second content");
  });

  it("deletes both language files", () => {
    expect(mod.deleteNote("second-note")).toBe(true);
    expect(fs.existsSync(path.join(sandbox, "second-note.md"))).toBe(false);
    expect(fs.existsSync(path.join(sandbox, "second-note.en.md"))).toBe(false);
    expect(mod.deleteNote("second-note")).toBe(false);
  });
});

describe("HTTP API (localhost only)", () => {
  async function postNote(body: Record<string, unknown>) {
    return fetch(`${baseUrl}/api/note`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  }

  it("lists notes over HTTP", async () => {
    const res = await fetch(`${baseUrl}/api/notes`);
    expect(res.status).toBe(200);
    const notes = (await res.json()) as Array<{ slug: string }>;
    expect(notes.some((n) => n.slug === "test-note")).toBe(true);
  });

  it("creates a new note with an explicit slug", async () => {
    const res = await postNote({
      slug: "http-create",
      title: "HTTP create",
      fr: "## FR\n\nCorps.",
      en: "## EN\n\nBody.",
      baseFrHash: null,
      baseEnHash: null,
    });
    expect(res.status).toBe(200);
    expect(fs.existsSync(path.join(sandbox, "http-create.md"))).toBe(true);
    expect(fs.existsSync(path.join(sandbox, "http-create.en.md"))).toBe(true);
  });

  it("rejects a cross-origin mutation", async () => {
    const res = await fetch(`${baseUrl}/api/note`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "https://evil.example" },
      body: JSON.stringify({ slug: "evil-note", fr: "x", en: "y" }),
    });
    expect(res.status).toBe(403);
  });

  it("returns 409 when the file changed outside the session", async () => {
    const created = await postNote({
      slug: "http-conflict",
      title: "Conflict",
      fr: "## FR\n\nOriginal.",
      en: "## EN\n\nOriginal.",
      baseFrHash: null,
      baseEnHash: null,
    });
    expect(created.status).toBe(200);
    const loaded = (await (await fetch(`${baseUrl}/api/note?slug=http-conflict`)).json()) as {
      frHash: string;
      enHash: string;
    };
    fs.writeFileSync(
      path.join(sandbox, "http-conflict.md"),
      "---\nid: http-conflict\n---\n\nExterne.",
      "utf8",
    );
    const res = await postNote({
      slug: "http-conflict",
      previousSlug: "http-conflict",
      title: "Conflict",
      fr: "## FR\n\nNouveau.",
      en: "## EN\n\nNew.",
      baseFrHash: loaded.frHash,
      baseEnHash: loaded.enHash,
    });
    expect(res.status).toBe(409);
  });

  it("renames the FR + EN pair when the slug changes", async () => {
    await postNote({
      slug: "http-rename-old",
      title: "Rename",
      fr: "## FR\n\nA.",
      en: "## EN\n\nA.",
      baseFrHash: null,
      baseEnHash: null,
    });
    const loaded = (await (await fetch(`${baseUrl}/api/note?slug=http-rename-old`)).json()) as {
      frHash: string;
      enHash: string;
    };
    const res = await postNote({
      slug: "http-rename-new",
      previousSlug: "http-rename-old",
      title: "Rename",
      fr: "## FR\n\nB.",
      en: "## EN\n\nB.",
      baseFrHash: loaded.frHash,
      baseEnHash: loaded.enHash,
    });
    expect(res.status).toBe(200);
    expect(fs.existsSync(path.join(sandbox, "http-rename-old.md"))).toBe(false);
    expect(fs.existsSync(path.join(sandbox, "http-rename-new.md"))).toBe(true);
    expect(fs.existsSync(path.join(sandbox, "http-rename-new.en.md"))).toBe(true);
  });

  it("serves an editor where the slug field is editable and auto-derived", async () => {
    const res = await fetch(`${baseUrl}/`);
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain("onTitleInput()");
    expect(html).not.toContain('id="f_slug" readonly');
  });

  it("deletes a note over HTTP", async () => {
    const res = await fetch(`${baseUrl}/api/note?slug=http-create`, { method: "DELETE" });
    expect(res.status).toBe(200);
    expect(fs.existsSync(path.join(sandbox, "http-create.md"))).toBe(false);
  });
});
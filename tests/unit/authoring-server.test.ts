import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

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
}

const FR = `---\nid: test-note\norder: 5\ntitle: "Titre test"\ntitleEn: "Test title"\ncategory: Test\ndate: 2026-01-01\nstatus: draft\nslug: test-note\n---\n\n## Section\n\nCorps francais avec accents: ete, cle, foret.\n`;
const EN = `## Section\n\nEnglish body with an accent test.\n`;

let sandbox: string;
let mod: AuthoringModule;

beforeAll(async () => {
  sandbox = fs.mkdtempSync(path.join(os.tmpdir(), "nfw-author-"));
  process.env.NF_AUTHOR_CONTENT_DIR = sandbox;
  fs.writeFileSync(path.join(sandbox, "test-note.md"), FR, "utf8");
  fs.writeFileSync(path.join(sandbox, "test-note.en.md"), EN, "utf8");
  mod = (await import("../../scripts/authoring-server.mjs")) as unknown as AuthoringModule;
});

afterAll(() => {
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
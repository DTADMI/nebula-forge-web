// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { Server } from "node:http";
import { execFileSync } from "node:child_process";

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
  listNotes: (q?: string) => Array<Record<string, unknown>>;
  readNote: (slug: string) => Note | null;
  writeNote: (note: { slug: string; frontmatter: Frontmatter; fr: string; en: string }) => void;
  nextOrder: () => number;
  deleteNote: (slug: string) => boolean;
  renameNote: (oldSlug: string, newSlug: string) => { ok: boolean; error?: string };
  hashContent: (text: string) => string;
  createServer: () => Server;
  previewBranchName: (slug: string | null) => string;
  publishGit: (opts: {
    message: string;
    target: "preview" | "prod";
    slug?: string | null;
    slugs?: string[];
    root: string;
    contentDir: string;
  }) => { ok: boolean; branch?: string; output: string };
  runDiff: (slug: string, root: string, contentDir: string) => { ok: boolean; output: string };
  runHistory: (slug: string, root: string, contentDir: string, full?: boolean) => { ok: boolean; output: string };
  runExport: (slug: string, lang?: string, contentDir?: string) => { ok: boolean; filename?: string; content?: string; error?: string };
  saveImage: (opts: {
    slug: string;
    alt: string;
    filename: string;
    dataBase64: string;
    repoRoot: string;
  }) => { ok: boolean; markdown?: string; path?: string; error?: string };
}

const FR = `---\nid: test-note\norder: 5\ntitle: "Titre test"\ntitleEn: "Test title"\ncategory: Test\ndate: 2026-01-01\nstatus: draft\nslug: test-note\n---\n\n## Section\n\nCorps francais avec accents: ete, cle, foret.\n`;
const EN = `## Section\n\nEnglish body with an accent test.\n`;

let sandbox: string;
let mod: AuthoringModule;
let server: Server;
let baseUrl = "";

// Every temporary directory this suite creates is registered here and removed in
// afterAll. Without it the suite leaked one nfw-git- plus one nfw-bare- directory
// per makeRepo() call (3 196 directories, 712 MB, accumulated in /tmp).
const tempDirs: string[] = [];
function makeTempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

beforeAll(async () => {
  sandbox = makeTempDir("nfw-author-");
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
  for (const dir of tempDirs) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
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

  it("searches the full body server-side", () => {
    expect(mod.listNotes("foret").some((n) => n.slug === "test-note")).toBe(true);
    expect(mod.listNotes("zzz-absent").some((n) => n.slug === "test-note")).toBe(false);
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

  it("follows the NF visual rules (palette, pagination, compaction, a11y)", async () => {
    const html = await (await fetch(`${baseUrl}/`)).text();
    for (const color of ["#38a169", "#3182ce", "#9f7aea", "#ed8936", "#f87171"]) {
      expect(html).toContain(color);
    }
    expect(html).toContain("prefers-reduced-motion");
    expect(html).toContain('id="pageSize"');
    expect(html).toContain('id="pageInfo"');
    expect(html).toContain("aria-multiselectable");
    expect(html).toContain('id="imageFile"');
    expect(html).toContain("exportMarkdown");
    expect(html).toContain("aria-label");
    expect(html).toContain("title=");
  });

  it("deletes a note over HTTP", async () => {
    const res = await fetch(`${baseUrl}/api/note?slug=http-create`, { method: "DELETE" });
    expect(res.status).toBe(200);
    expect(fs.existsSync(path.join(sandbox, "http-create.md"))).toBe(false);
  });

  it("accepts a 'review' status and persists it", async () => {
    const res = await postNote({
      slug: "http-review",
      title: "Review",
      status: "review",
      fr: "## FR\n\nCorps.",
      en: "## EN\n\nBody.",
      baseFrHash: null,
      baseEnHash: null,
    });
    expect(res.status).toBe(200);
    const note = (await (await fetch(`${baseUrl}/api/note?slug=http-review`)).json()) as {
      frontmatter: { status: string };
    };
    expect(note.frontmatter.status).toBe("review");
  });
});

// Layout: draft -> review -> published, with a preview branch that a host such
// as Vercel builds as a deploy preview, and prod on the upstream branch.
describe("publish targets and diff", () => {
  function run(cwd: string, args: string[]): string {
    // Strip the git env vars a hook exports, so cwd is authoritative even when
    // the suite runs inside a pre-commit hook (incident 2026-10-02).
    const env = { ...process.env };
    for (const key of [
      "GIT_DIR",
      "GIT_INDEX_FILE",
      "GIT_WORK_TREE",
      "GIT_PREFIX",
      "GIT_OBJECT_DIRECTORY",
      "GIT_ALTERNATE_OBJECT_DIRECTORIES",
      "GIT_COMMON_DIR",
    ]) {
      delete env[key];
    }
    return execFileSync("git", args, { cwd, encoding: "utf8", env });
  }

  function makeRepo(): { root: string; bare: string; contentDir: string } {
    const root = makeTempDir("nfw-git-");
    const bare = makeTempDir("nfw-bare-");
    const contentDir = path.join(root, "content", "blog");
    run(root, ["init", "-q", "-b", "main"]);
    run(root, ["config", "user.email", "test@example.com"]);
    run(root, ["config", "user.name", "Test"]);
    fs.mkdirSync(path.join(root, "lib"), { recursive: true });
    fs.mkdirSync(contentDir, { recursive: true });
    fs.writeFileSync(path.join(root, "lib", "blog-posts.generated.ts"), "// generated\n", "utf8");
    run(root, ["add", "-A"]);
    run(root, ["commit", "-q", "-m", "init"]);
    run(bare, ["init", "-q", "--bare"]);
    run(root, ["remote", "add", "origin", bare]);
    run(root, ["push", "-q", "-u", "origin", "main"]);
    return { root, bare, contentDir };
  }

  function writeNote(contentDir: string, slug: string, fr: string, en: string): void {
    fs.writeFileSync(path.join(contentDir, `${slug}.md`), `---\nid: ${slug}\n---\n\n${fr}\n`, "utf8");
    fs.writeFileSync(path.join(contentDir, `${slug}.en.md`), `${en}\n`, "utf8");
  }

  it("names a stable preview branch per note", () => {
    expect(mod.previewBranchName("mon-article")).toBe("preview/mon-article");
    expect(mod.previewBranchName(null)).toBe("preview/all");
  });

  it("pushes a preview to a dedicated remote branch", () => {
    const { root, bare, contentDir } = makeRepo();
    writeNote(contentDir, "prev-note", "## FR\n\nCorps.", "## EN\n\nBody.");
    const res = mod.publishGit({
      message: "preview commit",
      target: "preview",
      slug: "prev-note",
      root,
      contentDir,
    });
    expect(res.ok).toBe(true);
    expect(res.branch).toBe("preview/prev-note");
    const branches = run(bare, ["branch", "--list", "preview/prev-note"]);
    expect(branches).toContain("preview/prev-note");
  });

  it("pushes prod on the current upstream branch", () => {
    const { root, bare, contentDir } = makeRepo();
    writeNote(contentDir, "prod-note", "## FR\n\nCorps.", "## EN\n\nBody.");
    const res = mod.publishGit({
      message: "prod commit",
      target: "prod",
      slug: "prod-note",
      root,
      contentDir,
    });
    expect(res.ok).toBe(true);
    const log = run(bare, ["log", "--oneline", "main"]);
    expect(log).toContain("prod commit");
  });

  it("returns the working-tree diff for a note", () => {
    const { root, contentDir } = makeRepo();
    writeNote(contentDir, "diff-note", "## FR\n\nOriginal.", "## EN\n\nOriginal.");
    run(root, ["add", "-A"]);
    run(root, ["commit", "-q", "-m", "add note"]);
    writeNote(contentDir, "diff-note", "## FR\n\nNouveau contenu.", "## EN\n\nOriginal.");
    const diff = mod.runDiff("diff-note", root, contentDir);
    expect(diff.ok).toBe(true);
    expect(diff.output).toContain("Nouveau contenu");
  });

  it("ignores a GIT_DIR/GIT_INDEX_FILE inherited from a hook", () => {
    const { root, bare, contentDir } = makeRepo();
    writeNote(contentDir, "env-note", "## FR\n\nCorps.", "## EN\n\nBody.");
    const saved = {
      GIT_DIR: process.env.GIT_DIR,
      GIT_INDEX_FILE: process.env.GIT_INDEX_FILE,
      GIT_WORK_TREE: process.env.GIT_WORK_TREE,
    };
    process.env.GIT_DIR = path.join(root, "does-not-exist.git");
    process.env.GIT_INDEX_FILE = path.join(root, "hostile-index");
    process.env.GIT_WORK_TREE = path.join(root, "hostile-worktree");
    try {
      const res = mod.publishGit({
        message: "env commit",
        target: "preview",
        slug: "env-note",
        root,
        contentDir,
      });
      expect(res.ok).toBe(true);
      expect(run(bare, ["branch", "--list", "preview/env-note"])).toContain("preview/env-note");
    } finally {
      for (const [key, value] of Object.entries(saved)) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    }
  });

  it("publishes a batch preview to a batch branch", () => {
    const { root, bare, contentDir } = makeRepo();
    writeNote(contentDir, "batch-a", "## FR\n\nA.", "## EN\n\nA.");
    writeNote(contentDir, "batch-b", "## FR\n\nB.", "## EN\n\nB.");
    const res = mod.publishGit({
      message: "batch commit",
      target: "preview",
      slugs: ["batch-a", "batch-b"],
      root,
      contentDir,
    });
    expect(res.ok).toBe(true);
    expect(res.branch).toBe("preview/batch");
    expect(run(bare, ["branch", "--list", "preview/batch"])).toContain("preview/batch");
    const listed = run(root, ["show", "--stat", "--oneline", "HEAD"]);
    expect(listed).toContain("batch-a.md");
    expect(listed).toContain("batch-b.md");
  });

  it("returns the git history of a note", () => {
    const { root, contentDir } = makeRepo();
    writeNote(contentDir, "hist-note", "## FR\n\nCorps.", "## EN\n\nBody.");
    run(root, ["add", "-A"]);
    run(root, ["commit", "-q", "-m", "add hist note"]);
    const history = mod.runHistory("hist-note", root, contentDir);
    expect(history.ok).toBe(true);
    expect(history.output).toContain("add hist note");
  });

  it("returns a full patch history bounded to recent commits", () => {
    const { root, contentDir } = makeRepo();
    writeNote(contentDir, "full-note", "## FR\n\nUn.", "## EN\n\nOne.");
    run(root, ["add", "-A"]);
    run(root, ["commit", "-q", "-m", "first"]);
    writeNote(contentDir, "full-note", "## FR\n\nDeux.", "## EN\n\nTwo.");
    run(root, ["add", "-A"]);
    run(root, ["commit", "-q", "-m", "second"]);
    const full = mod.runHistory("full-note", root, contentDir, true);
    expect(full.ok).toBe(true);
    expect(full.output).toContain("second");
    expect(full.output).toContain("+Deux.");
  });

  it("exports FR with frontmatter and EN as body-only", () => {
    const { root, contentDir } = makeRepo();
    writeNote(contentDir, "export-note", "## FR\n\nCorps.", "## EN\n\nBody.");
    run(root, ["add", "-A"]);
    run(root, ["commit", "-q", "-m", "add export note"]);
    const fr = mod.runExport("export-note", "fr", contentDir);
    expect(fr.ok).toBe(true);
    expect(fr.filename).toBe("export-note.md");
    expect(fr.content).toContain("id: export-note");
    const en = mod.runExport("export-note", "en", contentDir);
    expect(en.ok).toBe(true);
    expect(en.filename).toBe("export-note.en.md");
    expect(en.content).toContain("Body.");
    expect(en.content).not.toContain("---");
  });

  it("saves an image with mandatory alt text and fixes the extension", () => {
    const repo = makeTempDir("nfw-img-");
    const png = Buffer.from("89504e470d0a1a0a", "hex").toString("base64");
    expect(mod.saveImage({ slug: "img-note", alt: "", filename: "x.png", dataBase64: png, repoRoot: repo }).ok).toBe(false);
    expect(mod.saveImage({ slug: "img-note", alt: "schema", filename: "x.svg", dataBase64: png, repoRoot: repo }).ok).toBe(false);
    const saved = mod.saveImage({ slug: "img-note", alt: "un schema", filename: "Mon Schema.PNG", dataBase64: png, repoRoot: repo });
    expect(saved.ok).toBe(true);
    expect(saved.markdown).toContain("![un schema](/blog/media/img-note/");
    expect(saved.markdown).toContain(".png)");
    expect(fs.existsSync(path.join(repo, "public", String(saved.path)))).toBe(true);
  });
});
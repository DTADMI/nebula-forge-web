#!/usr/bin/env node
// Local-first authoring tool for NFW blog notes.
//
// Runs a localhost-only web editor (no login, no database, never deployed):
//   - lists notes (published / draft)
//   - edits FR + EN markdown side by side with a live preview
//   - creates new notes
//   - validates (regenerates + runs check:blog)
//   - publishes via git commit (optional push)
//
// Start with: pnpm author   (then open http://127.0.0.1:8787)
//
// Content stays the source of truth: content/blog/<slug>.md + <slug>.en.md.
// This tool is the "local CMS desktop" idea, implemented as a lightweight local
// web app so it needs no Tauri build and reuses the existing yaml dependency.

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import { parse, stringify } from "yaml";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
// NF_AUTHOR_CONTENT_DIR lets tests (and alternate content roots) point at a
// sandbox instead of the real content/blog. Normal use leaves it unset.
const CONTENT_DIR = process.env.NF_AUTHOR_CONTENT_DIR
  ? path.resolve(process.env.NF_AUTHOR_CONTENT_DIR)
  : path.join(REPO_ROOT, "content", "blog");
// Git operations can be pointed at another repository root (tests). Normal use
// leaves this unset and runs in the NFW repo itself.
const GIT_ROOT = process.env.NF_AUTHOR_GIT_ROOT
  ? path.resolve(process.env.NF_AUTHOR_GIT_ROOT)
  : REPO_ROOT;
const PORT = Number(process.env.NF_AUTHOR_PORT || 8787);
const HOST = "127.0.0.1";
const BACKUP_DIR = path.join(REPO_ROOT, ".cache", "authoring-backups");

const SLUG_RE = /^[a-z0-9][a-z0-9-]*[a-z0-9]$/;

// Only loopback hostnames may reach this server, and only on the port it is
// actually listening on. Combined with the loopback bind this blocks
// DNS-rebinding (a public hostname resolving to 127.0.0.1). Checking the real
// socket port (not a fixed constant) keeps the guard correct when
// NF_AUTHOR_PORT is set or when tests bind an ephemeral port.
function isLoopbackHostname(name) {
  return name === "127.0.0.1" || name === "localhost" || name === "::1" || name === "[::1]";
}

function hostAllowed(req) {
  const host = String(req.headers.host ?? "");
  try {
    const parsed = new URL(`http://${host}`);
    if (!isLoopbackHostname(parsed.hostname)) return false;
    const port = parsed.port || "80";
    return port === String(req.socket.localPort);
  } catch {
    return false;
  }
}

// A cross-site page cannot forge a loopback Origin. Requests without an Origin
// header (curl, same-origin GET) are allowed.
const LOOPBACK_ORIGIN_RE = /^https?:\/\/(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/;

// Git exports GIT_DIR, GIT_INDEX_FILE, GIT_WORK_TREE, ... to hooks. A test or a
// tool that shells out to git for another root would silently inherit those and
// operate on the CALLER's repository (incident 2026-10-02: a pre-commit test
// hit the real repo and broke the commit). Strip them so `cwd` is authoritative.
const GIT_ENV_KEYS = [
  "GIT_DIR",
  "GIT_INDEX_FILE",
  "GIT_WORK_TREE",
  "GIT_PREFIX",
  "GIT_OBJECT_DIRECTORY",
  "GIT_ALTERNATE_OBJECT_DIRECTORIES",
  "GIT_COMMON_DIR",
];

function cleanGitEnv(base = process.env) {
  const env = { ...base };
  for (const key of GIT_ENV_KEYS) delete env[key];
  return env;
}

function git(args, root = GIT_ROOT) {
  // execFileSync (not execSync): arguments are passed as an array, so a commit
  // message can never be interpreted by the shell (no `$()`, backticks, pipes).
  return execFileSync("git", args, { cwd: root, encoding: "utf8", env: cleanGitEnv() });
}

// ── helpers ────────────────────────────────────────────────────────────────

function parseFrontmatter(text) {
  if (!text.startsWith("---")) return { frontmatter: {}, body: text };
  const end = text.indexOf("\n---", 3);
  if (end < 0) return { frontmatter: {}, body: text };
  const fmText = text.slice(3, end).trim();
  const body = text.slice(end + 4).replace(/^\n/, "");
  const frontmatter = fmText ? parse(fmText) : {};
  return { frontmatter, body };
}

function wordCount(text) {
  return text.trim().split(/\s+/u).filter(Boolean).length;
}

function hashContent(text) {
  return crypto.createHash("sha256").update(text ?? "", "utf8").digest("hex");
}

function fileHash(filePath) {
  return fs.existsSync(filePath) ? hashContent(fs.readFileSync(filePath, "utf8")) : null;
}

// Atomic write: write to a sibling temp file, then rename over the target.
// A crash leaves either the old file or the new one, never a truncated mix.
function atomicWrite(filePath, content) {
  atomicWriteBuffer(filePath, Buffer.from(content, "utf8"));
}

function atomicWriteBuffer(filePath, buffer) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${process.pid}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmp, buffer);
  fs.renameSync(tmp, filePath);
}

// Image insertion (RAF): store a validated image under public/blog/media/<slug>/
// and return the Markdown snippet. SVG is refused (script-bearing XML), the alt
// text is mandatory, and the size is bounded.
const IMAGE_TYPES = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
};

function saveImage({ slug, alt, filename, dataBase64, repoRoot = REPO_ROOT }) {
  if (!SLUG_RE.test(slug)) return { ok: false, error: "invalid slug" };
  const cleanAlt = String(alt ?? "").trim();
  if (!cleanAlt) return { ok: false, error: "alt text required" };
  const ext = path.extname(String(filename ?? "")).toLowerCase();
  if (!IMAGE_TYPES[ext]) return { ok: false, error: "unsupported image type (png, jpg, webp, gif, avif)" };
  const buffer = Buffer.from(String(dataBase64 ?? ""), "base64");
  if (buffer.length === 0) return { ok: false, error: "empty image" };
  if (buffer.length > 8 * 1024 * 1024) return { ok: false, error: "image too large (max 8 MB)" };
  const base =
    path.basename(String(filename), ext).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) ||
    "image";
  const file = `${Date.now().toString(36)}-${base}${ext}`;
  const publicPath = `/blog/media/${slug}/${file}`;
  atomicWriteBuffer(path.join(repoRoot, "public", "blog", "media", slug, file), buffer);
  return { ok: true, path: publicPath, markdown: `![${cleanAlt}](${publicPath})` };
}

// Best-effort snapshot before an overwrite (NF-SAFE-002). Git remains the
// durable history; this catches a same-session mistake before it is committed.
function snapshot(filePath, content) {
  try {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    fs.writeFileSync(path.join(BACKUP_DIR, `${path.basename(filePath)}.${stamp}.bak`), content, "utf8");
  } catch {
    // A failed backup must never block an edit.
  }
}

function readNote(slug) {
  const frPath = path.join(CONTENT_DIR, `${slug}.md`);
  const enPath = path.join(CONTENT_DIR, `${slug}.en.md`);
  if (!fs.existsSync(frPath)) return null;
  const frRaw = fs.readFileSync(frPath, "utf8");
  const enRaw = fs.existsSync(enPath) ? fs.readFileSync(enPath, "utf8") : "";
  const { frontmatter, body } = parseFrontmatter(frRaw);
  const { body: enBody } = parseFrontmatter(enRaw);
  return {
    slug,
    frontmatter,
    fr: body,
    en: enBody,
    words: wordCount(body),
    frHash: hashContent(frRaw),
    enHash: enRaw ? hashContent(enRaw) : null,
  };
}

function listNotes(q = "") {
  const needle = String(q).trim().toLowerCase();
  return fs
    .readdirSync(CONTENT_DIR)
    .filter((f) => f.endsWith(".md") && !f.endsWith(".en.md"))
    .map((f) => {
      const slug = f.replace(/\.md$/, "");
      const note = readNote(slug);
      const title = note.frontmatter.title ?? slug;
      const category = note.frontmatter.category ?? "";
      return {
        slug,
        title,
        status: note.frontmatter.status ?? "published",
        category,
        date: note.frontmatter.date ?? "",
        order: note.frontmatter.order ?? 0,
        words: note.words,
        haystack: `${title}\n${slug}\n${category}\n${note.fr}\n${note.en}`.toLowerCase(),
      };
    })
    .filter((n) => !needle || n.haystack.includes(needle))
    .map(({ haystack, ...rest }) => rest)
    .sort((a, b) => a.order - b.order);
}

function writeNote({ slug, frontmatter, fr, en }) {
  const fmText = `---\n${stringify(frontmatter)}---\n\n`;
  const frPath = path.join(CONTENT_DIR, `${slug}.md`);
  const enPath = path.join(CONTENT_DIR, `${slug}.en.md`);
  const files = [
    [frPath, fmText + fr.trim() + "\n"],
    [enPath, (en ?? "").trim() + "\n"],
  ];
  for (const [filePath, content] of files) {
    if (fs.existsSync(filePath)) snapshot(filePath, fs.readFileSync(filePath, "utf8"));
    atomicWrite(filePath, content);
  }
}

function nextOrder() {
  return listNotes().reduce((max, n) => Math.max(max, n.order || 0), 0) + 1;
}

function gitQuiet(args, root = GIT_ROOT) {
  try {
    return { ok: true, output: git(args, root) };
  } catch (err) {
    return { ok: false, output: String(err.stdout ?? err.stderr ?? err) };
  }
}

function deleteNote(slug) {
  const frPath = path.join(CONTENT_DIR, `${slug}.md`);
  const enPath = path.join(CONTENT_DIR, `${slug}.en.md`);
  let removed = false;
  if (fs.existsSync(frPath)) {
    fs.unlinkSync(frPath);
    removed = true;
  }
  if (fs.existsSync(enPath)) {
    fs.unlinkSync(enPath);
    removed = true;
  }
  return removed;
}

// Rename the FR + EN pair. Refuses if the destination already exists, so a
// rename can never silently overwrite another note.
function renameNote(oldSlug, newSlug) {
  if (!SLUG_RE.test(oldSlug) || !SLUG_RE.test(newSlug)) return { ok: false, error: "invalid slug" };
  if (oldSlug === newSlug) return { ok: true };
  for (const ext of [".md", ".en.md"]) {
    const from = path.join(CONTENT_DIR, `${oldSlug}${ext}`);
    const to = path.join(CONTENT_DIR, `${newSlug}${ext}`);
    if (fs.existsSync(to)) return { ok: false, error: `le slug cible existe deja: ${path.basename(to)}` };
    if (fs.existsSync(from)) fs.renameSync(from, to);
  }
  return { ok: true };
}

// Compare the on-disk files with the hashes the client loaded. Returns an error
// message when an external edit happened, or null when it is safe to write.
function checkConflict(slug, baseFrHash, baseEnHash) {
  if (baseFrHash === undefined && baseEnHash === undefined) return null;
  const fr = fileHash(path.join(CONTENT_DIR, `${slug}.md`));
  const en = fileHash(path.join(CONTENT_DIR, `${slug}.en.md`));
  if ((baseFrHash ?? null) !== fr || (baseEnHash ?? null) !== en) {
    return "la note a ete modifiee sur le disque depuis son ouverture (edition externe detectee)";
  }
  return null;
}

function listDirtySlugs(root = GIT_ROOT) {
  // Slugs with uncommitted changes under content/blog, plus whether the
  // generated file itself is dirty. Used by the UI and by per-note publish.
  const result = gitQuiet(["status", "--porcelain", "--", "content/blog", "lib/blog-posts.generated.ts"], root);
  if (!result.ok) return { slugs: [], generated: false, ok: false };
  const slugs = new Set();
  let generated = false;
  for (const line of result.output.split("\n")) {
    const file = line.slice(3).trim();
    if (!file) continue;
    if (file === "lib/blog-posts.generated.ts") {
      generated = true;
      continue;
    }
    const base = path.basename(file).replace(/\.en\.md$/, "").replace(/\.md$/, "");
    if (base) slugs.add(base);
  }
  return { slugs: [...slugs], generated, ok: true };
}

function gitBranch(root = GIT_ROOT) {
  const result = gitQuiet(["rev-parse", "--abbrev-ref", "HEAD"], root);
  return result.ok ? result.output.trim() : "";
}

function runValidate() {
  try {
    const buildOut = execFileSync("pnpm", ["build:blog"], { cwd: REPO_ROOT, encoding: "utf8" });
    const checkOut = execFileSync("pnpm", ["check:blog"], { cwd: REPO_ROOT, encoding: "utf8" });
    return { ok: true, output: `${buildOut.trim()}\n${checkOut.trim()}` };
  } catch (err) {
    return { ok: false, output: String(err.stdout ?? err.stderr ?? err) };
  }
}

function upstreamRemote(root = GIT_ROOT) {
  const upstream = gitQuiet(["rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{u}"], root);
  if (upstream.ok && upstream.output.includes("/")) {
    return upstream.output.trim().split("/")[0];
  }
  const remotes = gitQuiet(["remote"], root);
  if (remotes.ok) {
    const list = remotes.output.trim().split("\n").filter(Boolean);
    if (list.includes("origin")) return "origin";
    if (list[0]) return list[0];
  }
  return "origin";
}

// A preview is pushed to a dedicated branch so the host (Vercel) builds a
// deploy preview without touching the production branch. The name is stable
// per note so a second preview fast-forwards the same branch.
function previewBranchName(slug) {
  const safe = slug && SLUG_RE.test(slug) ? slug : "all";
  return `preview/${safe}`;
}

// Optional: set NFW_PREVIEW_URL_TEMPLATE (with a {branch} placeholder) to have
// the tool print the deploy-preview URL, e.g.
//   https://nebula-forge-web-git-{branch}-darke.vercel.app
function previewUrlFor(branch) {
  const template = process.env.NFW_PREVIEW_URL_TEMPLATE;
  return template ? template.replace("{branch}", branch) : null;
}

function runDiff(slug, root = GIT_ROOT, contentDir = CONTENT_DIR) {
  const fr = path.relative(root, path.join(contentDir, `${slug}.md`));
  const en = path.relative(root, path.join(contentDir, `${slug}.en.md`));
  return gitQuiet(["diff", "--", fr, en], root);
}

function runHistory(slug, root = GIT_ROOT, contentDir = CONTENT_DIR, full = false) {
  const fr = path.relative(root, path.join(contentDir, `${slug}.md`));
  const en = path.relative(root, path.join(contentDir, `${slug}.en.md`));
  // Full history carries patches, so it is bounded to the last 3 commits.
  const args = full
    ? ["log", "--no-decorate", "-p", "-3", "--", fr, en]
    : ["log", "--oneline", "--no-decorate", "-8", "--", fr, en];
  return gitQuiet(args, root);
}

// (RAF) Export a note: FR carries its frontmatter, EN is the body only.
function runExport(slug, lang = "fr", contentDir = CONTENT_DIR) {
  const wantEn = lang === "en";
  const file = path.join(contentDir, `${slug}${wantEn ? ".en" : ""}.md`);
  if (!fs.existsSync(file)) return { ok: false, error: "not found" };
  return { ok: true, filename: `${slug}${wantEn ? ".en" : ""}.md`, content: fs.readFileSync(file, "utf8") };
}

function publishGit({ message, target, slug = null, slugs, root = GIT_ROOT, contentDir = CONTENT_DIR }) {
  const slugList = Array.isArray(slugs)
    ? [...new Set(slugs.filter((s) => SLUG_RE.test(s)))]
    : slug
      ? [slug]
      : [];
  try {
    const dirty = listDirtySlugs(root);
    const others = slugList.length ? dirty.slugs.filter((s) => !slugList.includes(s)) : dirty.slugs;

    // Stage only the selected note(s) (FR + EN) plus the regenerated data file.
    // lib/blog-posts.generated.ts reflects every saved note, so warn when other
    // notes are also uncommitted - their content would ride along in this commit.
    const addPaths = ["lib/blog-posts.generated.ts"];
    if (slugList.length) {
      for (const s of slugList) {
        const frPath = path.relative(root, path.join(contentDir, `${s}.md`));
        const enPath = path.relative(root, path.join(contentDir, `${s}.en.md`));
        if (fs.existsSync(path.join(root, frPath))) addPaths.push(frPath);
        if (fs.existsSync(path.join(root, enPath))) addPaths.push(enPath);
      }
    } else {
      addPaths.unshift("content/blog");
    }

    git(["add", "--", ...addPaths], root);
    const commit = git(["commit", "-m", message], root);

    let pushOut = "";
    let branch = gitBranch(root);
    let remote = null;
    let previewUrl = null;
    if (target === "preview") {
      remote = upstreamRemote(root);
      const branchKey = slugList.length === 0 ? "all" : slugList.length === 1 ? slugList[0] : "batch";
      branch = previewBranchName(branchKey);
      pushOut = git(["push", remote, `HEAD:refs/heads/${branch}`], root);
      previewUrl = previewUrlFor(branch);
    } else {
      pushOut = git(["push"], root);
    }

    const warning = others.length
      ? `\n\nAttention: ${others.length} autre(s) note(s) modifiee(s) non incluse(s) dans ce commit: ${others.join(", ")}.`
      : "";
    const previewLine =
      target === "preview"
        ? `\n\nPreview: branche ${branch} poussee sur ${remote}.` +
          (previewUrl
            ? `\n${previewUrl}`
            : " Le deploiement preview apparaitra dans le tableau de bord Vercel.")
        : "";
    return {
      ok: true,
      output: `${commit.trim()}${pushOut ? "\n" + pushOut.trim() : ""}${previewLine}${warning}`,
      branch,
      remote,
      previewUrl,
      slugs: slugList,
    };
  } catch (err) {
    return { ok: false, output: String(err.stdout ?? err.stderr ?? err) };
  }
}

function runPublish(message, target, slug, slugs) {
  const check = runValidate();
  if (!check.ok) return { ok: false, output: `Validation failed:\n${check.output}` };
  return publishGit({ message, target, slug, slugs });
}

// ── HTTP server ─────────────────────────────────────────────────────────────

function createServer() {
  return http.createServer(async (req, res) => {
  if (!hostAllowed(req)) {
    res.writeHead(403, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: "forbidden host" }));
    return;
  }

  const mutating =
    req.method === "POST" || req.method === "DELETE" || req.method === "PUT" || req.method === "PATCH";
  if (mutating && req.headers.origin !== undefined && !LOOPBACK_ORIGIN_RE.test(String(req.headers.origin))) {
    res.writeHead(403, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: "forbidden origin" }));
    return;
  }

  const url = new URL(req.url, `http://${HOST}:${PORT}`);
  const send = (status, body, type = "application/json") => {
    res.writeHead(status, { "Content-Type": `${type}; charset=utf-8` });
    res.end(typeof body === "string" ? body : JSON.stringify(body));
  };

  try {
    if (url.pathname === "/" && req.method === "GET") {
      send(200, EDITOR_HTML, "text/html");
      return;
    }

    if (url.pathname === "/api/status" && req.method === "GET") {
      const dirty = listDirtySlugs();
      send(200, { branch: gitBranch(), ...dirty });
      return;
    }

    if (url.pathname === "/api/notes" && req.method === "GET") {
      send(200, listNotes(url.searchParams.get("q") ?? ""));
      return;
    }

    if (url.pathname === "/api/note" && req.method === "DELETE") {
      const slug = url.searchParams.get("slug") ?? "";
      if (!SLUG_RE.test(slug)) return send(400, { error: "invalid slug" });
      const removed = deleteNote(slug);
      if (!removed) return send(404, { error: "not found" });
      send(200, { ok: true, slug });
      return;
    }

    if (url.pathname === "/api/note" && req.method === "GET") {
      const slug = url.searchParams.get("slug") ?? "";
      if (!SLUG_RE.test(slug)) return send(400, { error: "invalid slug" });
      const note = readNote(slug);
      if (!note) return send(404, { error: "not found" });
      send(200, note);
      return;
    }

    if (url.pathname === "/api/note" && req.method === "POST") {
      const body = await readJson(req);
      const slug = body.slug ?? "";
      if (!SLUG_RE.test(slug)) return send(400, { error: "invalid slug (a-z, 0-9, hyphens)" });
      const previousSlug =
        typeof body.previousSlug === "string" && SLUG_RE.test(body.previousSlug)
          ? body.previousSlug
          : null;
      const sourceSlug = previousSlug ?? slug;
      const existing = readNote(sourceSlug);

      // Refuse to overwrite an edit made outside this session (another agent,
      // another browser tab, a git checkout).
      const conflict = checkConflict(sourceSlug, body.baseFrHash, body.baseEnHash);
      if (conflict) return send(409, { error: conflict });

      if (previousSlug && previousSlug !== slug) {
        const renamed = renameNote(previousSlug, slug);
        if (!renamed.ok) return send(409, { error: renamed.error });
      }

      const frontmatter = {
        ...(existing ? existing.frontmatter : {}),
        id: body.id || slug,
        order: existing ? existing.frontmatter.order ?? nextOrder() : nextOrder(),
        title: body.title || "",
        titleEn: body.titleEn || null,
        excerpt: body.excerpt || null,
        excerptEn: body.excerptEn || null,
        category: body.category || null,
        date: body.date || new Date().toISOString().slice(0, 10),
        status: ["draft", "review", "published"].includes(body.status) ? body.status : "published",
        slug,
      };
      writeNote({ slug, frontmatter, fr: body.fr ?? "", en: body.en ?? "" });
      send(200, { ok: true, slug, renamedFrom: previousSlug && previousSlug !== slug ? previousSlug : null });
      return;
    }

    if (url.pathname === "/api/validate" && req.method === "POST") {
      send(200, runValidate());
      return;
    }

    if (url.pathname === "/api/diff" && req.method === "GET") {
      const slug = url.searchParams.get("slug") ?? "";
      if (!SLUG_RE.test(slug)) return send(400, { error: "invalid slug" });
      send(200, runDiff(slug));
      return;
    }

    if (url.pathname === "/api/history" && req.method === "GET") {
      const slug = url.searchParams.get("slug") ?? "";
      if (!SLUG_RE.test(slug)) return send(400, { error: "invalid slug" });
      send(200, runHistory(slug, GIT_ROOT, CONTENT_DIR, url.searchParams.get("full") === "1"));
      return;
    }

    if (url.pathname === "/api/export" && req.method === "GET") {
      const slug = url.searchParams.get("slug") ?? "";
      if (!SLUG_RE.test(slug)) return send(400, { error: "invalid slug" });
      send(200, runExport(slug, url.searchParams.get("lang") === "en" ? "en" : "fr"));
      return;
    }

    if (url.pathname === "/api/image" && req.method === "POST") {
      const body = await readJson(req);
      send(200, saveImage({
        slug: body.slug ?? "",
        alt: body.alt,
        filename: body.filename,
        dataBase64: body.dataBase64,
      }));
      return;
    }

    if (url.pathname === "/api/publish" && req.method === "POST") {
      const body = await readJson(req);
      const message = body.message || "blog: update notes";
      const target = body.target === "preview" ? "preview" : "prod";
      const slug = typeof body.slug === "string" && SLUG_RE.test(body.slug) ? body.slug : null;
      const slugs = Array.isArray(body.slugs) ? body.slugs.filter((s) => typeof s === "string") : undefined;
      send(200, runPublish(message, target, slug, slugs));
      return;
    }

    send(404, { error: "not found" });
  } catch (err) {
    send(500, { error: String(err) });
  }
  });
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => {
      try {
        resolve(JSON.parse(data || "{}"));
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

const isMain =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (process.argv.includes("--help") || process.argv.includes("-h")) {
  console.log(`NFW local authoring server (local-first CMS).

Usage: pnpm author            # start on http://127.0.0.1:8787
       node scripts/authoring-server.mjs --help

Environment:
  NF_AUTHOR_PORT          listening port (default 8787)
  NF_AUTHOR_CONTENT_DIR   content root override (default content/blog; tests)

Endpoints (JSON, localhost only):
  GET    /api/notes        list notes
  GET    /api/note?slug=   read one note (FR + EN + frontmatter)
  POST   /api/note         create/update a note
  DELETE /api/note?slug=   delete FR + EN files
  GET    /api/status       git branch + dirty slugs
  POST   /api/validate     run build:blog + check:blog
  POST   /api/publish      validate, stage, commit (optional push)
`);
  process.exit(0);
}

if (isMain) {
  createServer().listen(PORT, HOST, () => {
    console.log(`\n  NFW authoring tool running at http://${HOST}:${PORT}\n  (localhost only - never deployed. Stop with Ctrl+C.)\n`);
  });
}

export {
  parseFrontmatter,
  wordCount,
  readNote,
  listNotes,
  writeNote,
  nextOrder,
  deleteNote,
  renameNote,
  checkConflict,
  hashContent,
  cleanGitEnv,
  createServer,
  saveImage,
  publishGit,
  runPublish,
  previewBranchName,
  upstreamRemote,
  runDiff,
  runHistory,
  runExport,
  listDirtySlugs,
  runValidate,
  CONTENT_DIR,
  SLUG_RE,
};

// ── Editor UI (self-contained HTML/CSS/JS) ─────────────────────────────────

// Editor UI lives in its own file so it is real HTML/CSS/JS (no template-literal escaping).
// The narration engine is one source shared with the public player
// (`lib/audio/narration-core.js`). It is inlined here with its `export ` prefixes
// stripped, so the standalone editor needs no module server and stays
// byte-identical to what the React player imports.
const NARRATION_CORE = fs
  .readFileSync(path.join(__dirname, "..", "lib", "audio", "narration-core.js"), "utf8")
  .replace(/^export /gm, "");
const EDITOR_HTML = fs
  .readFileSync(path.join(__dirname, "authoring-editor.html"), "utf8")
  .replace("// @@NARRATION_CORE@@", () => NARRATION_CORE);

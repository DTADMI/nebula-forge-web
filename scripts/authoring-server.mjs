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
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${process.pid}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmp, content, "utf8");
  fs.renameSync(tmp, filePath);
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

function listNotes() {
  return fs
    .readdirSync(CONTENT_DIR)
    .filter((f) => f.endsWith(".md") && !f.endsWith(".en.md"))
    .map((f) => {
      const slug = f.replace(/\.md$/, "");
      const note = readNote(slug);
      return {
        slug,
        title: note.frontmatter.title ?? slug,
        status: note.frontmatter.status ?? "published",
        category: note.frontmatter.category ?? "",
        date: note.frontmatter.date ?? "",
        order: note.frontmatter.order ?? 0,
        words: note.words,
      };
    })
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

function publishGit({ message, target, slug, root = GIT_ROOT, contentDir = CONTENT_DIR }) {
  try {
    const dirty = listDirtySlugs(root);
    const others = slug ? dirty.slugs.filter((s) => s !== slug) : dirty.slugs;

    // Stage only the selected note (FR + EN) plus the regenerated data file.
    // lib/blog-posts.generated.ts reflects every saved note, so warn when other
    // notes are also uncommitted - their content would ride along in this commit.
    const addPaths = ["lib/blog-posts.generated.ts"];
    if (slug) {
      const frPath = path.relative(root, path.join(contentDir, `${slug}.md`));
      const enPath = path.relative(root, path.join(contentDir, `${slug}.en.md`));
      if (fs.existsSync(path.join(root, frPath))) addPaths.push(frPath);
      if (fs.existsSync(path.join(root, enPath))) addPaths.push(enPath);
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
      branch = previewBranchName(slug);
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
    };
  } catch (err) {
    return { ok: false, output: String(err.stdout ?? err.stderr ?? err) };
  }
}

function runPublish(message, target, slug) {
  const check = runValidate();
  if (!check.ok) return { ok: false, output: `Validation failed:\n${check.output}` };
  return publishGit({ message, target, slug });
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
      send(200, listNotes());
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

    if (url.pathname === "/api/publish" && req.method === "POST") {
      const body = await readJson(req);
      const message = body.message || "blog: update notes";
      const target = body.target === "preview" ? "preview" : "prod";
      const slug = typeof body.slug === "string" && SLUG_RE.test(body.slug) ? body.slug : null;
      send(200, runPublish(message, target, slug));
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
  publishGit,
  runPublish,
  previewBranchName,
  upstreamRemote,
  runDiff,
  listDirtySlugs,
  runValidate,
  CONTENT_DIR,
  SLUG_RE,
};

// ── Editor UI (self-contained HTML/CSS/JS) ─────────────────────────────────

const EDITOR_HTML = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>NFW - Notes editor</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body { margin:0; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; background:#0b0d10; color:#e5e7eb; }
  header { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:12px 16px; border-bottom:1px solid #1f2937; background:#111418; position:sticky; top:0; z-index:10; }
  header h1 { font-size:16px; margin:0; }
  header .actions { display:flex; gap:8px; }
  button { cursor:pointer; border:1px solid #374151; background:#1f2937; color:#e5e7eb; padding:8px 14px; border-radius:8px; font-size:13px; }
  button:hover { background:#374151; }
  button.primary { background:#2563eb; border-color:#2563eb; }
  button.primary:hover { background:#1d4ed8; }
  button.warn { background:#7c2d12; border-color:#9a3412; }
  button.warn:hover { background:#9a3412; }
  .wrap { display:grid; grid-template-columns:280px 1fr 1fr; height:calc(100vh - 49px); }
  .wrap.preview-on { grid-template-columns:280px 1fr 1fr 1fr; }
  #sidebar { display:flex; flex-direction:column; min-width:0; border-right:1px solid #1f2937; }
  .filters { display:flex; flex-direction:column; gap:6px; padding:8px; border-bottom:1px solid #1f2937; }
  .filters input, .filters select { background:#0b0d10; color:#e5e7eb; border:1px solid #374151; border-radius:6px; padding:6px 8px; font-size:12px; }
  #list { flex:1; overflow-y:auto; padding:8px; }
  #list .note { padding:8px 10px; border-radius:8px; margin-bottom:4px; cursor:pointer; }
  #list .note:hover { background:#1f2937; }
  #list .note.active { background:#1e3a5f; }
  #list .note .t { font-size:13px; font-weight:600; }
  #list .note .m { font-size:11px; color:#9ca3af; }
  .badge { display:inline-block; font-size:10px; padding:1px 6px; border-radius:999px; margin-left:6px; vertical-align:1px; }
  .badge.draft { background:#7c2d12; color:#fdba74; }
  .badge.published { background:#14532d; color:#86efac; }
  .badge.review { background:#1e3a8a; color:#93c5fd; }
  .col { display:flex; flex-direction:column; min-width:0; }
  .col + .col { border-left:1px solid #1f2937; }
  .col-head { padding:8px 12px; font-size:12px; font-weight:600; color:#9ca3af; border-bottom:1px solid #1f2937; display:flex; justify-content:space-between; align-items:center; }
  textarea { flex:1; background:#0b0d10; color:#e5e7eb; border:none; outline:none; padding:12px; font-family:ui-monospace, "Cascadia Code", Consolas, monospace; font-size:13px; resize:none; line-height:1.5; }
  #preview { flex:1; overflow-y:auto; padding:16px 20px; background:#101418; line-height:1.6; font-size:15px; }
  #preview h1,#preview h2,#preview h3 { line-height:1.25; }
  #preview h2 { font-size:22px; margin-top:26px; }
  #preview h3 { font-size:18px; margin-top:18px; }
  #preview blockquote { border-left:3px solid #374151; margin:12px 0; padding:2px 14px; color:#9ca3af; font-style:italic; }
  #preview table { border-collapse:collapse; width:100%; margin:12px 0; }
  #preview th,#preview td { border:1px solid #374151; padding:6px 10px; text-align:left; }
  #preview hr { border:none; border-top:1px solid #374151; margin:20px 0; }
  #preview a { color:#60a5fa; }
  .meta { display:grid; grid-template-columns:1fr 1fr; gap:8px; padding:10px 12px; border-bottom:1px solid #1f2937; background:#111418; }
  .meta label { font-size:11px; color:#9ca3af; display:flex; flex-direction:column; gap:3px; }
  .meta input, .meta select { background:#0b0d10; color:#e5e7eb; border:1px solid #374151; border-radius:6px; padding:6px 8px; font-size:13px; }
  .meta .full { grid-column:1 / -1; }
  #log { position:fixed; bottom:0; left:0; right:0; background:#111418; border-top:1px solid #1f2937; padding:8px 14px; font-family:ui-monospace, monospace; font-size:12px; white-space:pre-wrap; max-height:160px; overflow-y:auto; display:none; }
  @media (max-width: 900px) {
    header { flex-wrap:wrap; }
    .wrap, .wrap.preview-on { grid-template-columns:1fr; height:auto; }
    #sidebar { border-right:none; border-bottom:1px solid #1f2937; }
    #list { max-height:220px; }
    .col + .col { border-left:none; border-top:1px solid #1f2937; }
    textarea { min-height:320px; }
  }
</style>
</head>
<body>
<header>
  <h1>NFW - Notes editor</h1>
  <div class="actions">
    <button id="newBtn" onclick="newNote()">+ Nouvelle note</button>
    <button onclick="saveNote()">💾 Enregistrer</button>
    <button id="previewBtn" onclick="togglePreview()">👁 Aperçu</button>
    <button onclick="validate()">✓ Valider</button>
    <button class="warn" onclick="deleteCurrent()">🗑 Supprimer</button>
    <button onclick="showDiff()">≠ Diff</button>
    <button id="previewPublishBtn" onclick="publish('preview')">👁 Publier preview</button>
    <button class="primary" onclick="publish('prod')">🚀 Publier prod</button>
  </div>
</header>
<div class="wrap" id="wrap">
  <div id="sidebar">
    <div class="filters">
      <input id="search" placeholder="Rechercher (titre, slug, catégorie)" oninput="renderList()">
      <select id="statusFilter" onchange="renderList()">
        <option value="all">Toutes les notes</option>
        <option value="draft">Brouillons</option>
        <option value="review">En relecture</option>
        <option value="published">Publiées</option>
        <option value="dirty">Modifiées (git)</option>
      </select>
      <div id="gitinfo" style="font-size:11px;color:#6b7280"></div>
    </div>
    <div id="list"></div>
  </div>
  <div class="col">
    <div class="col-head"><span>Métadonnées</span></div>
    <div class="meta">
      <label>Titre FR<input id="f_title" oninput="onTitleInput()"></label>
      <label>Titre EN<input id="f_titleEn"></label>
      <label class="full">Slug (modifiable : renomme FR + EN)<input id="f_slug" oninput="onSlugInput()" spellcheck="false"></label>
      <label>Catégorie<input id="f_category" list="cats"></label>
      <datalist id="cats"><option>Économie politique</option><option>Démocratie & société</option><option>Santé</option><option>Urbanisme & société</option><option>Philosophie politique</option></datalist>
      <label>Date<input id="f_date" type="date"></label>
      <label>Statut<select id="f_status"><option value="draft">draft</option><option value="review">review</option><option value="published">published</option></select></label>
      <label>Extrait FR<input id="f_excerpt"></label>
      <label>Extrait EN<input id="f_excerptEn"></label>
    </div>
    <div class="col-head"><span>Français (FR)</span><span id="fr_words"></span></div>
    <textarea id="editor_fr" spellcheck="false" oninput="onEdit()"></textarea>
  </div>
  <div class="col">
    <div class="col-head"><span>English (EN)</span><span id="en_words"></span></div>
    <textarea id="editor_en" spellcheck="false" oninput="onEdit()"></textarea>
  </div>
  <div class="col" style="display:none" id="previewCol">
    <div class="col-head"><span>Aperçu (FR)</span><button onclick="togglePreview()">masquer</button></div>
    <div id="preview"></div>
  </div>
</div>
<div id="log"></div>

<script>
var notes = [];
var currentSlug = null;
var dirty = false;
var loading = false;
var dirtySlugs = [];
var gitBranchName = "";
var baseFrHash = null;
var baseEnHash = null;
var autoSlug = true;

function $(id){ return document.getElementById(id); }

function log(msg, ok){ var l=$("log"); l.style.display="block"; l.textContent = msg; l.style.color = ok===false ? "#f87171" : "#9ca3af"; }

function markClean(){ dirty = false; $("newBtn").textContent = "+ Nouvelle note"; }
function markDirty(){ if(loading) return; dirty = true; $("newBtn").textContent = "+ Nouvelle note •"; }

async function api(path, opts){ var r = await fetch(path, opts); return await r.json(); }

async function loadData(){
  notes = await api("/api/notes");
  var st = await api("/api/status");
  dirtySlugs = st.slugs || [];
  gitBranchName = st.branch || "";
  $("gitinfo").textContent = "git: " + gitBranchName + (dirtySlugs.length ? " · " + dirtySlugs.length + " note(s) modifiee(s)" : " · propre");
  renderList();
}

function renderList(){
  var q = ($("search").value || "").toLowerCase().trim();
  var filter = $("statusFilter").value;
  var list = $("list"); list.innerHTML = "";
  var shown = 0;
  notes.forEach(function(n){
    if(q && !((n.title+" "+n.slug+" "+(n.category||"")).toLowerCase().includes(q))) return;
    if(filter === "draft" && n.status !== "draft") return;
    if(filter === "review" && n.status !== "review") return;
    if(filter === "published" && n.status === "draft") return;
    if(filter === "dirty" && dirtySlugs.indexOf(n.slug) < 0) return;
    shown++;
    var el = document.createElement("div");
    el.className = "note" + (n.slug === currentSlug ? " active" : "");
    var badge = '<span class="badge ' + n.status + '">' + n.status + "</span>";
    var dirt = dirtySlugs.indexOf(n.slug) >= 0 ? ' <span class="badge" style="background:#78350f;color:#fcd34d">git</span>' : "";
    el.innerHTML = '<div class="t">' + escapeHtml(n.title) + badge + dirt + "</div>" +
      '<div class="m">' + n.date + " · " + n.words + " mots · " + escapeHtml(n.category) + "</div>";
    el.onclick = function(){ openNote(n.slug); };
    list.appendChild(el);
  });
  if(!shown){ list.innerHTML = '<div style="padding:10px;color:#6b7280;font-size:12px">Aucune note.</div>'; }
}

async function openNote(slug){
  if(dirty && !confirm("Modifications non enregistrees. Continuer et les perdre ?")) return;
  currentSlug = slug;
  loading = true;
  var note = await api("/api/note?slug=" + encodeURIComponent(slug));
  $("f_title").value = note.frontmatter.title || "";
  $("f_titleEn").value = note.frontmatter.titleEn || "";
  $("f_slug").value = note.slug;
  $("f_category").value = note.frontmatter.category || "";
  $("f_date").value = note.frontmatter.date || "";
  $("f_status").value = note.frontmatter.status || "published";
  $("f_excerpt").value = note.frontmatter.excerpt || "";
  $("f_excerptEn").value = note.frontmatter.excerptEn || "";
  $("editor_fr").value = note.fr;
  $("editor_en").value = note.en;
  baseFrHash = note.frHash || null;
  baseEnHash = note.enHash || null;
  autoSlug = false;
  loading = false;
  onEdit();
  markClean();
  renderList();
}

function newNote(){
  if(dirty && !confirm("Modifications non enregistrees. Continuer et les perdre ?")) return;
  currentSlug = null;
  loading = true;
  ["f_title","f_titleEn","f_excerpt","f_excerptEn"].forEach(function(id){ $(id).value = ""; });
  $("f_slug").value = "";
  $("f_category").value = "Économie politique";
  $("f_date").value = new Date().toISOString().slice(0,10);
  $("f_status").value = "draft";
  $("editor_fr").value = "";
  $("editor_en").value = "";
  baseFrHash = null;
  baseEnHash = null;
  autoSlug = true;
  loading = false;
  onEdit();
  markClean();
  renderList();
}

async function saveNote(){
  var slug = $("f_slug").value.trim();
  if(!slug){ log("Renseigne un slug (a-z, 0-9, tirets).", false); return; }
  if(!/^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(slug)){ log("Slug invalide (a-z, 0-9, tirets).", false); return; }
  var body = {
    slug: slug,
    id: slug,
    previousSlug: currentSlug,
    baseFrHash: baseFrHash,
    baseEnHash: baseEnHash,
    title: $("f_title").value,
    titleEn: $("f_titleEn").value,
    excerpt: $("f_excerpt").value,
    excerptEn: $("f_excerptEn").value,
    category: $("f_category").value,
    date: $("f_date").value,
    status: $("f_status").value,
    fr: $("editor_fr").value,
    en: $("editor_en").value
  };
  var r = await api("/api/note", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify(body) });
  if(r.ok){
    log("Enregistre: " + r.slug + (r.renamedFrom ? " (renomme depuis " + r.renamedFrom + ")" : ""));
    currentSlug = r.slug;
    markClean();
    await openNote(r.slug);
    loadData();
  }
  else { log("Erreur: " + (r.error || "inconnue"), false); }
}

function slugify(s){
  return String(s||"").normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLowerCase()
    .replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,90).replace(/-+$/g,"");
}

function onTitleInput(){
  if(currentSlug === null && autoSlug){ $("f_slug").value = slugify($("f_title").value); }
}

function onSlugInput(){
  autoSlug = false;
  $("f_slug").value = $("f_slug").value.toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"");
}

async function deleteCurrent(){
  if(!currentSlug){ log("Aucune note selectionnee.", false); return; }
  if(!confirm("Supprimer definitivement " + currentSlug + " (FR + EN) ?")) return;
  var r = await api("/api/note?slug=" + encodeURIComponent(currentSlug), { method:"DELETE" });
  if(r.ok){ log("Supprime: " + currentSlug); currentSlug = null; markClean(); loadData(); }
  else { log("Erreur: " + (r.error || "inconnue"), false); }
}

async function validate(){
  log("Validation en cours...");
  var r = await api("/api/validate", { method:"POST" });
  log(r.output, r.ok);
}

async function publish(target){
  var targetLabel = target === "preview" ? "PREVIEW" : "PROD";
  var scope = currentSlug || "toutes les notes modifiees";
  var msg = prompt("Message de commit:", "blog: update " + (currentSlug || "notes"));
  if(!msg) return;
  if(target === "prod" && !confirm("Publier en PROD (push sur la branche principale) ?")) return;
  log("Publication " + targetLabel + " en cours (" + scope + ")...");
  var r = await api("/api/publish", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ message: msg, slug: currentSlug, target: target }) });
  log(r.output || (r.ok ? "Publie." : "Echec."), r.ok);
  loadData();
}

async function showDiff(){
  if(!currentSlug){ log("Selectionne une note pour voir son diff.", false); return; }
  log("Diff pour " + currentSlug + "...");
  var r = await api("/api/diff?slug=" + encodeURIComponent(currentSlug));
  log(r.output || "(aucun changement non committe)", r.ok);
}

function togglePreview(){
  var c=$("previewCol");
  var on = c.style.display === "none";
  c.style.display = on ? "" : "none";
  $("wrap").className = "wrap" + (on ? " preview-on" : "");
  $("previewBtn").textContent = on ? "👁 Masquer" : "👁 Aperçu";
  onEdit();
}

function onEdit(){
  $("fr_words").textContent = $("editor_fr").value.trim().split(/\\s+/).filter(Boolean).length + " mots";
  $("en_words").textContent = $("editor_en").value.trim().split(/\\s+/).filter(Boolean).length + " mots";
  $("preview").innerHTML = renderMarkdown($("editor_fr").value);
  markDirty();
}

window.addEventListener("beforeunload", function(e){ if(dirty){ e.preventDefault(); e.returnValue = ""; } });
window.addEventListener("keydown", function(e){ if((e.ctrlKey||e.metaKey) && e.key === "s"){ e.preventDefault(); saveNote(); } });

loadData();

function escapeHtml(s){ return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }

function inlineMd(s){
  s = s.replace(/\\\`([^\`]+)\\\`/g, "<code>$1</code>");
  s = s.replace(/\\*\\*([^*]+)\\*\\*/g, "<strong>$1</strong>");
  s = s.replace(/\\*([^*]+)\\*/g, "<em>$1</em>");
  s = s.replace(/\\[([^\\]]+)\\]\\(([^)]+)\\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  return s;
}

function renderMarkdown(md){
  var lines = escapeHtml(md).split("\\n");
  var out = []; var i = 0; var list = null; var para = [];
  function flushPara(){ if(para.length){ out.push("<p>" + para.join(" ") + "</p>"); para = []; } }
  function closeList(){ if(list){ out.push("</" + list + ">"); list = null; } }
  while(i < lines.length){
    var line = lines[i];
    var h = line.match(/^(#{2,4})\\s+(.*)$/);
    var hr = line.match(/^---\\s*$/);
    var ul = line.match(/^[-*]\\s+(.*)$/);
    var ol = line.match(/^\\d+\\.\\s+(.*)$/);
    var bq = line.match(/^>\\s?(.*)$/);
    var tbl = line.match(/^\\|.*\\|$/);
    if(h){ flushPara(); closeList(); out.push("<h" + h[1].length + ">" + inlineMd(h[2]) + "</h" + h[1].length + ">"); }
    else if(hr){ flushPara(); closeList(); out.push("<hr>"); }
    else if(tbl){ flushPara(); closeList(); out.push(renderTable(lines, i)); while(i < lines.length && /^\\|/.test(lines[i])) i++; i--; }
    else if(ul || ol){
      flushPara();
      var tag = ul ? "ul" : "ol";
      if(list !== tag){ closeList(); out.push("<" + tag + ">"); list = tag; }
      out.push("<li>" + inlineMd((ul||ol)[1]) + "</li>");
    }
    else if(bq){ flushPara(); closeList(); out.push("<blockquote>" + inlineMd(bq[1]) + "</blockquote>"); }
    else if(line.trim() === ""){ flushPara(); closeList(); }
    else { para.push(inlineMd(line)); }
    i++;
  }
  flushPara(); closeList();
  return out.join("\\n");
}

function renderTable(lines, start){
  var html = "<table>";
  var header = lines[start].split("|").map(function(c){return c.trim();}).filter(function(c,i,a){return !(i===0&&c==="")&&!(i===a.length-1&&c==="");});
  html += "<thead><tr>" + header.map(function(c){return "<th>" + c + "</th>";}).join("") + "</tr></thead><tbody>";
  var i = start + 1;
  if(i < lines.length && /^\\|\\s*:?-+/.test(lines[i])) i++; // skip separator
  for(; i < lines.length && /^\\|/.test(lines[i]); i++){
    var cells = lines[i].split("|").map(function(c){return c.trim();}).filter(function(c,idx,a){return !(idx===0&&c==="")&&!(idx===a.length-1&&c==="");});
    html += "<tr>" + cells.map(function(c){return "<td>" + c + "</td>";}).join("") + "</tr>";
  }
  html += "</tbody></table>";
  return html;
}

</script>
</body>
</html>`;

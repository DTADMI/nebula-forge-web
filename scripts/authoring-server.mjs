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
import { execSync } from "node:child_process";
import { parse, stringify } from "yaml";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const CONTENT_DIR = path.join(REPO_ROOT, "content", "blog");
const PORT = Number(process.env.NF_AUTHOR_PORT || 8787);
const HOST = "127.0.0.1";

const SLUG_RE = /^[a-z0-9][a-z0-9-]*[a-z0-9]$/;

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
  fs.writeFileSync(path.join(CONTENT_DIR, `${slug}.md`), fmText + fr.trim() + "\n", "utf8");
  fs.writeFileSync(path.join(CONTENT_DIR, `${slug}.en.md`), en.trim() + "\n", "utf8");
}

function nextOrder() {
  return listNotes().reduce((max, n) => Math.max(max, n.order || 0), 0) + 1;
}

function runValidate() {
  try {
    const buildOut = execSync("pnpm build:blog", { cwd: REPO_ROOT, encoding: "utf8" });
    const checkOut = execSync("pnpm check:blog", { cwd: REPO_ROOT, encoding: "utf8" });
    return { ok: true, output: `${buildOut.trim()}\n${checkOut.trim()}` };
  } catch (err) {
    return { ok: false, output: err.stdout ?? String(err) };
  }
}

function runPublish(message, push) {
  try {
    const check = runValidate();
    if (!check.ok) return { ok: false, output: `Validation failed:\n${check.output}` };
    const add = execSync('git add content/blog lib/blog-posts.generated.ts', { cwd: REPO_ROOT, encoding: "utf8" });
    const commit = execSync(`git commit -m ${JSON.stringify(message)}`, { cwd: REPO_ROOT, encoding: "utf8" });
    let pushOut = "";
    if (push) {
      pushOut = execSync("git push", { cwd: REPO_ROOT, encoding: "utf8" });
    }
    return { ok: true, output: `${commit.trim()}${pushOut ? "\n" + pushOut.trim() : ""}` };
  } catch (err) {
    return { ok: false, output: err.stdout ?? String(err) };
  }
}

// ── HTTP server ─────────────────────────────────────────────────────────────

const server = http.createServer(async (req, res) => {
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

    if (url.pathname === "/api/notes" && req.method === "GET") {
      send(200, listNotes());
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
      const existing = readNote(slug);
      const frontmatter = {
        id: body.id || slug,
        order: existing ? existing.frontmatter.order ?? nextOrder() : nextOrder(),
        title: body.title || "",
        titleEn: body.titleEn || null,
        excerpt: body.excerpt || null,
        excerptEn: body.excerptEn || null,
        category: body.category || null,
        date: body.date || new Date().toISOString().slice(0, 10),
        status: body.status === "draft" ? "draft" : "published",
        slug,
      };
      writeNote({ slug, frontmatter, fr: body.fr ?? "", en: body.en ?? "" });
      send(200, { ok: true, slug });
      return;
    }

    if (url.pathname === "/api/validate" && req.method === "POST") {
      send(200, runValidate());
      return;
    }

    if (url.pathname === "/api/publish" && req.method === "POST") {
      const body = await readJson(req);
      const message = body.message || "blog: update notes";
      send(200, runPublish(message, Boolean(body.push)));
      return;
    }

    send(404, { error: "not found" });
  } catch (err) {
    send(500, { error: String(err) });
  }
});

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

server.listen(PORT, HOST, () => {
  console.log(`\n  NFW authoring tool running at http://${HOST}:${PORT}\n  (localhost only - never deployed. Stop with Ctrl+C.)\n`);
});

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
  .wrap { display:grid; grid-template-columns:260px 1fr 1fr; height:calc(100vh - 49px); }
  #list { border-right:1px solid #1f2937; overflow-y:auto; padding:8px; }
  #list .note { padding:8px 10px; border-radius:8px; margin-bottom:4px; cursor:pointer; }
  #list .note:hover { background:#1f2937; }
  #list .note.active { background:#1e3a5f; }
  #list .note .t { font-size:13px; font-weight:600; }
  #list .note .m { font-size:11px; color:#9ca3af; }
  .badge { display:inline-block; font-size:10px; padding:1px 6px; border-radius:999px; margin-left:6px; vertical-align:1px; }
  .badge.draft { background:#7c2d12; color:#fdba74; }
  .badge.published { background:#14532d; color:#86efac; }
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
</style>
</head>
<body>
<header>
  <h1>NFW - Notes editor</h1>
  <div class="actions">
    <button id="newBtn" onclick="newNote()">+ Nouvelle note</button>
    <button onclick="saveNote()">💾 Enregistrer</button>
    <button onclick="validate()">✓ Valider</button>
    <button class="warn" onclick="publish()">🚀 Publier (git commit)</button>
  </div>
</header>
<div class="wrap">
  <div id="list"></div>
  <div class="col">
    <div class="col-head"><span>Métadonnées</span></div>
    <div class="meta">
      <label>Titre FR<input id="f_title"></label>
      <label>Titre EN<input id="f_titleEn"></label>
      <label class="full">Slug (lecture seule)<input id="f_slug" readonly></label>
      <label>Catégorie<input id="f_category" list="cats"></label>
      <datalist id="cats"><option>Économie politique</option><option>Démocratie & société</option><option>Santé</option><option>Urbanisme & société</option><option>Philosophie politique</option></datalist>
      <label>Date<input id="f_date" type="date"></label>
      <label>Statut<select id="f_status"><option value="published">published</option><option value="draft">draft</option></select></label>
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
    <div class="col-head"><span>Aperçu</span><button onclick="togglePreview()">masquer</button></div>
    <div id="preview"></div>
  </div>
</div>
<div id="log"></div>

<script>
var notes = [];
var currentSlug = null;

function $(id){ return document.getElementById(id); }

function log(msg, ok){ var l=$("log"); l.style.display="block"; l.textContent = msg; l.style.color = ok===false ? "#f87171" : "#9ca3af"; }

async function api(path, opts){ var r = await fetch(path, opts); return await r.json(); }

async function loadList(){
  notes = await api("/api/notes");
  var list = $("list"); list.innerHTML = "";
  notes.forEach(function(n){
    var el = document.createElement("div");
    el.className = "note" + (n.slug === currentSlug ? " active" : "");
    var badge = '<span class="badge ' + n.status + '">' + n.status + "</span>";
    el.innerHTML = '<div class="t">' + escapeHtml(n.title) + badge + "</div>" +
      '<div class="m">' + n.date + " · " + n.words + " mots · " + escapeHtml(n.category) + "</div>";
    el.onclick = function(){ openNote(n.slug); };
    list.appendChild(el);
  });
}

async function openNote(slug){
  currentSlug = slug;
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
  onEdit();
  loadList();
}

function newNote(){
  currentSlug = null;
  ["f_title","f_titleEn","f_excerpt","f_excerptEn"].forEach(function(id){ $(id).value = ""; });
  $("f_slug").value = "";
  $("f_category").value = "Économie politique";
  $("f_date").value = new Date().toISOString().slice(0,10);
  $("f_status").value = "draft";
  $("editor_fr").value = "";
  $("editor_en").value = "";
  onEdit();
}

async function saveNote(){
  var slug = $("f_slug").value.trim();
  if(!slug){ log("Renseigne un slug (a-z, 0-9, tirets).", false); return; }
  if(!/^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(slug)){ log("Slug invalide (a-z, 0-9, tirets).", false); return; }
  var body = {
    slug: slug,
    id: slug,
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
  if(r.ok){ log("Enregistré: " + slug); currentSlug = slug; loadList(); }
  else { log("Erreur: " + (r.error || "inconnue"), false); }
}

async function validate(){
  log("Validation en cours...");
  var r = await api("/api/validate", { method:"POST" });
  log(r.output, r.ok);
}

async function publish(){
  var msg = prompt("Message de commit:", "blog: update " + (currentSlug || "notes"));
  if(!msg) return;
  var push = confirm("Pousser (git push) après le commit ?");
  log("Publication en cours...");
  var r = await api("/api/publish", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ message: msg, push: push }) });
  log(r.output, r.ok);
}

function togglePreview(){ var c=$("previewCol"); c.style.display = c.style.display==="none" ? "" : "none"; }

function onEdit(){
  $("fr_words").textContent = $("editor_fr").value.trim().split(/\\s+/).filter(Boolean).length + " mots";
  $("en_words").textContent = $("editor_en").value.trim().split(/\\s+/).filter(Boolean).length + " mots";
  $("preview").innerHTML = renderMarkdown($("editor_fr").value);
}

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

loadList();
</script>
</body>
</html>`;

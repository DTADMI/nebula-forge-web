#!/usr/bin/env node
/**
 * check-internal-links.mjs - validate every internal link in NFW.
 *
 * The existing blog link guard (`check-blog-links.mjs`) only checks
 * `/blog/<slug>` and `/glossaire#<anchor>`. It missed the class of defect where
 * a note links to a route with an accent (`/simulateur-federal` was written
 * `/simulateur-federal` -> `/simulateur-federal`) or to a route that does not
 * exist at all (`/simulateur` instead of `/simulator`). Both 404 in production.
 *
 * This guard derives the real route tree from `app/**\/page.tsx`, resolves
 * dynamic segments (`[slug]`), and checks every internal link found in:
 *   - content/blog/*.md (French and English notes)
 *   - app/, components/, lib/ (href="...", href: "...", url: "/...")
 *   - lib/i18n/translations/*.ts (internal paths embedded in copy)
 *
 * Anchors and query strings are ignored for route resolution; external links
 * (http, mailto, tel) are skipped.
 *
 * Usage:
 *   node scripts/check-internal-links.mjs
 *   node scripts/check-internal-links.mjs --json
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const APP = path.join(ROOT, "app");

function walk(dir, filter, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, filter, out);
    else if (filter(full)) out.push(full);
  }
  return out;
}

// --- Route tree -----------------------------------------------------------
// Route groups like `(marketing)` do not appear in the URL, so strip them.
function normalizeRoute(rel) {
  const parts = rel
    .split("/")
    .filter((segment) => segment.length > 0 && !/^\(.*\)$/.test(segment));
  return "/" + parts.join("/");
}

const routePatterns = [
  ...new Set(
    walk(APP, (f) => f.endsWith("page.tsx")).map((f) =>
      normalizeRoute(path.relative(APP, path.dirname(f)))
    )
  ),
].sort();

function routeExists(link) {
  const clean = link.split("#")[0].split("?")[0];
  if (clean === "" || clean === "/") return true;
  for (const route of routePatterns) {
    if (route.includes("[")) {
      const escaped = route.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const rx = new RegExp("^" + escaped.replace(/\\\[[^\]]+\\\]/g, "[^/]+") + "$");
      if (rx.test(clean)) return true;
    } else if (route === clean) {
      return true;
    }
  }
  return false;
}

// --- Link extraction ------------------------------------------------------
const problems = [];
const seen = new Set();

// Static assets, not routes. `/audio-voices/` holds the local neural voice
// (NF-AUDIO-002): the files are BUILD ARTIFACTS, fetched and checksum-verified by
// `scripts/fetch-audio-voices.mjs` before `build`/`dev`, and deliberately not
// committed, so this guard cannot see them in `public/`. The script is its
// guard, not this one.
const ASSET_PREFIXES = ["/images/", "/fonts/", "/icons/", "/_next/", "/audio-voices", "/audio/blog"];

function record(file, link) {
  if (!link.startsWith("/")) return; // external or relative-to-file
  if (link.startsWith("//")) return; // protocol-relative
  if (ASSET_PREFIXES.some((prefix) => link.startsWith(prefix))) return;
  // A dot in the last segment means a file (asset), not a route.
  const last = link.split("/").pop() || "";
  if (last.includes(".")) return;
  if (!routeExists(link)) {
    const key = `${file}::${link}`;
    if (!seen.has(key)) {
      seen.add(key);
      problems.push({ file: path.relative(ROOT, file), link });
    }
  }
}

const mdFiles = walk(path.join(ROOT, "content", "blog"), (f) => f.endsWith(".md"));
for (const file of mdFiles) {
  const text = fs.readFileSync(file, "utf8");
  for (const match of text.matchAll(/\]\((\/[^)\s]*)\)/g)) record(file, match[1]);
}

const codeFiles = [
  ...walk(path.join(ROOT, "app"), (f) => /\.(tsx|ts)$/.test(f)),
  ...walk(path.join(ROOT, "components"), (f) => /\.(tsx|ts)$/.test(f)),
  ...walk(path.join(ROOT, "lib"), (f) => /\.(tsx|ts)$/.test(f)),
];
for (const file of codeFiles) {
  const text = fs.readFileSync(file, "utf8");
  for (const match of text.matchAll(/href=["'](\/[^"'#?]*)["']/g)) record(file, match[1]);
  for (const match of text.matchAll(/href:\s*["'](\/[^"'#?]*)["']/g)) record(file, match[1]);
  for (const match of text.matchAll(/url:\s*["'](\/[^"'#?]*)["']/g)) record(file, match[1]);
  for (const match of text.matchAll(/["'`](\/[a-z][a-z0-9-]*(?:\/[a-z0-9-]+)*)["'`]/g)) {
    record(file, match[1]);
  }
}

// --- Report ---------------------------------------------------------------
if (process.argv.includes("--json")) {
  console.log(JSON.stringify({ routes: routePatterns, problems }, null, 2));
} else if (problems.length === 0) {
  console.log(
    `Internal link guard passed: ${routePatterns.length} routes, ${mdFiles.length} blog notes, ${codeFiles.length} code files.`
  );
} else {
  console.error(`Internal link guard failed with ${problems.length} broken link(s):`);
  for (const p of problems) console.error(`- ${p.file}: "${p.link}" does not match any route`);
  process.exit(1);
}

#!/usr/bin/env node
/**
 * audit-blog-outbound-links.mjs - liveness of every outbound URL in the blog corpus.
 *
 * Why this exists
 * ---------------
 * `audit-blog-source-links.mjs` measures how many source entries *carry* a link.
 * It does not check that the link still resolves. A citation to a report that now
 * returns 404 is a broken promise to the reader: the note claims a source that
 * cannot be reached. This audit closes that gap. It is advisory (network checks
 * are flaky in CI), and can be promoted to `--strict` once the corpus is clean.
 *
 * It scans both the French note and its `.en.md` twin, extracts markdown links and
 * bare URLs, deduplicates them, and issues a bounded GET per URL.
 *
 * Usage:
 *   node scripts/audit-blog-outbound-links.mjs               # summary + problems
 *   node scripts/audit-blog-outbound-links.mjs --json         # machine-readable
 *   node scripts/audit-blog-outbound-links.mjs --write        # write the markdown report
 *   node scripts/audit-blog-outbound-links.mjs --strict       # exit 1 on a broken link
 */

import fs from "node:fs";
import path from "node:path";

const CONTENT_DIR = path.resolve("content/blog");
const REPORT_PATH = path.resolve("docs/technical/blog-outbound-links-audit.md");
const TIMEOUT_MS = 15000;
const CONCURRENCY = 6;
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

const files = fs
  .readdirSync(CONTENT_DIR)
  .filter((f) => f.endsWith(".md"))
  .sort();

/** Extract unique URLs from a markdown text, trimming trailing punctuation. */
function extractUrls(text) {
  const found = new Set();
  for (const match of text.matchAll(/https?:\/\/[^\s)>"'\]]+/gu)) {
    const url = match[0].replace(/[.,;:]+$/u, "");
    found.add(url);
  }
  return [...found];
}

const byUrl = new Map();
for (const file of files) {
  const text = fs.readFileSync(path.join(CONTENT_DIR, file), "utf8");
  for (const url of extractUrls(text)) {
    if (!byUrl.has(url)) byUrl.set(url, []);
    byUrl.get(url).push(file.replace(/\.en\.md$|\.md$/u, ""));
  }
}

const urls = [...byUrl.keys()].sort();

async function probe(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: { "user-agent": UA, accept: "*/*" },
    });
    // Read and discard a small amount so the socket closes cleanly.
    await res.arrayBuffer().catch(() => {});
    return { url, status: res.status };
  } catch (error) {
    return { url, status: 0, error: error?.name === "AbortError" ? "timeout" : String(error?.message ?? error) };
  } finally {
    clearTimeout(timer);
  }
}

const results = [];
for (let i = 0; i < urls.length; i += CONCURRENCY) {
  const batch = urls.slice(i, i + CONCURRENCY);
  const settled = await Promise.all(batch.map(probe));
  results.push(...settled);
  process.stderr.write(`  checked ${Math.min(i + CONCURRENCY, urls.length)}/${urls.length}\r`);
}
process.stderr.write("\n");

const classify = (r) => {
  if (r.status >= 200 && r.status < 400) return "ok";
  if ([401, 403, 406, 429].includes(r.status)) return "blocked";
  if (r.status === 0) return "error";
  return "broken";
};

const problems = results
  .map((r) => ({ ...r, verdict: classify(r), notes: byUrl.get(r.url) }))
  .filter((r) => r.verdict !== "ok");

if (process.argv.includes("--json")) {
  console.log(JSON.stringify({ total: urls.length, problems }, null, 2));
} else {
  const ok = results.length - problems.length;
  console.log(`URLs sortantes : ${ok}/${urls.length} resolvent (${((ok / urls.length) * 100 || 0).toFixed(1)} %)`);
  if (problems.length === 0) {
    console.log("Aucun lien sortant casse, bloque ou injoignable.");
  } else {
    console.log(`\n${problems.length} lien(s) a verifier :`);
    for (const p of problems) {
      console.log(`  [${p.verdict}${p.status ? " " + p.status : p.error ? " " + p.error : ""}] ${p.url}`);
      console.log(`        ${[...new Set(p.notes)].join(", ")}`);
    }
  }
}

if (process.argv.includes("--write")) {
  const ok = results.length - problems.length;
  const lines = [
    "# Audit de vivacite des liens sortants du blog",
    "",
    "> **Proprietaire** : Nebula Forge Web  ",
    "> **Derniere mise a jour** : " + new Date().toISOString().slice(0, 10) + "  ",
    "> **Genere par** : `node scripts/audit-blog-outbound-links.mjs --write`",
    "",
    "Chaque lien sortant cite dans une note FR ou EN a ete ouvert une fois. Un",
    "lien casse est une source que le lecteur ne peut pas atteindre : c'est une",
    "tache, pas un detail.",
    "",
    "## Resume",
    "",
    "| Mesure | Valeur |",
    "| --- | --- |",
    `| URLs sortantes uniques | ${urls.length} |`,
    `| Resolvent | ${ok} |`,
    `| A verifier | ${problems.length} |`,
    "",
    "## Liens a verifier",
    "",
  ];
  if (problems.length === 0) {
    lines.push("Aucun.");
  } else {
    lines.push("| Verdict | Statut | URL | Notes |");
    lines.push("| --- | --- | --- | --- |");
    for (const p of problems.sort((a, b) => a.verdict.localeCompare(b.verdict))) {
      const status = p.status || p.error || "";
      lines.push(`| ${p.verdict} | ${status} | ${p.url} | ${[...new Set(p.notes)].map((n) => `\`${n}\``).join(", ")} |`);
    }
  }
  lines.push("");
  fs.writeFileSync(REPORT_PATH, lines.join("\n") + "\n");
  console.log(`Rapport ecrit dans ${path.relative(process.cwd(), REPORT_PATH)}`);
}

if (process.argv.includes("--strict") && problems.some((p) => p.verdict === "broken")) {
  console.error("Liens sortants casses detectes.");
  process.exit(1);
}

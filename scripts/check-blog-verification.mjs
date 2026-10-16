#!/usr/bin/env node
// check-blog-verification.mjs - keep verification caveats and the backlog in sync.
//
// WHY (rule established 2026-10-16): every unsourced or not-yet-opened claim must
// be verified immediately or tracked, and a published note that carries a
// `> **Vérification à compléter :**` / `> **Verification to complete:**` caveat must
// have a row in docs/technical/blog-verification-backlog.md. Before this guard the
// link was only a written rule, so it could silently rot.
//
// Checks:
//   1. a caveat present in one language only is a parity defect;
//   2. a note with a caveat must have a backlog row (no orphan caveat);
//   3. a backlog row must point to a real note (no dead reference);
//   4. a backlog row must point to a note that actually carries a caveat.
//
// Usage: node scripts/check-blog-verification.mjs

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const CONTENT_DIR = path.resolve("content/blog");
const BACKLOG = path.resolve("docs/technical/blog-verification-backlog.md");
const CAVEAT = /^>\s*\*\*(?:V[ée]rification à compl[ée]ter|Verification to complete)/imu;

/**
 * Pure rule set. Returns failure strings (empty when the system is coherent).
 * @param {{notes: Array<{slug:string, caveatFr:boolean, caveatEn:boolean}>, waitingSlugs:string[], existingSlugs:Set<string>|string[]}} input
 */
export function findVerificationFailures({ notes, waitingSlugs, existingSlugs }) {
  const failures = [];
  const waiting = new Set(waitingSlugs);
  const existing = new Set(existingSlugs);
  const bySlug = new Map(notes.map((n) => [n.slug, n]));

  for (const note of notes) {
    if (note.caveatFr !== note.caveatEn) {
      failures.push(`${note.slug}: verification caveat present in one language only`);
    }
    if ((note.caveatFr || note.caveatEn) && !waiting.has(note.slug)) {
      failures.push(`${note.slug}: has a verification caveat but no row in the verification backlog`);
    }
  }
  for (const slug of waiting) {
    if (!existing.has(slug)) {
      failures.push(`backlog references unknown note "${slug}"`);
      continue;
    }
    const note = bySlug.get(slug);
    if (note && !(note.caveatFr || note.caveatEn)) {
      failures.push(`${slug}: tracked in the verification backlog but carries no verification caveat`);
    }
  }
  return failures;
}

export function readState() {
  const files = fs
    .readdirSync(CONTENT_DIR)
    .filter((f) => f.endsWith(".md") && !f.endsWith(".en.md"))
    .sort();
  const notes = [];
  const existingSlugs = new Set();
  for (const f of files) {
    const slug = f.replace(/\.md$/, "");
    existingSlugs.add(slug);
    const fr = fs.readFileSync(path.join(CONTENT_DIR, f), "utf8");
    const enPath = path.join(CONTENT_DIR, `${slug}.en.md`);
    const en = fs.existsSync(enPath) ? fs.readFileSync(enPath, "utf8") : "";
    notes.push({ slug, caveatFr: CAVEAT.test(fr), caveatEn: en ? CAVEAT.test(en) : false });
  }
  const backlog = fs.existsSync(BACKLOG) ? fs.readFileSync(BACKLOG, "utf8") : "";
  const waitingSection = backlog.split(/^##\s+En attente\s*$/m)[1]?.split(/^##\s+/m)[0] ?? "";
  const waitingSlugs = [
    ...new Set([...waitingSection.matchAll(/`([a-z0-9][a-z0-9-]+)`/g)].map((m) => m[1])),
  ];
  return { notes, waitingSlugs, existingSlugs };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const failures = findVerificationFailures(readState());
  if (failures.length > 0) {
    console.error(`Blog verification guard failed with ${failures.length} issue(s):`);
    for (const f of failures) console.error(`- ${f}`);
    process.exit(1);
  }
  console.log("Blog verification guard passed (caveats and backlog are in sync).");
}

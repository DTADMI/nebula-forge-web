#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * validate-workflows.mjs — GitHub Actions workflow YAML validator
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * Validates all .github/workflows/*.yml for:
 *   1. Valid YAML syntax (parse check)
 *   2. Mandatory 'name' key
 *   3. 'permissions' must not be empty or null
 *   4. 'on' trigger event must be a valid mapping
 *   5. No duplicate keys
 *   6. 'jobs' must be a non-empty mapping
 *
 * Usage: node scripts/validate-workflows.mjs
 * Exit:  0 = all clean | 1 = errors found
 *
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { readFileSync, readdirSync } from "node:fs";
import { join, basename } from "node:path";
import { parse, YAMLParseError } from "yaml";

const WORKFLOW_DIR = ".github/workflows";
let errors = 0;

function err(file, msg) {
  console.error(`  ❌ ${file}: ${msg}`);
  errors++;
}

/**
 * Check for the specific bug pattern that caused the CI failure:
 * empty `permissions:` key followed by orphaned permission values.
 */
function validatePermissions(file, doc) {
  if (!doc) return;

  if ("permissions" in doc) {
    const p = doc.permissions;
    if (p === null || p === undefined) {
      err(file, "permissions: is null/undefined — must be a mapping (e.g. 'contents: read') or remove the key entirely");
      return;
    }
    if (typeof p !== "object") {
      err(file, "permissions: must be a mapping, got " + typeof p);
      return;
    }
    if (Array.isArray(p)) {
      err(file, "permissions: must be a mapping, got array");
      return;
    }
    if (Object.keys(p).length === 0) {
      err(file, "permissions: is empty mapping {} — either set at least one scope (e.g. 'contents: read') or delete the key entirely");
    }
  }
}

function validateJobs(file, doc) {
  if (!doc || !doc.jobs) {
    err(file, "missing 'jobs' key — workflow has no jobs defined");
    return;
  }
  if (typeof doc.jobs !== "object" || Array.isArray(doc.jobs)) {
    err(file, "'jobs' must be a mapping, got " + typeof doc.jobs);
    return;
  }
  if (Object.keys(doc.jobs).length === 0) {
    err(file, "'jobs' is empty — workflow needs at least one job");
  }
}

function validateOn(file, doc) {
  if (!doc || !doc.on) {
    err(file, "missing 'on' trigger — workflow won't run");
    return;
  }
  if (typeof doc.on !== "object" && typeof doc.on !== "string") {
    err(file, "'on' must be a string or mapping — check syntax");
  }
}

function validateName(file, doc) {
  if (!doc || !doc.name) {
    err(file, "missing 'name' key — all workflows should have a readable name");
  }
}

function checkDuplicateKeysWarning(file, raw) {
  // Quick heuristic: check for lines that look like duplicate top-level keys
  const lines = raw.split("\n");
  const topKeys = [];
  for (const line of lines) {
    const m = line.match(/^(\w[\w-]*)\s*:/);
    if (m && !line.startsWith(" ") && !line.startsWith("#") && !line.startsWith("-")) {
      topKeys.push(m[1]);
    }
  }
  const seen = new Set();
  for (const k of topKeys) {
    if (seen.has(k)) {
      err(file, `duplicate top-level key '${k}' — this is invalid YAML and GitHub will reject it`);
      break;
    }
    seen.add(k);
  }
}

/**
 * Validate a single workflow file.
 */
function validate(filePath) {
  const file = basename(filePath);
  let raw;
  try {
    raw = readFileSync(filePath, "utf-8");
  } catch (e) {
    err(file, `cannot read file: ${e.message}`);
    return;
  }

  // 1. YAML syntax
  let doc;
  try {
    doc = parse(raw);
  } catch (e) {
    if (e instanceof YAMLParseError) {
      const lines = raw.split("\n");
      const lineNum = e.linePos?.[0]?.line ?? "?";
      const snippet = lines[Number(lineNum) - 1] ?? "";
      err(file, `YAML syntax error at line ${lineNum}: ${e.message}\n    → ${snippet.trim()}`);
    } else {
      err(file, `YAML parse error: ${e.message}`);
    }
    return;
  }

  if (!doc || typeof doc !== "object") {
    err(file, "parsed to non-object — file may be empty or invalid");
    return;
  }

  // 2. Required top-level keys
  validateName(file, doc);
  validateOn(file, doc);
  validateJobs(file, doc);

  // 3. Permissions bug pattern (the one we just fixed)
  validatePermissions(file, doc);

  // 4. Duplicate keys
  checkDuplicateKeysWarning(file, raw);

  if (!errors || errors === 0) {
    console.log(`  ✅ ${file}`);
  }
}

// ── Main ────────────────────────────────────────────────────────────────────

const dir = join(process.cwd(), WORKFLOW_DIR);
let files;
try {
  files = readdirSync(dir).filter((f) => f.endsWith(".yml") || f.endsWith(".yaml"));
} catch {
  console.log("  ⚠️  No .github/workflows directory found — skipping workflow validation.");
  process.exit(0);
}

if (files.length === 0) {
  console.log("  ⚠️  No workflow files found — skipping.");
  process.exit(0);
}

console.log(`  🔍 Validating ${files.length} workflow file(s) in ${WORKFLOW_DIR}…`);
errors = 0;
for (const f of files) {
  validate(join(dir, f));
}

if (errors > 0) {
  console.error(`\n  ❌ ${errors} workflow validation error(s) found.`);
  console.error("  Fix them before committing — broken workflows fail silently in GitHub Actions.\n");
  process.exit(1);
}

console.log(`  ✅ All ${files.length} workflow(s) valid.\n`);
process.exit(0);
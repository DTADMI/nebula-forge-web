#!/usr/bin/env node
// Guard: open plan items must point to a spec, never be bare placeholders.
//
// EC-017. Twice an action-plan line was a bare noun phrase with no acceptance
// criterion, no value and no source, and an agent then treated it as a defined
// task: "Product case study pages with metrics" (promoted during a doc rewrite)
// and "Vercel V0 theme builder integration" (a placeholder from the initial
// plan). Documentation alone did not prevent the second occurrence, so the rule
// is now mechanical.
//
// Rule: every list item under an open section ("In Progress", "Planned", "Next",
// "En cours", "Prevu", "Prochain") MUST reference an artifact - a backticked path
// such as `docs/technical/foo.md`, or a markdown link - OR inherit one from a
// parent item (a group header that carries the reference covers its nested
// items). A bare placeholder fails. Completed sections and decisions are ignored,
// and an explicit empty marker such as _(aucune entree planifiee)_ is allowed.
//
// Usage: node scripts/check-action-plan.mjs [path-to-plan]

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// "In Progress" / "Planned" / "Next" and their French equivalents. Matching is
// prefix-based so "## Planned" and "## Planned (2026)" both qualify.
const OPEN_SECTION = /^(in progress|planned|next|en cours|pr[eé]vu|prochain)/i;
// An item counts as specified when it cites a `path` or a [label](link).
const HAS_REF = /`[^`]+`|\[[^\]]+\]\([^)]+\)/;

/**
 * Return the human-readable failures for open plan items that cite no artifact
 * and inherit none. Pure function so it can be unit-tested without the
 * filesystem. @param {string} markdown @returns {string[]}
 */
export function findUnspecifiedItems(markdown) {
  const lines = String(markdown).split("\n");
  const failures = [];
  let section = "";
  /** Ancestor chain of the current item: { indent, hasRef }. */
  let ancestors = [];

  lines.forEach((line, index) => {
    const heading = line.match(/^##\s+(.+)$/);
    if (heading) {
      section = heading[1].trim();
      ancestors = [];
      return;
    }
    if (!OPEN_SECTION.test(section)) return;

    const item = line.match(/^(\s*)[-*]\s+(.+)$/);
    if (!item) return;
    const indent = item[1].length;
    const text = item[2].trim();
    if (!text) return;

    // Keep only strict ancestors of the current item.
    while (ancestors.length > 0 && ancestors[ancestors.length - 1].indent >= indent) {
      ancestors.pop();
    }
    const covered = ancestors.some((a) => a.hasRef);
    const hasRef = HAS_REF.test(text);
    const emptyMarker = /^[_(]/.test(text) && /[)_]$/.test(text);

    if (!covered && !hasRef && !emptyMarker) {
      const clean = text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "").trim();
      failures.push(`ligne ${index + 1} (${section}): « ${clean} » ne cite aucun artefact`);
    }
    // A covered item propagates coverage to its own children.
    ancestors.push({ indent, hasRef: hasRef || covered });
  });
  return failures;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  const file = process.argv[2] || path.resolve("docs/action-plan.md");
  let markdown;
  try {
    markdown = fs.readFileSync(file, "utf8");
  } catch {
    console.error(`check-action-plan: fichier introuvable: ${file}`);
    process.exit(1);
  }
  const failures = findUnspecifiedItems(markdown);
  if (failures.length > 0) {
    console.error(`check-action-plan: ${failures.length} item(s) de plan sans spec (EC-017):`);
    for (const failure of failures) console.error(`  - ${failure}`);
    console.error(
      "\nUn item ouvert doit citer un artefact (`docs/...`) ou un lien, ou heriter d'un parent qui en cite un.\n" +
        "Sinon c'est un placeholder : le definir (critere d'acceptation + source) ou le retirer.",
    );
    process.exit(1);
  }
  console.log("check-action-plan: les items de plan ouverts citent tous un artefact.");
}

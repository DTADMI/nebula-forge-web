// blog-architecture.mjs - architecture checks one notch finer than the
// "section after the Sources footer" guard.
//
// WHY
//   The blocking guard (check-blog-content.mjs) catches an exact duplicated H2
//   and a section placed after the Sources footer. It does NOT catch a piece
//   appended after the note was already finished when that piece is a
//   differently-titled section. Session D (2026-10-16) identified three
//   signatures of that defect, all invisible to the exact-heading check:
//     1. a duplicated simulator-connection section (the same mappings, twice);
//     2. a substantive section parked AFTER the closing call to action;
//     3. a section that exists in one language only (FR/EN structural drift).
//   This module is pure (text in, failure strings out) so the rules have a unit
//   test that fails on synthetic fixtures, not only on the live corpus.

// A call-to-action heading is an imperative (Explorer/Essayez/Try...) that
// targets the simulator. "Connexions au simulateur" is a table of connections,
// not a CTA, and must not match.
const CTA_HEADING =
  /^(?:🎯\s*)?(?:explore|explorer|explorez|à explorer|essayez|testez|try|test|passez|acc[ée]dez|access)\b.*(?:simulateur|simulator)/iu;
// A recap ("Ce qu'il faut retenir" / "What to remember") is the legitimate
// memorization sandwich and may follow the call to action.
const RECAP_HEADING =
  /^(?:ce qu'il faut retenir|à retenir|en bref|en r[ée]sum[ée]|what to remember|takeaways?|in short|summary|r[ée]sum[ée])/iu;
const SIMULATOR_SECTION = /simulateur|simulator/iu;
// A concluding reading block (NFW: "Pour aller plus loin" / "Further reading") is a
// closing element. Anything substantive placed after it is the signature of a
// piece that was closed and then appended to (session 2026-10-16, rule: additions
// must be woven into the body, never glued at the end).
const CLOSING_BLOCK = /^>\s*\*\*(?:Pour aller plus loin|Further reading)\*\*/gmu;
// Sections legitimately allowed after the closing block: the simulator call to
// action, a memorization recap, and the final closing section.
const CLOSING_SECTION =
  /^(?:\d+\.\s*)?(conclusion|en guise de conclusion|le point final|nos limites|limites( et d[ée]bats internes)?|à vous de v[ée]rifier|final word)/iu;

/** H2 titles of a markdown body, in document order. */
export function headingsOf(text) {
  return [...text.matchAll(/^##\s+(.+)$/gmu)].map((m) => m[1].trim());
}

/**
 * Architecture failures for one FR/EN note pair.
 * @param {string} id note id, used to prefix each failure
 * @param {string} content French body
 * @param {string} contentEn English body
 * @returns {string[]} failure messages (empty when the architecture is sound)
 */
export function findArchitectureFailures(id, content, contentEn) {
  const failures = [];
  const frHeadings = headingsOf(content);
  const enHeadings = headingsOf(contentEn);

  // Exact structural parity: each H2 of one language needs its counterpart. The
  // former tolerance of 3 let a note ship an extra section in a single language
  // unnoticed (incident 2026-10-16: the English healthcare note carried a
  // duplicate "New Simulator Connections" section French never had).
  if (frHeadings.length !== enHeadings.length) {
    failures.push(
      `${id}: French and English section counts differ (${frHeadings.length} vs ${enHeadings.length}) - a section exists in one language only`,
    );
  }

  for (const [label, headings] of [
    ["French", frHeadings],
    ["English", enHeadings],
  ]) {
    const ctaIndex = headings.reduce((last, heading, i) => (CTA_HEADING.test(heading) ? i : last), -1);
    if (ctaIndex >= 0) {
      const orphan = headings.slice(ctaIndex + 1).find((heading) => !RECAP_HEADING.test(heading));
      if (orphan) {
        failures.push(
          `${id}: ${label} content has a substantive section after the closing call to action ("${orphan}") - move it before the simulator section`,
        );
      }
    }
    const simulatorSections = headings.filter((heading) => SIMULATOR_SECTION.test(heading) && !CTA_HEADING.test(heading));
    if (simulatorSections.length > 1) {
      failures.push(
        `${id}: ${label} content has ${simulatorSections.length} simulator-connection sections (${simulatorSections.join("; ")}) - keep a single one`,
      );
    }
  }

  for (const [label, text] of [
    ["French", content],
    ["English", contentEn],
  ]) {
    const closingBlocks = [...text.matchAll(CLOSING_BLOCK)];
    if (closingBlocks.length > 1) {
      failures.push(
        `${id}: ${label} content has ${closingBlocks.length} closing reading blocks ("Pour aller plus loin"/"Further reading") - merge them into one`,
      );
    }
    const last = closingBlocks[closingBlocks.length - 1];
    if (last) {
      const after = [...text.slice(last.index).matchAll(/^##\s+(.+)$/gmu)].map((m) => m[1].trim());
      const orphan = after.find((heading) => !CTA_HEADING.test(heading) && !RECAP_HEADING.test(heading) && !CLOSING_SECTION.test(heading));
      if (orphan) {
        failures.push(
          `${id}: ${label} content has a substantive section after the closing reading block ("${orphan}") - integrate it into the body instead of appending it`,
        );
      }
    }
  }

  return failures;
}

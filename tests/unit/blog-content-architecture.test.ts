// @vitest-environment node
import { describe, it, expect } from "vitest";
import { findArchitectureFailures, headingsOf } from "../../scripts/lib/blog-architecture.mjs";

// Regression guard for session D (2026-10-16): the blocking guard caught an exact
// duplicated heading and a section after the Sources footer, but a piece appended
// after the note was already finished could still ship behind a different title.
// These fixtures prove the finer rules fire without relying on the live corpus.

const body = (sections: string) => `---\ntitle: "t"\n---\n\n${sections}\n\n**Sources** : une source.\n`;

describe("findArchitectureFailures", () => {
  it("accepts a clean note", () => {
    const fr = body("## Analyse\n\nTexte.\n\n## Explorez dans le simulateur\n\n👉 [Accéder](/simulator)\n");
    expect(findArchitectureFailures("x", fr, fr)).toEqual([]);
  });

  it("flags a section that exists in one language only", () => {
    const fr = body("## Analyse\n\nTexte.\n\n## Explorez dans le simulateur\n\n👉 [Accéder](/simulator)\n");
    const en = body("## Analysis\n\nText.\n\n## New Simulator Connections\n\nTable.\n\n## Explore in the simulator\n\n👉 [Go](/simulator)\n");
    const failures = findArchitectureFailures("x", fr, en);
    expect(failures.some((f) => f.includes("section counts differ"))).toBe(true);
  });

  it("flags a substantive section parked after the closing call to action", () => {
    const fr = body("## Analyse\n\nTexte.\n\n## Explorez dans le simulateur\n\n👉 [Accéder](/simulator)\n\n## Nos limites\n\nEnfin.\n");
    const failures = findArchitectureFailures("x", fr, fr);
    expect(failures.some((f) => f.includes("after the closing call to action"))).toBe(true);
    expect(failures.some((f) => f.includes("Nos limites"))).toBe(true);
  });

  it("allows a recap after the call to action (memorization sandwich)", () => {
    const fr = body("## Analyse\n\nTexte.\n\n## Explorez dans le simulateur\n\n👉 [Accéder](/simulator)\n\n## Ce qu'il faut retenir\n\nTrois idees.\n");
    expect(findArchitectureFailures("x", fr, fr)).toEqual([]);
  });

  it("flags a duplicated simulator-connection section", () => {
    const fr = body(
      "## Analyse\n\nTexte.\n\n## Connexions au simulateur\n\nTable A.\n\n## Lien avec nos simulateurs\n\nTable B.\n",
    );
    const failures = findArchitectureFailures("x", fr, fr);
    expect(failures.some((f) => f.includes("simulator-connection sections"))).toBe(true);
  });

  it("does not mistake a connection table for the call to action", () => {
    const fr = body("## Analyse\n\nTexte.\n\n## Connexions au simulateur\n\nTable A.\n");
    expect(findArchitectureFailures("x", fr, fr)).toEqual([]);
  });

  it("flags a substantive section after the closing reading block", () => {
    const fr = body("## Analyse\n\nTexte.\n\n> **Pour aller plus loin**\n>\n> - [a](/blog/a)\n\n## La stratégie\n\nEnfin.\n");
    const failures = findArchitectureFailures("x", fr, fr);
    expect(failures.some((f) => f.includes("after the closing reading block"))).toBe(true);
  });

  it("allows a final conclusion after the closing reading block", () => {
    const fr = body("## Analyse\n\nTexte.\n\n> **Pour aller plus loin**\n>\n> - [a](/blog/a)\n\n## Conclusion\n\nFin.\n");
    expect(findArchitectureFailures("x", fr, fr)).toEqual([]);
  });

  it("flags a duplicated closing reading block", () => {
    const fr = body(
      "> **Pour aller plus loin**\n>\n> - [a](/blog/a)\n\n## Analyse\n\nTexte.\n\n> **Pour aller plus loin**\n>\n> - [b](/blog/b)\n",
    );
    const failures = findArchitectureFailures("x", fr, fr);
    expect(failures.some((f) => f.includes("closing reading blocks"))).toBe(true);
  });

  it("headingsOf returns H2 titles in order", () => {
    expect(headingsOf(body("## A\n\nx\n\n## B\n\ny\n"))).toEqual(["A", "B"]);
  });
});

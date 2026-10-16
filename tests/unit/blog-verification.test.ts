// @vitest-environment node
import { describe, it, expect } from "vitest";
import { findVerificationFailures } from "../../scripts/check-blog-verification.mjs";

// Rule established 2026-10-16: an unsourced or not-yet-opened claim must be
// verified or tracked, and a published verification caveat must have a backlog
// row (and vice versa). These fixtures prove every direction of the rule fires.

describe("findVerificationFailures", () => {
  it("accepts a coherent state", () => {
    const notes = [{ slug: "a", caveatFr: true, caveatEn: true }];
    expect(findVerificationFailures({ notes, waitingSlugs: ["a"], existingSlugs: ["a"] })).toEqual([]);
  });

  it("flags a caveat with no backlog row", () => {
    const notes = [{ slug: "a", caveatFr: true, caveatEn: true }];
    const failures = findVerificationFailures({ notes, waitingSlugs: [], existingSlugs: ["a"] });
    expect(failures.some((f) => f.includes("no row in the verification backlog"))).toBe(true);
  });

  it("flags a caveat present in one language only", () => {
    const notes = [{ slug: "a", caveatFr: true, caveatEn: false }];
    const failures = findVerificationFailures({ notes, waitingSlugs: ["a"], existingSlugs: ["a"] });
    expect(failures.some((f) => f.includes("one language only"))).toBe(true);
  });

  it("flags a backlog row pointing to an unknown note", () => {
    const failures = findVerificationFailures({ notes: [], waitingSlugs: ["ghost"], existingSlugs: [] });
    expect(failures.some((f) => f.includes("unknown note"))).toBe(true);
  });

  it("flags a tracked slug whose note carries no caveat", () => {
    const notes = [{ slug: "a", caveatFr: false, caveatEn: false }];
    const failures = findVerificationFailures({ notes, waitingSlugs: ["a"], existingSlugs: ["a"] });
    expect(failures.some((f) => f.includes("no verification caveat"))).toBe(true);
  });
});

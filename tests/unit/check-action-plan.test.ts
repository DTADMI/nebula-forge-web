// @vitest-environment node
import { describe, it, expect } from "vitest";
import { findUnspecifiedItems } from "../../scripts/check-action-plan.mjs";

// Regression guard for EC-017: a plan item must cite an artifact, not be a bare
// placeholder. This exact defect happened twice ("Product case study pages with
// metrics", "Vercel V0 theme builder integration").

describe("findUnspecifiedItems", () => {
  it("flags a bare planned item", () => {
    const failures = findUnspecifiedItems("## Planned\n\n- 🔜 Vercel V0 theme builder integration\n");
    expect(failures).toHaveLength(1);
    expect(failures[0]).toContain("Vercel V0 theme builder integration");
  });

  it("flags a bare in-progress item", () => {
    const failures = findUnspecifiedItems("## In Progress\n\n- 🟡 Product case study pages with metrics\n");
    expect(failures).toHaveLength(1);
  });

  it("accepts a backticked artifact path", () => {
    expect(findUnspecifiedItems("## Planned\n\n- 🔜 Newsletter (`docs/technical/x.md`)\n")).toEqual([]);
  });

  it("accepts a markdown link", () => {
    expect(findUnspecifiedItems("## Planned\n\n- 🔜 See [the spec](https://example.com/spec)\n")).toEqual([]);
  });

  it("ignores completed sections and decisions", () => {
    const md = [
      "## Completed",
      "",
      "- [x] a bare item with no reference",
      "",
      "## Decisions",
      "",
      "- a bare decision with no reference",
      "",
    ].join("\n");
    expect(findUnspecifiedItems(md)).toEqual([]);
  });

  it("allows an explicit empty marker", () => {
    expect(findUnspecifiedItems("## Planned\n\n_(aucune entree planifiee)_\n")).toEqual([]);
  });
});

// @vitest-environment node
import { describe, it, expect } from "vitest";
import { findUnspecifiedItems } from "../../scripts/check-action-plan.mjs";

// Regression guard for EC-017: a plan item must cite an artifact (or inherit one
// from a parent), not be a bare placeholder. This exact defect happened twice
// ("Product case study pages with metrics", "Vercel V0 theme builder integration").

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

  it("lets a parent with a reference cover its nested items", () => {
    const md = [
      "## Next",
      "",
      "- **Neo4J Integration** (`docs/neo4j-integration-plan.md`):",
      "  - Set up AuraDB free tier.",
      "  - Define graph model.",
      "",
    ].join("\n");
    expect(findUnspecifiedItems(md)).toEqual([]);
  });

  it("does not let a child's reference cover its parent", () => {
    const md = ["## Next", "", "- **Group header**:", "  - child cites `docs/x.md`", ""].join("\n");
    const failures = findUnspecifiedItems(md);
    expect(failures).toHaveLength(1);
    expect(failures[0]).toContain("Group header");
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

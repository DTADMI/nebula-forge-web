import { describe, it, expect } from "vitest";
import {
  getFeatureFlags,
  isFeatureEnabled,
  DEFAULT_FEATURE_FLAGS,
  normalizeFlagId,
  resolveFlagId,
} from "@/lib/feature-flags";

describe("feature flags", () => {
  it("has default flags", () => {
    expect(DEFAULT_FEATURE_FLAGS.length).toBeGreaterThan(0);
  });

  it("has required core flags", () => {
    const ids = DEFAULT_FEATURE_FLAGS.map((f) => f.id);
    expect(ids).toContain("home_page");
    expect(ids).toContain("careers_page");
    expect(ids).toContain("project_questhunt");
  });

  it("normalizes flag IDs", () => {
    const flag = { id: "Test Flag", name: "Test", description: "", type: "boolean" as const, enabled: true, value: true, category: "core" as const };
    const result = isFeatureEnabled(
      { test_flag: { ...flag, createdAt: "", updatedAt: "" } },
      "Test Flag"
    );
    expect(result).toBe(true);
  });

  it("resolves aliases", () => {
    expect(resolveFlagId("hiring_portal")).toBe("careers_page");
    expect(resolveFlagId("partners")).toBe("partners_page");
    expect(resolveFlagId("blog")).toBe("blog_page");
  });

  it("returns false for unknown flags", () => {
    expect(isFeatureEnabled({}, "nonexistent")).toBe(false);
  });
});

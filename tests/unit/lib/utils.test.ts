import { describe, it, expect } from "vitest";
import { cn, getSiteUrl } from "@/lib/utils";

describe("cn utility", () => {
  it("merges class names", () => {
    expect(cn("a", "b")).toBe("a b");
  });

  it("handles conditional classes", () => {
    expect(cn("base", false && "hidden", "visible")).toBe("base visible");
  });

  it("resolves Tailwind conflicts", () => {
    expect(cn("px-4", "px-6")).toBe("px-6");
  });
});

describe("getSiteUrl", () => {
  it("returns configured URL", () => {
    const url = getSiteUrl();
    expect(url).toBeDefined();
    expect(url.startsWith("http")).toBe(true);
  });
});

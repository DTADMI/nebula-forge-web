import { describe, expect, it } from "vitest";

import { formatDuration } from "@/components/blog/blog-audio-player";

describe("formatDuration", () => {
  it("formats seconds as m:ss", () => {
    expect(formatDuration(0)).toBe("0:00");
    expect(formatDuration(65)).toBe("1:05");
    expect(formatDuration(600)).toBe("10:00");
  });

  it("never returns a negative value", () => {
    expect(formatDuration(-4)).toBe("0:00");
    expect(formatDuration(Number.NaN)).toBe("0:00");
  });
});

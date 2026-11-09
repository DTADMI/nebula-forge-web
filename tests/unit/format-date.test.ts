import { describe, expect, it } from "vitest";

import { formatPostDate } from "@/lib/format-date";

describe("formatPostDate", () => {
  it("renders the calendar day stored in the ISO string, whatever the machine zone", () => {
    // 02:00 UTC is the previous day in America/Toronto. The server (UTC) and the
    // browser (local) used to disagree on this exact boundary, which React
    // reported as a hydration error on every note.
    expect(formatPostDate("2026-09-17T02:00:00.000Z", "fr")).toBe("17 septembre 2026");
    expect(formatPostDate("2026-09-17T02:00:00.000Z", "en")).toBe("September 17, 2026");
  });

  it("is stable for a late-evening UTC instant too", () => {
    expect(formatPostDate("2026-09-16T23:30:00.000Z", "fr")).toBe("16 septembre 2026");
  });

  it("never shows a technical placeholder for a missing or invalid date", () => {
    expect(formatPostDate(undefined, "fr")).toBe("");
    expect(formatPostDate(null, "fr")).toBe("");
    expect(formatPostDate("pas une date", "fr")).toBe("");
  });

  it("accepts a Date object and keeps the same UTC calendar day", () => {
    expect(formatPostDate(new Date("2026-01-01T00:00:00.000Z"), "fr")).toBe("1 janvier 2026");
  });
});

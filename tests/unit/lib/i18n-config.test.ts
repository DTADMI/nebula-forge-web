import { describe, it, expect } from "vitest";
import { SUPPORTED_LOCALES, defaultLocale, getLanguage } from "@/lib/i18n/config";

describe("i18n config", () => {
  it("has en and fr as supported locales", () => {
    const codes = SUPPORTED_LOCALES.map((l) => l.code);
    expect(codes).toContain("en");
    expect(codes).toContain("fr");
  });

  it("default locale is en", () => {
    expect(defaultLocale).toBe("en");
  });

  it("getLanguage returns correct locale", () => {
    const en = getLanguage("en");
    expect(en?.name).toBe("English");

    const fr = getLanguage("fr");
    expect(fr?.name).toBe("French");
  });

  it("getLanguage returns undefined for unsupported", () => {
    expect(getLanguage("es")).toBeUndefined();
  });

  it("all locales have ltr direction", () => {
    for (const locale of SUPPORTED_LOCALES) {
      expect(locale.direction).toBe("ltr");
    }
  });
});

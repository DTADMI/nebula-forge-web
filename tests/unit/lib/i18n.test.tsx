import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import React from "react";
import { I18nProvider, useI18n, useTranslation } from "@/lib/i18n/provider";

const mockStorage: Record<string, string> = {};

beforeEach(() => {
  Object.keys(mockStorage).forEach((k) => delete mockStorage[k]);
  vi.stubGlobal("localStorage", {
    getItem: vi.fn((key: string) => mockStorage[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      mockStorage[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete mockStorage[key];
    }),
  });
  vi.stubGlobal("navigator", { languages: ["en"] });
});

function Wrapper({ children }: { children: React.ReactNode }) {
  return <I18nProvider initialLocale="en">{children}</I18nProvider>;
}

describe("i18n provider", () => {
  it("provides default locale en", () => {
    const { result } = renderHook(() => useI18n(), { wrapper: Wrapper });
    expect(result.current.locale).toBe("en");
    expect(result.current.direction).toBe("ltr");
  });

  it("translates nested keys", () => {
    const { result } = renderHook(() => useI18n(), { wrapper: Wrapper });
    expect(result.current.t("common.appName")).toBe("Nebula Forge");
    expect(result.current.t("nav.home")).toBe("Home");
    expect(result.current.t("home.hero.subtitle")).toBe("Digital Studio");
  });

  it("returns key path for missing translations", () => {
    const { result } = renderHook(() => useI18n(), { wrapper: Wrapper });
    expect(result.current.t("nonexistent.key")).toBe("nonexistent.key");
  });

  it("interpolates parameters", () => {
    const { result } = renderHook(() => useI18n(), { wrapper: Wrapper });
    const text = result.current.t("footer.copyright", { year: 2026 });
    expect(text).toContain("2026");
  });

  it("changes locale and updates translations", () => {
    const { result } = renderHook(() => useI18n(), { wrapper: Wrapper });
    expect(result.current.locale).toBe("en");

    act(() => {
      result.current.setLocale("fr");
    });

    expect(result.current.locale).toBe("fr");
    expect(result.current.t("nav.home")).toBe("Accueil");
    expect(result.current.t("common.buttons.send")).toBe("Envoyer le message");
  });

  it("reads locale from localStorage on init", () => {
    mockStorage["nebula-forge-locale"] = "fr";

    const { result } = renderHook(() => useI18n(), {
      wrapper: ({ children }: { children: React.ReactNode }) => (
        <I18nProvider initialLocale="en">{children}</I18nProvider>
      ),
    });
    expect(result.current.locale).toBe("fr");
  });
});

describe("useTranslation hook", () => {
  it("provides t, locale, and setLocale", () => {
    const { result } = renderHook(() => useTranslation(), { wrapper: Wrapper });
    expect(typeof result.current.t).toBe("function");
    expect(result.current.locale).toBe("en");
  });
});

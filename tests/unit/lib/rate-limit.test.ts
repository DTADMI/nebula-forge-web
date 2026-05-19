import { describe, it, expect, beforeEach, vi } from "vitest";

beforeEach(() => {
  delete process.env.KV_REST_API_URL;
  delete process.env.KV_REST_API_TOKEN;
  delete process.env.FEATURE_FLAGS_DISABLE_REDIS;
  vi.resetModules();
});

describe("rate-limit", () => {
  it("allows requests within limit", async () => {
    const { checkRateLimit } = await import("@/lib/rate-limit");
    const result = await checkRateLimit("test-ip-1", {
      limit: 10,
      windowSeconds: 60,
      prefix: "test",
    });
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(9);
    expect(result.limit).toBe(10);
  });

  it("returns correct remaining count after multiple calls", async () => {
    const { checkRateLimit } = await import("@/lib/rate-limit");
    const config = { limit: 3, windowSeconds: 60, prefix: "test-multi" };
    const id = "test-ip-multi";

    const r1 = await checkRateLimit(id, config);
    expect(r1.allowed).toBe(true);
    expect(r1.remaining).toBe(2);

    const r2 = await checkRateLimit(id, config);
    expect(r2.allowed).toBe(true);
    expect(r2.remaining).toBe(1);

    const r3 = await checkRateLimit(id, config);
    expect(r3.allowed).toBe(true);
    expect(r3.remaining).toBe(0);

    const r4 = await checkRateLimit(id, config);
    expect(r4.allowed).toBe(false);
    expect(r4.remaining).toBe(0);
    expect(r4.retryAfter).toBeDefined();
  });

  it("extracts client IP from x-forwarded-for header", async () => {
    const { getClientIP } = await import("@/lib/rate-limit");
    const request = new Request("http://localhost:3000", {
      headers: { "x-forwarded-for": "192.168.1.1, 10.0.0.1" },
    });
    expect(getClientIP(request)).toBe("192.168.1.1");
  });

  it("returns unknown for missing IP headers", async () => {
    const { getClientIP } = await import("@/lib/rate-limit");
    const request = new Request("http://localhost:3000");
    expect(getClientIP(request)).toBe("unknown");
  });

  it("has predefined rate limit configs", async () => {
    const { RATE_LIMITS } = await import("@/lib/rate-limit");
    expect(RATE_LIMITS.forms.contact.limit).toBe(5);
    expect(RATE_LIMITS.forms.partner.limit).toBe(5);
    expect(RATE_LIMITS.api.default.limit).toBe(100);
  });

  it("exceeds limit correctly", async () => {
    const { checkRateLimit } = await import("@/lib/rate-limit");
    const id = `test-burst-${Date.now()}`;
    const config = { limit: 1, windowSeconds: 60, prefix: "test-burst" };

    const r1 = await checkRateLimit(id, config);
    expect(r1.allowed).toBe(true);

    const r2 = await checkRateLimit(id, config);
    expect(r2.allowed).toBe(false);
    expect(r2.retryAfter).toBeGreaterThan(0);
  });

  it("fail-open when given invalid prefix causing issues", async () => {
    const { checkRateLimit } = await import("@/lib/rate-limit");
    const result = await checkRateLimit("any", {
      limit: 5,
      windowSeconds: 10,
    });
    expect(result.allowed).toBe(true);
  });
});

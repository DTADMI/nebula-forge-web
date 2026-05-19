import { describe, it, expect, beforeEach, vi } from "vitest";

const validContactBody = {
  name: "John Doe",
  email: "john@example.com",
  subject: "Test Subject",
  message: "Hello world, this is a test.",
  website: "",
};

const validPartnerBody = {
  firstName: "Jane",
  lastName: "Doe",
  email: "jane@example.com",
  company: "Acme Corp",
  partnerType: "Technology Partner",
  location: "Montreal",
  message: "Interested in partnership",
  website: "",
};

describe("API route validation", () => {
  it("contact: rejects empty name", async () => {
    const { contactFormSchema } = await import("@/lib/validators");
    const result = contactFormSchema.safeParse({ ...validContactBody, name: "" });
    expect(result.success).toBe(false);
  });

  it("contact: rejects invalid email", async () => {
    const { contactFormSchema } = await import("@/lib/validators");
    const result = contactFormSchema.safeParse({ ...validContactBody, email: "bad" });
    expect(result.success).toBe(false);
  });

  it("contact: detects honeypot fill", async () => {
    const { contactFormSchema } = await import("@/lib/validators");
    const result = contactFormSchema.safeParse({ ...validContactBody, website: "spam" });
    expect(result.success).toBe(false);
  });

  it("contact: accepts valid data", async () => {
    const { contactFormSchema } = await import("@/lib/validators");
    const result = contactFormSchema.safeParse(validContactBody);
    expect(result.success).toBe(true);
  });

  it("partner: requires partner type", async () => {
    const { partnerFormSchema } = await import("@/lib/validators");
    const result = partnerFormSchema.safeParse({ ...validPartnerBody, partnerType: "" });
    expect(result.success).toBe(false);
  });

  it("partner: requires company name", async () => {
    const { partnerFormSchema } = await import("@/lib/validators");
    const result = partnerFormSchema.safeParse({ ...validPartnerBody, company: "" });
    expect(result.success).toBe(false);
  });

  it("partner: accepts valid data", async () => {
    const { partnerFormSchema } = await import("@/lib/validators");
    const result = partnerFormSchema.safeParse(validPartnerBody);
    expect(result.success).toBe(true);
  });

  it("formatZodErrors: produces flat error record", async () => {
    const { contactFormSchema, formatZodErrors } = await import("@/lib/validators");
    const result = contactFormSchema.safeParse({ name: "", email: "", subject: "", message: "" });
    if (!result.success) {
      const errors = formatZodErrors(result.error);
      expect(Object.keys(errors).length).toBeGreaterThan(0);
    }
  });
});

describe("rate limit client IP extraction", () => {
  it("extracts from x-forwarded-for", async () => {
    const { getClientIP } = await import("@/lib/rate-limit");
    const request = new Request("http://localhost:3000", {
      headers: { "x-forwarded-for": "10.0.0.1, proxy" },
    });
    expect(getClientIP(request)).toBe("10.0.0.1");
  });

  it("extracts from x-real-ip", async () => {
    const { getClientIP } = await import("@/lib/rate-limit");
    const request = new Request("http://localhost:3000", {
      headers: { "x-real-ip": "10.0.0.2" },
    });
    expect(getClientIP(request)).toBe("10.0.0.2");
  });

  it("returns unknown for no IP headers", async () => {
    const { getClientIP } = await import("@/lib/rate-limit");
    const request = new Request("http://localhost:3000");
    expect(getClientIP(request)).toBe("unknown");
  });
});

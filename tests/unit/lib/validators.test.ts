import { describe, it, expect } from "vitest";
import { contactFormSchema, partnerFormSchema, formatZodErrors } from "@/lib/validators";

describe("contactFormSchema", () => {
  it("validates valid contact data", () => {
    const result = contactFormSchema.safeParse({
      name: "John Doe",
      email: "john@example.com",
      subject: "Test Subject",
      message: "Hello world",
      website: "",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty name", () => {
    const result = contactFormSchema.safeParse({
      name: "",
      email: "john@example.com",
      subject: "Test",
      message: "Hello",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toContain("name");
    }
  });

  it("rejects invalid email", () => {
    const result = contactFormSchema.safeParse({
      name: "John",
      email: "not-an-email",
      subject: "Test",
      message: "Hello",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty subject", () => {
    const result = contactFormSchema.safeParse({
      name: "John",
      email: "john@example.com",
      subject: "",
      message: "Hello",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty message", () => {
    const result = contactFormSchema.safeParse({
      name: "John",
      email: "john@example.com",
      subject: "Test",
      message: "",
    });
    expect(result.success).toBe(false);
  });

  it("detects honeypot fill", () => {
    const result = contactFormSchema.safeParse({
      name: "Bot",
      email: "bot@spam.com",
      subject: "Spam",
      message: "Buy now",
      website: "http://evil.com",
    });
    expect(result.success).toBe(false);
  });
});

describe("partnerFormSchema", () => {
  it("validates valid partner data", () => {
    const result = partnerFormSchema.safeParse({
      firstName: "Jane",
      lastName: "Doe",
      email: "jane@example.com",
      company: "Acme Corp",
      partnerType: "Technology Partner",
      location: "Montreal",
      message: "Interested in partnership",
      website: "",
    });
    expect(result.success).toBe(true);
  });

  it("requires partner type", () => {
    const result = partnerFormSchema.safeParse({
      firstName: "Jane",
      lastName: "Doe",
      email: "jane@example.com",
      company: "Acme",
      partnerType: "",
    });
    expect(result.success).toBe(false);
  });

  it("allows optional location and message", () => {
    const result = partnerFormSchema.safeParse({
      firstName: "Jane",
      lastName: "Doe",
      email: "jane@example.com",
      company: "Acme Corp",
      partnerType: "Other",
      website: "",
    });
    expect(result.success).toBe(true);
  });
});

describe("formatZodErrors", () => {
  it("formats errors into a flat record", () => {
    const result = contactFormSchema.safeParse({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
    if (!result.success) {
      const formatted = formatZodErrors(result.error);
      expect(formatted.name).toBeDefined();
      expect(formatted.email).toBeDefined();
    }
  });
});

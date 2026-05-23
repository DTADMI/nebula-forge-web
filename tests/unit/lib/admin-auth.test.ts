import { describe, expect, it } from "vitest";
import {
  getAdminLoginPath,
  isAdminLoginPath,
  isAdminPagePath,
  isProtectedAdminApiPath,
} from "@/lib/auth/admin";

describe("admin route guards", () => {
  it("guards the admin root path", () => {
    expect(isAdminPagePath("/admin")).toBe(true);
    expect(isAdminPagePath("/admin/settings")).toBe(true);
    expect(isAdminPagePath("/about")).toBe(false);
  });

  it("detects the login route separately", () => {
    expect(isAdminLoginPath("/admin/login")).toBe(true);
    expect(isAdminLoginPath("/admin")).toBe(false);
  });

  it("protects write admin APIs and admin namespaces", () => {
    expect(isProtectedAdminApiPath("/api/admin/inquiries/contact", "GET")).toBe(true);
    expect(isProtectedAdminApiPath("/api/settings", "POST")).toBe(true);
    expect(isProtectedAdminApiPath("/api/feature-flags", "POST")).toBe(true);
    expect(isProtectedAdminApiPath("/api/feature-flags", "GET")).toBe(false);
    expect(isProtectedAdminApiPath("/api/contact", "POST")).toBe(false);
  });

  it("builds login redirects with a reason", () => {
    expect(getAdminLoginPath("/admin/settings", "forbidden")).toBe(
      "/admin/login?redirect=%2Fadmin%2Fsettings&reason=forbidden"
    );
  });
});

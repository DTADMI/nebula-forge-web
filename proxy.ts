import { type NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { checkRateLimit, getClientIP, RATE_LIMITS } from "@/lib/rate-limit";
import type { RateLimitConfig } from "@/lib/rate-limit";

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Rate limit API routes
  if (pathname.startsWith("/api/")) {
    const ip = getClientIP(request);
    let config: RateLimitConfig = RATE_LIMITS.api.default;

    if (pathname.startsWith("/api/contact")) {
      config = RATE_LIMITS.forms.contact;
    } else if (pathname.startsWith("/api/partners")) {
      config = RATE_LIMITS.forms.partner;
    } else if (pathname.startsWith("/api/feature-flags")) {
      config = RATE_LIMITS.admin.default;
    }

    const result = await checkRateLimit(ip, config);
    if (!result.allowed) {
      return new NextResponse(
        JSON.stringify({ error: "Too many requests. Please try again later." }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "X-RateLimit-Limit": String(result.limit),
            "X-RateLimit-Remaining": String(result.remaining),
            "X-RateLimit-Reset": String(result.resetAt),
            "Retry-After": String(result.retryAfter ?? 60),
          },
        }
      );
    }

    const response = NextResponse.next();
    response.headers.set("X-RateLimit-Limit", String(result.limit));
    response.headers.set("X-RateLimit-Remaining", String(result.remaining));
    response.headers.set("X-RateLimit-Reset", String(result.resetAt));
    return response;
  }

  // Auth protection for admin routes
  if (pathname.startsWith("/admin/")) {
    const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      // Allow through if Supabase not configured (development)
      return NextResponse.next();
    }

    const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      cookies: {
        getAll() {
          return request.cookies.getAll().map((c) => ({ name: c.name, value: c.value }));
        },
        setAll() {
          // Not needed for read-only check
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const loginUrl = new URL("/admin/login", request.url);

    if (pathname === "/admin/login") {
      if (user) {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
      return NextResponse.next();
    }

    if (!user) {
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Check admin role
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (!profile || profile.role !== "admin") {
      const response = NextResponse.redirect(loginUrl);
      request.cookies.getAll().forEach((c) => {
        if (c.name.startsWith("sb-")) {
          response.cookies.delete(c.name);
        }
      });
      return response;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/:path*"],
};

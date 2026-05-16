import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import { createAdminClient } from "@/lib/supabase/admin";

const RATE_LIMIT_WINDOW = 60;
const RATE_LIMIT_MAX = 30;
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

function getRateLimitKey(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "anonymous";
  return `rate:${ip}`;
}

function checkRateLimit(request: NextRequest): boolean {
  const key = getRateLimitKey(request);
  const now = Date.now();
  const entry = rateLimitStore.get(key);

  if (!entry || now > entry.resetAt) {
    rateLimitStore.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW * 1000 });
    return true;
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return false;
  }

  entry.count++;
  return true;
}

setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitStore) {
    if (now > entry.resetAt) {
      rateLimitStore.delete(key);
    }
  }
}, 60_000);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
interface ProfileRow {
  role: string | null;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/") || pathname.startsWith("/admin")) {
    if (!checkRateLimit(request)) {
      return new NextResponse("Too Many Requests", {
        status: 429,
        headers: {
          "Retry-After": String(RATE_LIMIT_WINDOW),
          "Content-Type": "text/plain",
        },
      });
    }
  }

  if (pathname.startsWith("/admin")) {
    const response = NextResponse.next();
    const { user } = await updateSession(request, response);

    if (pathname === "/admin/login") {
      if (user) {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
      return response;
    }

    if (!user) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }

    try {
      const adminClient = createAdminClient();
      const { data: profile, error } = await adminClient
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      const typedProfile = profile as ProfileRow | null;

      if (error || !typedProfile || typedProfile.role !== "admin") {
        const resp = NextResponse.redirect(new URL("/admin/login", request.url));
        resp.cookies.delete("sb-access-token");
        resp.cookies.delete("sb-refresh-token");
        return resp;
      }
    } catch {
      const resp = NextResponse.redirect(new URL("/admin/login", request.url));
      resp.cookies.delete("sb-access-token");
      resp.cookies.delete("sb-refresh-token");
      return resp;
    }

    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/:path*",
  ],
};

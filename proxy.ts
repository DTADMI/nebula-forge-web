import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import {
  clearSupabaseCookies,
  getAdminLoginPath,
  getSupabaseAuthConfig,
  isAdminLoginPath,
  isAdminPagePath,
  isProtectedAdminApiPath,
} from "@/lib/auth/admin";
import { checkRateLimit, getClientIP, RATE_LIMITS, type RateLimitConfig } from "@/lib/rate-limit";
import type { Database } from "@/types/database";

function applyRateLimitHeaders(response: NextResponse, rateLimit: Awaited<ReturnType<typeof checkRateLimit>>) {
  response.headers.set("X-RateLimit-Limit", String(rateLimit.limit));
  response.headers.set("X-RateLimit-Remaining", String(rateLimit.remaining));
  response.headers.set("X-RateLimit-Reset", String(rateLimit.resetAt));
  return response;
}

function copyCookies(source: NextResponse, target: NextResponse) {
  for (const cookie of source.cookies.getAll()) {
    target.cookies.set(cookie.name, cookie.value);
  }
}

async function getAdminRole(
  supabase: ReturnType<typeof createServerClient<Database>>,
  userId: string
) {
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .single();

  return ((profile as { role?: string | null } | null)?.role ?? null) as string | null;
}

function getAdminRedirectResponse(request: NextRequest, reason?: string) {
  const redirectPath = isAdminLoginPath(request.nextUrl.pathname)
    ? undefined
    : request.nextUrl.pathname;
  return NextResponse.redirect(new URL(getAdminLoginPath(redirectPath, reason), request.url));
}

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAdminPage = isAdminPagePath(pathname);
  const isAdminApi = isProtectedAdminApiPath(pathname, request.method);
  const isApiRoute = pathname.startsWith("/api/");

  if (isApiRoute || isAdminPage) {
    const ip = getClientIP(request);
    let config: RateLimitConfig = isAdminPage || isAdminApi ? RATE_LIMITS.admin.default : RATE_LIMITS.api.default;

    if (pathname.startsWith("/api/contact")) {
      config = RATE_LIMITS.forms.contact;
    } else if (pathname.startsWith("/api/partners")) {
      config = RATE_LIMITS.forms.partner;
    } else if (pathname === "/admin/login") {
      config = RATE_LIMITS.api.auth;
    }

    const result = await checkRateLimit(ip, config);
    if (!result.allowed) {
      if (isApiRoute) {
        return new NextResponse(
          JSON.stringify({ error: "Too many requests. Please try again later." }),
          {
            status: 429,
            headers: {
              "Content-Type": "application/json",
              "Retry-After": String(result.retryAfter ?? 60),
              "X-RateLimit-Limit": String(result.limit),
              "X-RateLimit-Remaining": String(result.remaining),
              "X-RateLimit-Reset": String(result.resetAt),
            },
          }
        );
      }

      const response = NextResponse.redirect(new URL(getAdminLoginPath(undefined, "rate-limited"), request.url));
      response.headers.set("Retry-After", String(result.retryAfter ?? 60));
      return applyRateLimitHeaders(response, result);
    }

    if (!isAdminPage && !isAdminApi) {
      return applyRateLimitHeaders(NextResponse.next(), result);
    }

    const configEnv = getSupabaseAuthConfig();
    if (!configEnv) {
      if (isAdminApi) {
        return applyRateLimitHeaders(
          NextResponse.json({ error: "Admin authentication is not configured." }, { status: 503 }),
          result
        );
      }

      return applyRateLimitHeaders(getAdminRedirectResponse(request, "auth-unavailable"), result);
    }

    const authResponse = NextResponse.next();
    const supabase = createServerClient<Database>(configEnv.supabaseUrl, configEnv.supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll().map((cookie) => ({
            name: cookie.name,
            value: cookie.value,
          }));
        },
        setAll(cookiesToSet) {
          for (const cookie of cookiesToSet) {
            authResponse.cookies.set(cookie.name, cookie.value, cookie.options);
          }
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (isAdminLoginPath(pathname)) {
      if (!user) {
        return applyRateLimitHeaders(authResponse, result);
      }

      const role = await getAdminRole(supabase, user.id);
      if (role === "admin") {
        const response = NextResponse.redirect(new URL("/admin", request.url));
        copyCookies(authResponse, response);
        return applyRateLimitHeaders(response, result);
      }

      clearSupabaseCookies(authResponse, request);
      return applyRateLimitHeaders(authResponse, result);
    }

    if (!user) {
      if (isAdminApi) {
        return applyRateLimitHeaders(
          NextResponse.json({ error: "Authentication required." }, { status: 401 }),
          result
        );
      }

      return applyRateLimitHeaders(getAdminRedirectResponse(request), result);
    }

    const role = await getAdminRole(supabase, user.id);
    if (role !== "admin") {
      if (isAdminApi) {
        const response = NextResponse.json({ error: "Administrator role required." }, { status: 403 });
        clearSupabaseCookies(response, request);
        copyCookies(authResponse, response);
        return applyRateLimitHeaders(response, result);
      }

      const response = getAdminRedirectResponse(request, "forbidden");
      clearSupabaseCookies(response, request);
      copyCookies(authResponse, response);
      return applyRateLimitHeaders(response, result);
    }

    return applyRateLimitHeaders(authResponse, result);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/:path*"],
};

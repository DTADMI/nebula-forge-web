import { createServerClient } from "@supabase/ssr";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import type { User } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

const ADMIN_LOGIN_PATH = "/admin/login";
const ADMIN_ROLE = "admin";

type AuthConfig = {
  supabaseUrl: string;
  supabaseAnonKey: string;
};

export function getSupabaseAuthConfig(): AuthConfig | null {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
  const supabaseAnonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }

  return { supabaseUrl, supabaseAnonKey };
}

export function hasSupabaseAuthConfig() {
  return getSupabaseAuthConfig() !== null;
}

export function isAdminPagePath(pathname: string) {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

export function isAdminLoginPath(pathname: string) {
  return pathname === ADMIN_LOGIN_PATH;
}

export function isProtectedAdminApiPath(pathname: string, method: string) {
  return (
    pathname.startsWith("/api/admin/") ||
    pathname === "/api/settings" ||
    (pathname === "/api/feature-flags" && method.toUpperCase() !== "GET")
  );
}

function buildLoginPath(redirectPath?: string, reason?: string) {
  const searchParams = new URLSearchParams();

  if (redirectPath && redirectPath !== ADMIN_LOGIN_PATH) {
    searchParams.set("redirect", redirectPath);
  }

  if (reason) {
    searchParams.set("reason", reason);
  }

  const search = searchParams.toString();
  return search ? `${ADMIN_LOGIN_PATH}?${search}` : ADMIN_LOGIN_PATH;
}

function copySupabaseCookies(source: NextResponse, target: NextResponse) {
  for (const cookie of source.cookies.getAll()) {
    target.cookies.set(cookie.name, cookie.value);
  }
}

export function clearSupabaseCookies(response: NextResponse, request: NextRequest) {
  for (const cookie of request.cookies.getAll()) {
    if (cookie.name.startsWith("sb-")) {
      response.cookies.delete(cookie.name);
    }
  }
}

async function getUserRole(supabase: ReturnType<typeof createServerClient<Database>>, userId: string) {
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .single();

  return ((profile as { role?: string | null } | null)?.role ?? null) as string | null;
}

export async function requireAdminPage(pathname = "/admin") {
  const config = getSupabaseAuthConfig();

  if (!config) {
    redirect(buildLoginPath(pathname, "auth-unavailable"));
  }

  const cookieStore = await cookies();
  const supabase = createServerClient<Database>(config.supabaseUrl, config.supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll().map((cookie) => ({ name: cookie.name, value: cookie.value }));
      },
      setAll(cookiesToSet) {
        for (const cookie of cookiesToSet) {
          try {
            cookieStore.set(cookie.name, cookie.value, cookie.options);
          } catch {
            // Next.js can reject cookie writes in some server-component paths.
          }
        }
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(buildLoginPath(pathname));
  }

  const role = await getUserRole(supabase, user.id);
  if (role !== ADMIN_ROLE) {
    redirect(buildLoginPath(undefined, "forbidden"));
  }

  return { user, role };
}

type AdminApiAuthSuccess = {
  response: NextResponse;
  user: User;
};

type AdminApiAuthFailure = {
  response: NextResponse;
  user?: never;
};

export async function requireAdminApi(
  request: NextRequest
): Promise<AdminApiAuthSuccess | AdminApiAuthFailure> {
  const config = getSupabaseAuthConfig();

  if (!config) {
    return {
      response: NextResponse.json(
        { error: "Admin authentication is not configured." },
        { status: 503 }
      ),
    };
  }

  const authResponse = NextResponse.next();
  const supabase = createServerClient<Database>(config.supabaseUrl, config.supabaseAnonKey, {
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

  if (!user) {
    const response = NextResponse.json({ error: "Authentication required." }, { status: 401 });
    copySupabaseCookies(authResponse, response);
    return { response };
  }

  const role = await getUserRole(supabase, user.id);
  if (role !== ADMIN_ROLE) {
    const response = NextResponse.json({ error: "Administrator role required." }, { status: 403 });
    clearSupabaseCookies(response, request);
    copySupabaseCookies(authResponse, response);
    return { response };
  }

  return { response: authResponse, user };
}

export function withAdminApiResponse(authResponse: NextResponse, response: NextResponse) {
  copySupabaseCookies(authResponse, response);
  return response;
}

export function getAdminLoginPath(redirectPath?: string, reason?: string) {
  return buildLoginPath(redirectPath, reason);
}

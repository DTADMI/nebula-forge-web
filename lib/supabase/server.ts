import { createServerClient } from "@supabase/ssr";
import type { cookies } from "next/headers";
import type { Database } from "@/types/database";

export async function createServerSupabaseClient() {
  const { cookies: cookieStore } = await import("next/headers");
  const store = await cookieStore();

  return createServerClient<Database>(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!,
    {
      cookies: {
        async getAll() {
          const all = await store.getAll();
          return all.map((c) => ({ name: c.name, value: c.value }));
        },
        async setAll(cookiesToSet) {
          for (const { name, value, options } of cookiesToSet) {
            try {
              await store.set(name, value, options);
            } catch {
              // Cookie may be set on a response already sent
            }
          }
        },
      },
    }
  );
}

export async function createAdminServerClient() {
  const { cookies: cookieStore } = await import("next/headers");
  const store = await cookieStore();

  return createServerClient<Database>(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: {
        async getAll() {
          const all = await store.getAll();
          return all.map((c) => ({ name: c.name, value: c.value }));
        },
        async setAll(cookiesToSet) {
          for (const { name, value, options } of cookiesToSet) {
            try {
              await store.set(name, value, options);
            } catch {
              // Cookie may be set on a response already sent
            }
          }
        },
      },
    }
  );
}

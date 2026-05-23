import { NextResponse, type NextRequest } from "next/server";
import { requireAdminApi, withAdminApiResponse } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";

const DEFAULT_SETTINGS = {
  siteName: "Nebula Forge Digital Studio",
  contactEmail: "contact@nebulaforge.com",
  language: "English",
  rateLimit: "30",
  sessionTimeout: "24",
};

const ALLOWED_KEYS = new Set(Object.keys(DEFAULT_SETTINGS));

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (!auth.user) {
    return auth.response;
  }

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase.from("site_settings").select("key, value");

    if (error) {
      return withAdminApiResponse(
        auth.response,
        NextResponse.json({ error: error.message }, { status: 500 })
      );
    }

    const settings = { ...DEFAULT_SETTINGS };
    for (const row of data ?? []) {
      if (row.key in settings) {
        settings[row.key as keyof typeof settings] = String(row.value ?? "");
      }
    }

    return withAdminApiResponse(
      auth.response,
      NextResponse.json({ settings }, { headers: { "Cache-Control": "no-store" } })
    );
  } catch (error) {
    return withAdminApiResponse(
      auth.response,
      NextResponse.json(
        { error: error instanceof Error ? error.message : "Failed to load settings." },
        { status: 500 }
      )
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (!auth.user) {
    return auth.response;
  }

  try {
    const payload = (await request.json()) as Record<string, unknown>;
    const supabase = createAdminClient();
    const updates = Object.entries(payload)
      .filter(([key]) => ALLOWED_KEYS.has(key))
      .map(([key, value]) => ({
        key,
        value: typeof value === "string" ? value : JSON.stringify(value),
        updated_at: new Date().toISOString(),
      }));

    if (updates.length === 0) {
      return withAdminApiResponse(
        auth.response,
        NextResponse.json({ error: "No valid settings payload provided." }, { status: 400 })
      );
    }

    const { error } = await supabase.from("site_settings").upsert(updates, { onConflict: "key" });

    if (error) {
      return withAdminApiResponse(
        auth.response,
        NextResponse.json({ error: error.message }, { status: 500 })
      );
    }

    const settings = {
      ...DEFAULT_SETTINGS,
      ...Object.fromEntries(updates.map((item) => [item.key, item.value])),
    };

    return withAdminApiResponse(
      auth.response,
      NextResponse.json({ success: true, settings }, { headers: { "Cache-Control": "no-store" } })
    );
  } catch (error) {
    return withAdminApiResponse(
      auth.response,
      NextResponse.json(
        { error: error instanceof Error ? error.message : "Unknown error" },
        { status: 500 }
      )
    );
  }
}

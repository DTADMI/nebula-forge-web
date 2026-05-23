import { NextResponse, type NextRequest } from "next/server";
import { requireAdminApi, withAdminApiResponse } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEFAULT_FEATURE_FLAGS } from "@/lib/feature-flags";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (!auth.user) {
    return auth.response;
  }

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("feature_flags")
      .select("*")
      .order("category", { ascending: true });

    const response = NextResponse.json(
      { flags: error || !data || data.length === 0 ? DEFAULT_FEATURE_FLAGS : data },
      {
        headers: { "Cache-Control": "no-store" },
      }
    );

    return withAdminApiResponse(auth.response, response);
  } catch (error) {
    const response = NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to load feature flags.",
      },
      { status: 500 }
    );

    return withAdminApiResponse(auth.response, response);
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (!auth.user) {
    return auth.response;
  }

  try {
    const { flagId, enabled } = await request.json();

    if (!flagId || typeof enabled !== "boolean") {
      return withAdminApiResponse(
        auth.response,
        NextResponse.json({ error: "flagId and enabled are required." }, { status: 400 })
      );
    }

    if (!DEFAULT_FEATURE_FLAGS.some((flag) => flag.id === flagId)) {
      return withAdminApiResponse(
        auth.response,
        NextResponse.json({ error: "Unknown feature flag." }, { status: 400 })
      );
    }

    const supabase = createAdminClient();
    const updatedAt = new Date().toISOString();
    const { error } = await supabase.from("feature_flags").upsert(
      { id: flagId, enabled, updated_at: updatedAt },
      { onConflict: "id" }
    );

    if (error) {
      return withAdminApiResponse(
        auth.response,
        NextResponse.json({ error: error.message }, { status: 500 })
      );
    }

    return withAdminApiResponse(
      auth.response,
      NextResponse.json(
        { success: true, flagId, enabled, updatedAt },
        { headers: { "Cache-Control": "no-store" } }
      )
    );
  } catch (error) {
    return withAdminApiResponse(
      auth.response,
      NextResponse.json(
        { error: error instanceof Error ? error.message : "Unknown error" },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      )
    );
  }
}

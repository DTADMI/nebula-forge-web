import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEFAULT_FEATURE_FLAGS } from "@/lib/feature-flags";

export async function GET() {
  try {
    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from("feature_flags")
      .select("*")
      .order("category", { ascending: true });

    if (error || !data || data.length === 0) {
      return NextResponse.json({ flags: DEFAULT_FEATURE_FLAGS }, {
        headers: { "Cache-Control": "public, s-maxage=5, stale-while-revalidate=10" },
      });
    }

    return NextResponse.json({ flags: data }, {
      headers: { "Cache-Control": "public, s-maxage=10, stale-while-revalidate=30" },
    });
  } catch {
    return NextResponse.json({ flags: DEFAULT_FEATURE_FLAGS }, {
      headers: { "Cache-Control": "public, s-maxage=5, stale-while-revalidate=10" },
    });
  }
}

export async function POST(request: Request) {
  try {
    const { flagId, enabled } = await request.json();

    if (!flagId || typeof enabled !== "boolean") {
      return NextResponse.json(
        { error: "flagId and enabled are required" },
        { status: 400 }
      );
    }

    if (!DEFAULT_FEATURE_FLAGS.some((f) => f.id === flagId)) {
      return NextResponse.json(
        { error: "Unknown feature flag" },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();
    const { error } = await supabase.from("feature_flags").upsert(
      { id: flagId, enabled, updated_at: new Date().toISOString() },
      { onConflict: "id" }
    );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Unknown error" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

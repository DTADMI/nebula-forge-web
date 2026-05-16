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

    if (error) {
      return NextResponse.json({ flags: DEFAULT_FEATURE_FLAGS });
    }

    return NextResponse.json({ flags: data.length > 0 ? data : DEFAULT_FEATURE_FLAGS });
  } catch {
    return NextResponse.json({ flags: DEFAULT_FEATURE_FLAGS });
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

    const supabase = createAdminClient();
    const { error } = await supabase
      .from("feature_flags")
      .upsert({
        id: flagId,
        enabled,
        updated_at: new Date().toISOString(),
      });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Unknown error" },
      { status: 500 }
    );
  }
}

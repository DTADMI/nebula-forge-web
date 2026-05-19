import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const supabase = createAdminClient();

    const allowedKeys = new Set([
      "siteName",
      "contactEmail",
      "language",
      "rateLimit",
      "sessionTimeout",
    ]);

    for (const [key, value] of Object.entries(body)) {
      if (!allowedKeys.has(key)) continue;
      const serializedValue = typeof value === "string" ? value : JSON.stringify(value);
      await supabase.from("site_settings").upsert(
        { key, value: serializedValue, updated_at: new Date().toISOString() },
        { onConflict: "key" }
      );
    }

    return NextResponse.json({ success: true }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Unknown error" },
      { status: 500 }
    );
  }
}

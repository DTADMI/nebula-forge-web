import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEFAULT_FEATURE_FLAGS, type FeatureFlag } from "@/lib/feature-flags";

function buildPublicFlags() {
  const now = new Date().toISOString();
  return DEFAULT_FEATURE_FLAGS.filter((flag) => flag.category !== "admin").map((flag) => ({
    ...flag,
    createdAt: now,
    updatedAt: now,
  })) satisfies FeatureFlag[];
}

export async function GET() {
  const defaultFlags = buildPublicFlags();

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("feature_flags")
      .select("*")
      .in("category", ["core", "project", "experimental"])
      .order("category", { ascending: true });

    if (error || !data || data.length === 0) {
      return NextResponse.json(
        { flags: defaultFlags },
        {
          headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" },
        }
      );
    }

    return NextResponse.json(
      { flags: data },
      {
        headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" },
      }
    );
  } catch {
    return NextResponse.json(
      { flags: defaultFlags },
      {
        headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" },
      }
    );
  }
}

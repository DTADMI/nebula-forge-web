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

    const [{ data: featureFlags }, { count: cmsCount }, { count: contactCount }, { count: partnerCount }] =
      await Promise.all([
        supabase.from("feature_flags").select("*"),
        supabase.from("cms_pages").select("*", { count: "exact", head: true }),
        supabase
          .from("contact_inquiries")
          .select("*", { count: "exact", head: true })
          .in("status", ["new", "read"]),
        supabase
          .from("partner_inquiries")
          .select("*", { count: "exact", head: true })
          .in("status", ["new", "read"]),
      ]);

    const flags = featureFlags?.length ? featureFlags : DEFAULT_FEATURE_FLAGS;
    const enabledCount = flags.filter((flag) => Boolean(flag.enabled)).length;
    const projectFlags = flags.filter((flag) => flag.category === "project");
    const categoryStats = ["core", "project", "admin", "experimental"].map((category) => {
      const categoryFlags = flags.filter((flag) => flag.category === category);
      return {
        category,
        total: categoryFlags.length,
        enabled: categoryFlags.filter((flag) => Boolean(flag.enabled)).length,
      };
    });

    const response = NextResponse.json(
      {
        stats: {
          featureFlags: {
            total: flags.length,
            enabled: enabledCount,
          },
          projects: {
            total: projectFlags.length,
            enabled: projectFlags.filter((flag) => Boolean(flag.enabled)).length,
          },
          cmsPages: cmsCount ?? 0,
          openInquiries: (contactCount ?? 0) + (partnerCount ?? 0),
        },
        categoryStats,
      },
      { headers: { "Cache-Control": "no-store" } }
    );

    return withAdminApiResponse(auth.response, response);
  } catch (error) {
    return withAdminApiResponse(
      auth.response,
      NextResponse.json(
        { error: error instanceof Error ? error.message : "Failed to load dashboard." },
        { status: 500 }
      )
    );
  }
}

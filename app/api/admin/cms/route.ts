import { NextResponse, type NextRequest } from "next/server";
import { requireAdminApi, withAdminApiResponse } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (!auth.user) {
    return auth.response;
  }

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("cms_pages")
      .select("id, slug, title, locale, published, updated_at")
      .order("slug", { ascending: true });

    if (error) {
      return withAdminApiResponse(
        auth.response,
        NextResponse.json({ error: error.message }, { status: 500 })
      );
    }

    return withAdminApiResponse(
      auth.response,
      NextResponse.json({ pages: data ?? [] }, { headers: { "Cache-Control": "no-store" } })
    );
  } catch (error) {
    return withAdminApiResponse(
      auth.response,
      NextResponse.json(
        { error: error instanceof Error ? error.message : "Failed to load CMS pages." },
        { status: 500 }
      )
    );
  }
}

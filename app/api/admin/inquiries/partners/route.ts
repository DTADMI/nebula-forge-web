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
      .from("partner_inquiries")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return withAdminApiResponse(
        auth.response,
        NextResponse.json({ error: error.message }, { status: 500 })
      );
    }

    return withAdminApiResponse(auth.response, NextResponse.json({ inquiries: data ?? [] }));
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

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (!auth.user) {
    return auth.response;
  }

  try {
    const { id, status } = await request.json();

    if (!id || !status) {
      return withAdminApiResponse(
        auth.response,
        NextResponse.json({ error: "id and status are required" }, { status: 400 })
      );
    }

    const supabase = createAdminClient();
    const { error } = await supabase
      .from("partner_inquiries")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      return withAdminApiResponse(
        auth.response,
        NextResponse.json({ error: error.message }, { status: 500 })
      );
    }

    return withAdminApiResponse(auth.response, NextResponse.json({ success: true, id, status }));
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

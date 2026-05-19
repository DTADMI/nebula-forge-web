import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkRateLimit, getClientIP, RATE_LIMITS } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (body.website) {
      return NextResponse.json({ success: true });
    }

    const { firstName, lastName, email, company, partnerType, location, message } = body;

    if (!firstName || !lastName || !email || !company || !partnerType) {
      return NextResponse.json(
        { error: "First name, last name, email, company, and partner type are required" },
        { status: 400 }
      );
    }

    const identifier = getClientIP(request);
    const rateLimit = await checkRateLimit(identifier, RATE_LIMITS.forms.partner);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many submissions. Please try again later." },
        {
          status: 429,
          headers: {
            "X-RateLimit-Limit": String(rateLimit.limit),
            "X-RateLimit-Remaining": String(rateLimit.remaining),
            "Retry-After": String(rateLimit.retryAfter ?? 300),
          },
        }
      );
    }

    const supabase = createAdminClient();
    const { error } = await supabase.from("partner_inquiries").insert({
      first_name: firstName,
      last_name: lastName,
      email,
      company,
      partner_type: partnerType,
      location: location || null,
      message: message || null,
      source: "partner_form",
    });

    if (error) {
      console.error("[api/partners] Failed to store inquiry:", error.message);
      return NextResponse.json({ error: "Failed to save your inquiry. Please try again." }, { status: 500 });
    }

    return NextResponse.json({ success: true }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }
}

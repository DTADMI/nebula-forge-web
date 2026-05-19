import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkRateLimit, getClientIP, RATE_LIMITS } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (body.website) {
      return NextResponse.json({ success: true });
    }

    const { name, email, subject, message } = body;

    if (!name || !email || !subject || !message) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    if (typeof name !== "string" || typeof email !== "string" || typeof subject !== "string" || typeof message !== "string") {
      return NextResponse.json({ error: "Invalid field types" }, { status: 400 });
    }

    const identifier = getClientIP(request);
    const rateLimit = await checkRateLimit(identifier, RATE_LIMITS.forms.contact);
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
    const { error } = await supabase.from("contact_inquiries").insert({
      name,
      email,
      subject,
      message,
      source: "contact_form",
    });

    if (error) {
      console.error("[api/contact] Failed to store inquiry:", error.message);
      return NextResponse.json({ error: "Failed to save your message. Please try again." }, { status: 500 });
    }

    return NextResponse.json({ success: true }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }
}

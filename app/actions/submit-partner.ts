"use server";

import { headers } from "next/headers";
import { partnerFormSchema } from "@/lib/validators";
import { sendPartnerEmail } from "@/lib/email";

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string, maxRequests = 3, windowMs = 60_000): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count++;
  return true;
}

export async function submitPartner(formData: FormData) {
  const headersList = await headers();
  const ip =
    headersList.get("x-forwarded-for") ??
    headersList.get("x-real-ip") ??
    "unknown";

  if (!checkRateLimit(ip)) {
    return { success: false, message: "Too many submissions. Please try again later." };
  }

  const raw = {
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    company: formData.get("company"),
    partnerType: formData.get("partnerType"),
    location: formData.get("location"),
    message: formData.get("message"),
    website: formData.get("website"),
  };

  const result = partnerFormSchema.safeParse(raw);
  if (!result.success) {
    return { success: false, message: "Invalid form data." };
  }

  if (result.data.website) {
    return { success: true, message: "Inquiry submitted!" };
  }

  try {
    await sendPartnerEmail({
      firstName: result.data.firstName,
      lastName: result.data.lastName,
      email: result.data.email,
      company: result.data.company,
      partnerType: result.data.partnerType,
      location: result.data.location,
      message: result.data.message,
    });
  } catch (error) {
    console.error("[Partner Form] Email send failed:", error);
    return { success: false, message: "Failed to submit inquiry. Please try again later or email us directly." };
  }

  return { success: true, message: "Inquiry submitted!" };
}

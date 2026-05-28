"use server";

import { headers } from "next/headers";
import { contactFormSchema } from "@/lib/validators";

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

export async function submitContact(formData: FormData) {
  const headersList = await headers();
  const ip =
    headersList.get("x-forwarded-for") ??
    headersList.get("x-real-ip") ??
    "unknown";

  if (!checkRateLimit(ip)) {
    return { success: false, message: "Too many submissions. Please try again later." };
  }

  const raw = {
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject"),
    message: formData.get("message"),
    website: formData.get("website"),
  };

  const result = contactFormSchema.safeParse(raw);
  if (!result.success) {
    return { success: false, message: "Invalid form data." };
  }

  if (result.data.website) {
    return { success: true, message: "Message sent!" };
  }

  console.log(
    "[Contact Form]",
    JSON.stringify({ name: result.data.name, email: result.data.email, subject: result.data.subject, message: result.data.message }, null, 2)
  );

  return { success: true, message: "Message sent!" };
}

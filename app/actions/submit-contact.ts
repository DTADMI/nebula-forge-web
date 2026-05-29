"use server";

import { headers } from "next/headers";
import { contactFormSchema } from "@/lib/validators";
import { sendContactEmail } from "@/lib/email";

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

  try {
    await sendContactEmail({
      name: result.data.name,
      email: result.data.email,
      subject: result.data.subject,
      message: result.data.message,
    });
  } catch (error) {
    console.error("[Contact Form] Email send failed:", error);
    return { success: false, message: "Failed to send message. Please try again later or email us directly." };
  }

  return { success: true, message: "Message sent!" };
}

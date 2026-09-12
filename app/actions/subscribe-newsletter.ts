"use server";

import { headers } from "next/headers";
import { newsletterFormSchema } from "@/lib/validators";
import { subscribeToNewsletter } from "@/lib/email";

// In-memory, per-instance rate limit. Best effort (like the contact action):
// it protects against accidental double-submits and naive abuse on a single
// serverless instance. Serious abuse is handled at the edge/WAF layer.
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string, maxRequests = 5, windowMs = 60_000): boolean {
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

export async function subscribeNewsletter(formData: FormData) {
  const headersList = await headers();
  const ip =
    headersList.get("x-forwarded-for") ??
    headersList.get("x-real-ip") ??
    "unknown";

  if (!checkRateLimit(ip)) {
    return { success: false, message: "Too many submissions. Please try again later." };
  }

  const result = newsletterFormSchema.safeParse({
    email: formData.get("email"),
    website: formData.get("website"),
  });

  if (!result.success) {
    return { success: false, message: "Valid email is required." };
  }

  // Honeypot: silently accept bot submissions without doing any work.
  if (result.data.website) {
    return { success: true, message: "Subscribed!" };
  }

  try {
    await subscribeToNewsletter(result.data.email);
  } catch (error) {
    console.error("[Newsletter Form] Subscribe failed:", error);
    return { success: false, message: "Failed to subscribe. Please try again later." };
  }

  return { success: true, message: "Subscribed!" };
}

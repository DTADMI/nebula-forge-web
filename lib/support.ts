// Voluntary financial support (donation) link.
//
// Set NEXT_PUBLIC_SUPPORT_URL in .env to your donation page
// (Liberapay, Ko-fi, Open Collective, GitHub Sponsors, Stripe Payment Link...).
// When unset, the "Support us" button falls back to the contact page.
//
// This is a public link (no secret), inlined at build time for the static site.
export const SUPPORT_URL: string = process.env.NEXT_PUBLIC_SUPPORT_URL ?? "";

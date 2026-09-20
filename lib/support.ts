// Voluntary financial support via Liberapay.
//
// Liberapay (https://liberapay.com) is a non-profit, free-software (AGPL)
// donation platform for recurring contributions. It charges no fee on
// donations: 100% of what a supporter gives goes to the project.
//
// Configuration:
//   NEXT_PUBLIC_LIBERAPAY_USERNAME=<your-liberapay-username>
//
// Until the account is created and the variable is set, the support page
// (/soutien) shows a "coming soon" note instead of a donate button.

export const LIBERAPAY_USERNAME: string = process.env.NEXT_PUBLIC_LIBERAPAY_USERNAME ?? "";

/** URL of the Liberapay donate page, or "" when the account is not configured. */
export function getLiberapayDonateUrl(): string {
  return LIBERAPAY_USERNAME ? `https://liberapay.com/${LIBERAPAY_USERNAME}/donate` : "";
}

/** URL of the Liberapay public profile, or "" when the account is not configured. */
export function getLiberapayProfileUrl(): string {
  return LIBERAPAY_USERNAME ? `https://liberapay.com/${LIBERAPAY_USERNAME}/` : "";
}

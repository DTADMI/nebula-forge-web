"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useTranslation } from "@/lib/i18n/provider";
import { getLiberapayDonateUrl } from "@/lib/support";
import { cn } from "@/lib/utils";

type LiberapayButtonVariant = "solid" | "outline";
type LiberapayButtonSize = "sm" | "md" | "lg";

type LiberapayButtonProps = {
  /** Override the default label. Defaults to "Donate on Liberapay" (configured) or "Support us" (fallback). */
  label?: string;
  /** Visual style. */
  variant?: LiberapayButtonVariant;
  /** Size. */
  size?: LiberapayButtonSize;
  /** Extra classes appended to the button. */
  className?: string;
  /**
   * When the Liberapay account is not configured yet:
   * - true  (default): render a link to /soutien
   * - false: render nothing (the caller handles the "coming soon" case)
   */
  fallback?: boolean;
};

const SIZE_CLASSES: Record<LiberapayButtonSize, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-5 py-2.5 text-sm",
  lg: "px-6 py-3 text-base",
};

const VARIANT_CLASSES: Record<LiberapayButtonVariant, string> = {
  solid: "bg-royal-orange text-white hover:bg-royal-orange/90",
  outline: "border border-royal-orange text-royal-orange hover:bg-royal-orange/10",
};

const ICON_SIZE: Record<LiberapayButtonSize, string> = {
  sm: "h-4 w-4",
  md: "h-4 w-4",
  lg: "h-5 w-5",
};

/**
 * Reusable Liberapay donate button.
 *
 * When NEXT_PUBLIC_LIBERAPAY_USERNAME is set, the button links out to the
 * Liberapay donate page (recurring, 0% fee). Otherwise it links to /soutien
 * (or renders nothing when fallback is false).
 */
export function LiberapayButton({
  label,
  variant = "solid",
  size = "md",
  className,
  fallback = true,
}: LiberapayButtonProps) {
  const { t } = useTranslation();
  const donateUrl = getLiberapayDonateUrl();

  if (!donateUrl && !fallback) return null;

  const text = label ?? (donateUrl ? t("support.donateButton") : t("footer.support"));
  const href = donateUrl || "/soutien";
  const external = Boolean(donateUrl);

  const classes = cn(
    "inline-flex items-center gap-2 rounded-lg font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-orange/40 focus-visible:ring-offset-2",
    SIZE_CLASSES[size],
    VARIANT_CLASSES[variant],
    className
  );

  const content = (
    <>
      <Heart className={ICON_SIZE[size]} aria-hidden="true" />
      {text}
    </>
  );

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
        {content}
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      {content}
    </Link>
  );
}
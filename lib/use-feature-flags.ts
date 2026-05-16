"use client";

import { useState, useEffect } from "react";
import { getFeatureFlags, isFeatureEnabled, type FeatureFlag } from "@/lib/feature-flags";

let cachedFlags: Record<string, FeatureFlag> | null = null;

export async function getCachedFlags(): Promise<Record<string, FeatureFlag>> {
  if (cachedFlags) return cachedFlags;
  cachedFlags = await getFeatureFlags();
  return cachedFlags;
}

export function useFeatureFlags() {
  const [flags, setFlags] = useState<Record<string, FeatureFlag> | null>(null);

  useEffect(() => {
    getCachedFlags().then(setFlags);
  }, []);

  function check(flagId: string): boolean {
    if (!flags) return true; // Default to showing content during loading
    return isFeatureEnabled(flags, flagId);
  }

  return { flags, check, loading: flags === null };
}

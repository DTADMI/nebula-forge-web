"use client";

import { useState, useEffect, useRef } from "react";
import { getFeatureFlags, isFeatureEnabled, type FeatureFlag } from "@/lib/feature-flags";

let cachedFlags: Record<string, FeatureFlag> | null = null;
let cacheTimestamp = 0;
const CLIENT_CACHE_TTL = 60_000; // 1 minute

export async function getCachedFlags(): Promise<Record<string, FeatureFlag>> {
  if (cachedFlags && Date.now() - cacheTimestamp < CLIENT_CACHE_TTL) return cachedFlags;
  cachedFlags = await getFeatureFlags();
  cacheTimestamp = Date.now();
  return cachedFlags;
}

export function invalidateClientFlagsCache() {
  cachedFlags = null;
  cacheTimestamp = 0;
}

export function useFeatureFlags() {
  const [flags, setFlags] = useState<Record<string, FeatureFlag> | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    getCachedFlags().then((f) => {
      if (mountedRef.current) setFlags(f);
    });
    return () => {
      mountedRef.current = false;
    };
  }, []);

  function check(flagId: string): boolean {
    if (!flags) return false;
    return isFeatureEnabled(flags, flagId);
  }

  return { flags, check, loading: flags === null };
}

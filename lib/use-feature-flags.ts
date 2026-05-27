import { getFeatureFlags, isFeatureEnabled, type FeatureFlag } from "@/lib/feature-flags";
import { useEffect, useState } from "react";

type CheckFn = (flagId: string) => boolean;

interface UseFeatureFlagsResult {
  flags: Record<string, FeatureFlag> | null;
  loading: boolean;
  error: Error | null;
  check: CheckFn;
}

export function useFeatureFlags(): UseFeatureFlagsResult {
  const [flags, setFlags] = useState<Record<string, FeatureFlag> | null>(null);

  useEffect(() => {
    getFeatureFlags().then(setFlags);
  }, []);

  return {
    flags,
    loading: !flags,
    error: null,
    check: (flagId: string) => (flags ? isFeatureEnabled(flags, flagId) : false),
  };
}

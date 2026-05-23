"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, Shield } from "lucide-react";
import { createBrowserClient } from "@/lib/supabase/client";

interface ProfileRow {
  role: string | null;
}

const reasonMessages: Record<string, string> = {
  forbidden: "Access denied. Administrator privileges are required.",
  "auth-unavailable": "Authentication is unavailable in this environment.",
  "rate-limited": "Too many attempts. Wait a moment before trying again.",
};

export default function AdminLoginForm({ disabled = false }: { disabled?: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/admin";
  const initialReason = searchParams.get("reason");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const hint = useMemo(
    () => (initialReason ? reasonMessages[initialReason] ?? "" : ""),
    [initialReason]
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled) {
      return;
    }

    setError("");
    setLoading(true);

    try {
      const supabase = createBrowserClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError || !data.user) {
        setError("Invalid credentials. Access is restricted to authorized administrators.");
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

      const typedProfile = profile as ProfileRow | null;
      if (profileError || typedProfile?.role !== "admin") {
        await supabase.auth.signOut();
        setError("Access denied. Administrator privileges are required.");
        return;
      }

      router.push(redirect);
      router.refresh();
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "An unexpected error occurred."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {hint ? (
        <div className="rounded-2xl border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
          {hint}
        </div>
      ) : null}

      <div className="space-y-4">
        <label className="block space-y-2 text-sm">
          <span className="font-medium text-foreground">Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={disabled || loading}
            required
            autoComplete="email"
            placeholder="admin@example.com"
            className="h-12 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
          />
        </label>

        <label className="block space-y-2 text-sm">
          <span className="font-medium text-foreground">Password</span>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={disabled || loading}
              required
              autoComplete="current-password"
              placeholder="Enter your password"
              className="h-12 w-full rounded-2xl border border-input bg-background px-4 pr-12 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              className="absolute right-3 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </label>
      </div>

      {error ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={disabled || loading}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-royal-green via-royal-blue to-purple px-4 text-sm font-medium text-white shadow-lg shadow-royal-blue/15 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Shield className="h-4 w-4" />}
        {loading ? "Signing in..." : "Sign in to admin"}
      </button>

      <div className="rounded-2xl border border-border bg-muted/20 px-4 py-3 text-xs leading-6 text-muted-foreground">
        Accounts are created outside the public site. Use the Supabase dashboard and the admin
        provisioning function to establish administrator access.
      </div>
    </form>
  );
}

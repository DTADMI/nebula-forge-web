import { Suspense } from "react";
import type { Metadata } from "next";
import AdminLoginForm from "./login-form";
import { hasSupabaseAuthConfig } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Admin",
  robots: "noindex, nofollow",
};

function LoginFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-lg">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="mt-4 text-sm text-muted-foreground">Loading sign-in surface...</p>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  const authConfigured = hasSupabaseAuthConfig();

  return (
    <Suspense fallback={<LoginFallback />}>
      <div className="flex min-h-screen items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-lg">
          <div className="mb-8 text-center">
            <h1 className="text-2xl font-semibold tracking-tight">Admin access</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Restricted to authenticated Nebula Forge administrators.
            </p>
          </div>

          {!authConfigured ? (
            <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              Supabase authentication is not configured for this environment.
            </div>
          ) : null}

          <div className="mt-6">
            <AdminLoginForm disabled={!authConfigured} />
          </div>
        </div>
      </div>
    </Suspense>
  );
}

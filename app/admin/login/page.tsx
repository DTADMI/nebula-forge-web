import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { LockKeyhole, Orbit, ShieldCheck } from "lucide-react";
import AdminLoginForm from "./login-form";
import { hasSupabaseAuthConfig } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Admin",
  robots: "noindex, nofollow",
};

function LoginFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-lg">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="mt-4 text-sm text-muted-foreground">Loading admin sign-in...</p>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  const authConfigured = hasSupabaseAuthConfig();

  return (
    <Suspense fallback={<LoginFallback />}>
      <div className="min-h-screen bg-background">
        <div className="grid min-h-screen lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <section className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6 lg:px-10">
            <div className="w-full max-w-md space-y-8">
              <div className="space-y-6">
                <Link href="/" className="inline-flex items-center gap-3">
                  <Image
                    src="/images/NebulaForge_logo-sm.png"
                    alt="Nebula Forge"
                    width={52}
                    height={52}
                    className="h-13 w-13 object-contain"
                    priority
                  />
                  <div className="min-w-0">
                    <div className="text-lg font-semibold tracking-tight text-foreground">
                      Nebula Forge
                    </div>
                    <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                      Admin portal
                    </div>
                  </div>
                </Link>

                <div className="space-y-3">
                  <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                    Secure operator access
                  </h1>
                  <p className="max-w-md text-sm leading-6 text-muted-foreground sm:text-base">
                    This workspace is reserved for manually provisioned Nebula Forge administrators.
                    Public sign-up is disabled. Every admin route validates both session state and role.
                  </p>
                </div>

                {!authConfigured ? (
                  <div className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                    Supabase authentication is not configured for this environment.
                  </div>
                ) : null}
              </div>

              <AdminLoginForm disabled={!authConfigured} />

              <div className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-3">
                <div className="rounded-2xl border border-border bg-card px-4 py-3">
                  <ShieldCheck className="mb-2 h-4 w-4 text-royal-green" />
                  Role-gated
                </div>
                <div className="rounded-2xl border border-border bg-card px-4 py-3">
                  <LockKeyhole className="mb-2 h-4 w-4 text-royal-blue" />
                  Session-checked
                </div>
                <div className="rounded-2xl border border-border bg-card px-4 py-3">
                  <Orbit className="mb-2 h-4 w-4 text-purple" />
                  Dashboard-provisioned
                </div>
              </div>
            </div>
          </section>

          <aside className="relative hidden min-h-screen overflow-hidden lg:flex">
            <Image
              src="/images/og-image.png"
              alt="Nebula Forge"
              fill
              priority
              sizes="50vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-[linear-gradient(160deg,rgba(15,23,42,0.55),rgba(30,64,175,0.35),rgba(39,103,73,0.45))]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(194,65,12,0.2),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(107,70,193,0.22),transparent_40%)]" />

            <div className="relative z-10 flex w-full flex-col justify-between p-10 xl:p-14">
              <div className="flex items-center gap-3 text-white">
                <div className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em]">
                  Internal
                </div>
              </div>

              <div className="max-w-xl space-y-6 text-white">
                <div className="space-y-3">
                  <p className="text-sm font-medium uppercase tracking-[0.25em] text-white/70">
                    Nebula Forge Digital Studio
                  </p>
                  <h2 className="text-4xl font-semibold tracking-tight xl:text-5xl">
                    Guard the portfolio, not just the route.
                  </h2>
                  <p className="max-w-lg text-base leading-7 text-white/78">
                    Admin access is provisioned through Supabase Auth and elevated by a secured
                    database function. The operator surface follows the same mobile-first, split-view
                    structure used in QuestHunt.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="border-l border-white/25 pl-4">
                    <div className="text-3xl font-semibold">8</div>
                    <div className="mt-1 text-sm text-white/70">Guarded admin pages</div>
                  </div>
                  <div className="border-l border-white/25 pl-4">
                    <div className="text-3xl font-semibold">3</div>
                    <div className="mt-1 text-sm text-white/70">Protected write APIs</div>
                  </div>
                  <div className="border-l border-white/25 pl-4">
                    <div className="text-3xl font-semibold">1</div>
                    <div className="mt-1 text-sm text-white/70">Provisioning workflow</div>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </Suspense>
  );
}

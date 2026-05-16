"use client";

import { Suspense } from "react";
import type { Metadata } from "next";
import AdminLoginForm from "./login-form";

export const metadata: Metadata = {
  title: "Admin",
  robots: "noindex, nofollow",
};

function LoginFallback() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 shadow-lg">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="mt-4 text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<LoginFallback />}>
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 shadow-lg">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold">Admin Access</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Nebula Forge administration panel. Authorized personnel only.
            </p>
          </div>

          <AdminLoginForm />
        </div>
      </div>
    </Suspense>
  );
}

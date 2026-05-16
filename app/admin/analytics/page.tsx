"use client";

import { BarChart3 } from "lucide-react";

export default function AdminAnalyticsPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="mt-2 text-muted-foreground">
          Usage and engagement metrics for the Nebula Forge website.
        </p>
      </div>

      <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
        <BarChart3 className="mx-auto h-12 w-12 text-muted-foreground/50" />
        <h2 className="mt-4 text-lg font-semibold">Analytics Coming Soon</h2>
        <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
          Detailed analytics will be available once the site is live and receiving traffic.
          Vercel Analytics is already configured for basic page view tracking.
        </p>
      </div>
    </div>
  );
}

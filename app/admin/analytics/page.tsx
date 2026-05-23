import { BarChart3 } from "lucide-react";
import { requireAdminPage } from "@/lib/auth/admin";

export default async function AdminAnalyticsPage() {
  await requireAdminPage("/admin/analytics");

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Analytics</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground md:text-base">
          This route is now guarded like the rest of the admin surface. Instrumentation is still a
          later phase; the secure shell and shared admin query layer are in place first.
        </p>
      </section>

      <section className="rounded-2xl border border-dashed border-border bg-card p-12 text-center shadow-sm">
        <BarChart3 className="mx-auto h-12 w-12 text-muted-foreground/60" />
        <h2 className="mt-4 text-lg font-semibold">Analytics delivery is still pending</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Recommended next phase: connect Vercel Analytics, inquiry conversion metrics, and feature
          flag adoption reporting into this secured workspace.
        </p>
      </section>
    </div>
  );
}

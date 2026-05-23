"use client";

import { FileText } from "lucide-react";
import { EmptyState } from "@/components/ui/error-state";
import { useAdminCmsPages } from "@/lib/admin/hooks";

export default function AdminCMSPageClient() {
  const { data: pages } = useAdminCmsPages();

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Content inventory</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground md:text-base">
          The CMS listing now resolves through a guarded admin API and TanStack suspense boundary,
          so the content table behaves the same way as the rest of the admin surface.
        </p>
      </section>

      <section className="rounded-2xl border border-border bg-card shadow-sm">
        <div className="border-b border-border px-6 py-4">
          <h2 className="text-lg font-semibold">Pages</h2>
        </div>
        {pages.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No CMS pages configured"
              message="Seed the CMS tables in Supabase before publishing managed content."
              icon={FileText}
            />
          </div>
        ) : (
          <div className="divide-y divide-border">
            {pages.map((page) => (
              <article
                key={page.id}
                className="flex flex-col gap-4 px-6 py-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold">{page.title}</p>
                    <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                      /{page.slug}
                    </span>
                    <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary uppercase">
                      {page.locale}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Updated {new Date(page.updated_at).toLocaleString()}
                  </p>
                </div>
                <span
                  className={
                    page.published
                      ? "inline-flex w-fit rounded-full bg-emerald/15 px-2.5 py-1 text-xs font-medium text-emerald"
                      : "inline-flex w-fit rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground"
                  }
                >
                  {page.published ? "Published" : "Draft"}
                </span>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

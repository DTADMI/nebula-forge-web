"use client";

import { FileText } from "lucide-react";

const CMS_PAGES = [
  { slug: "about", title: "About Page", lastUpdated: "2026-05-15" },
  { slug: "contact", title: "Contact Page", lastUpdated: "2026-05-15" },
  { slug: "home", title: "Home Page", lastUpdated: "2026-05-15" },
  { slug: "partners", title: "Partners Page", lastUpdated: "2026-05-15" },
  { slug: "careers", title: "Careers Page", lastUpdated: "2026-05-15" },
  { slug: "blog", title: "Blog Page", lastUpdated: "2026-05-15" },
];

export default function AdminCMSPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Content Management</h1>
        <p className="mt-2 text-muted-foreground">
          Manage page content across the site. Content is sourced from the database with hardcoded fallbacks.
        </p>
      </div>

      <div className="rounded-xl border border-border bg-card">
        <div className="border-b border-border px-6 py-4">
          <h2 className="font-semibold">Pages</h2>
        </div>
        <div className="divide-y divide-border">
          {CMS_PAGES.map((page) => (
            <div
              key={page.slug}
              className="flex items-center justify-between px-6 py-4 hover:bg-muted/30 transition-colors"
            >
              <div className="flex items-center gap-3">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <div>
                  <span className="text-sm font-medium">{page.title}</span>
                  <span className="ml-2 text-xs text-muted-foreground">
                    /{page.slug}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xs text-muted-foreground">
                  Updated: {page.lastUpdated}
                </span>
                <span className="rounded-full bg-emerald/10 px-2.5 py-0.5 text-xs font-medium text-emerald">
                  Published
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

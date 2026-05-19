import { createAdminClient } from "@/lib/supabase/admin";
import { FileText } from "lucide-react";

interface CMSPage {
  id: string;
  slug: string;
  title: string;
  locale: string;
  published: boolean;
  updated_at: string;
}

const FALLBACK_PAGES = [
  { slug: "about", title: "About Page" },
  { slug: "contact", title: "Contact Page" },
  { slug: "home", title: "Home Page" },
  { slug: "partners", title: "Partners Page" },
  { slug: "careers", title: "Careers Page" },
  { slug: "blog", title: "Blog Page" },
];

export default async function AdminCMSPage() {
  let pages: CMSPage[] = [];

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("cms_pages")
      .select("id, slug, title, locale, published, updated_at")
      .order("slug", { ascending: true });

    if (!error && data) {
      pages = data as CMSPage[];
    }
  } catch {
    // Fall through to hardcoded fallback
  }

  const displayPages =
    pages.length > 0
      ? pages
      : FALLBACK_PAGES.map((p) => ({
          id: p.slug,
          slug: p.slug,
          title: p.title,
          locale: "en",
          published: true,
          updated_at: new Date().toISOString().split("T")[0],
        }));

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Content Management</h1>
        <p className="mt-2 text-muted-foreground">
          Manage page content across the site. {pages.length === 0 ? "Using hardcoded fallback — connect the database for live content." : `Showing ${pages.length} pages from the database.`}
        </p>
      </div>

      <div className="rounded-xl border border-border bg-card">
        <div className="border-b border-border px-6 py-4">
          <h2 className="font-semibold">Pages</h2>
        </div>
        <div className="divide-y divide-border">
          {displayPages.map((page) => (
            <div
              key={page.id}
              className="flex items-center justify-between px-6 py-4 hover:bg-muted/30 transition-colors"
            >
              <div className="flex items-center gap-3">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <div>
                  <span className="text-sm font-medium">{page.title}</span>
                  <span className="ml-2 text-xs text-muted-foreground">
                    /{page.slug}
                  </span>
                  {page.locale !== "en" && (
                    <span className="ml-1.5 rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium uppercase">
                      {page.locale}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xs text-muted-foreground">
                  Updated: {page.updated_at}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    page.published
                      ? "bg-emerald/10 text-emerald"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {page.published ? "Published" : "Draft"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createBrowserClient } from "@/lib/supabase/client";
import { AdminHeader } from "@/components/admin/admin-header";
import { AdminSidebar, getAdminPageMeta } from "@/components/admin/admin-sidebar";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isLoginPage = pathname === "/admin/login";
  const pageMeta = useMemo(() => getAdminPageMeta(pathname), [pathname]);

  async function handleSignOut() {
    await createBrowserClient().auth.signOut();
    document.cookie.split(";").forEach((cookie) => {
      const name = cookie.trim().split("=")[0];
      if (name.startsWith("sb-")) {
        document.cookie = `${name}=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
      }
    });
    router.push("/admin/login");
    router.refresh();
  }

  if (isLoginPage) {
    return <>{children}</>;
  }

  return (
    <div className="relative flex min-h-screen w-full overflow-x-clip bg-muted/30">
      <AdminSidebar isOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col lg:pl-72">
        <AdminHeader
          title={pageMeta.title}
          subtitle={pageMeta.subtitle}
          onOpenMenu={() => setMobileOpen(true)}
          onSignOut={handleSignOut}
        />
        <main className="min-h-screen min-w-0 pt-16">
          <div className="h-[calc(100vh-4rem)] overflow-y-auto p-4 md:p-6 lg:p-8">{children}</div>
        </main>
      </div>
    </div>
  );
}

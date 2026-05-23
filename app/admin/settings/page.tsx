import AdminSettingsPageClient from "./page-client";
import { requireAdminPage } from "@/lib/auth/admin";
import { AdminPageBoundary } from "@/components/admin/admin-page-boundary";
import { AdminFormSkeleton } from "@/components/admin/admin-query-states";

export default async function AdminSettingsPage() {
  await requireAdminPage("/admin/settings");

  return (
    <AdminPageBoundary fallback={<AdminFormSkeleton />} title="Settings unavailable">
      <AdminSettingsPageClient />
    </AdminPageBoundary>
  );
}

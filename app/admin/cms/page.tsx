import AdminCMSPageClient from "./page-client";
import { requireAdminPage } from "@/lib/auth/admin";
import { AdminPageBoundary } from "@/components/admin/admin-page-boundary";
import { AdminListSkeleton } from "@/components/admin/admin-query-states";

export default async function AdminCMSPage() {
  await requireAdminPage("/admin/cms");

  return (
    <AdminPageBoundary fallback={<AdminListSkeleton />} title="CMS unavailable">
      <AdminCMSPageClient />
    </AdminPageBoundary>
  );
}

import AdminUpcomingPageClient from "./page-client";
import { requireAdminPage } from "@/lib/auth/admin";
import { AdminPageBoundary } from "@/components/admin/admin-page-boundary";
import { AdminListSkeleton } from "@/components/admin/admin-query-states";

export default async function AdminUpcomingPage() {
  await requireAdminPage("/admin/upcoming");

  return (
    <AdminPageBoundary fallback={<AdminListSkeleton />} title="Upcoming projects unavailable">
      <AdminUpcomingPageClient />
    </AdminPageBoundary>
  );
}

import AdminContactInquiriesPageClient from "./page-client";
import { requireAdminPage } from "@/lib/auth/admin";
import { AdminPageBoundary } from "@/components/admin/admin-page-boundary";
import { AdminListSkeleton } from "@/components/admin/admin-query-states";

export default async function AdminContactInquiriesPage() {
  await requireAdminPage("/admin/inquiries/contact");

  return (
    <AdminPageBoundary fallback={<AdminListSkeleton />} title="Contact inquiries unavailable">
      <AdminContactInquiriesPageClient />
    </AdminPageBoundary>
  );
}

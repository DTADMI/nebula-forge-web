import AdminPartnerInquiriesPageClient from "./page-client";
import { requireAdminPage } from "@/lib/auth/admin";
import { AdminPageBoundary } from "@/components/admin/admin-page-boundary";
import { AdminListSkeleton } from "@/components/admin/admin-query-states";

export default async function AdminPartnerInquiriesPage() {
  await requireAdminPage("/admin/inquiries/partners");

  return (
    <AdminPageBoundary fallback={<AdminListSkeleton />} title="Partner inquiries unavailable">
      <AdminPartnerInquiriesPageClient />
    </AdminPageBoundary>
  );
}

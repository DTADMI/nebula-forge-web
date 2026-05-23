import FeatureFlagsPageClient from "./page-client";
import { requireAdminPage } from "@/lib/auth/admin";
import { AdminPageBoundary } from "@/components/admin/admin-page-boundary";
import { AdminListSkeleton } from "@/components/admin/admin-query-states";

export default async function FeatureFlagsPage() {
  await requireAdminPage("/admin/feature-flags");

  return (
    <AdminPageBoundary fallback={<AdminListSkeleton />} title="Feature flags unavailable">
      <FeatureFlagsPageClient />
    </AdminPageBoundary>
  );
}

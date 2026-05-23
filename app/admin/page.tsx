import type { Metadata } from "next";
import AdminDashboardPageClient from "./page-client";
import { requireAdminPage } from "@/lib/auth/admin";
import { AdminPageBoundary } from "@/components/admin/admin-page-boundary";
import { AdminDashboardSkeleton } from "@/components/admin/admin-query-states";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: "noindex, nofollow",
};

export default async function AdminDashboardPage() {
  await requireAdminPage("/admin");

  return (
    <AdminPageBoundary fallback={<AdminDashboardSkeleton />} title="Dashboard unavailable">
      <AdminDashboardPageClient />
    </AdminPageBoundary>
  );
}

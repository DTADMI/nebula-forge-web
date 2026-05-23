import { CardSkeleton, FormSkeleton, TableSkeleton } from "@/components/ui/loading-skeleton";

export function AdminDashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <TableSkeleton rows={4} cols={2} />
        <CardSkeleton />
      </div>
    </div>
  );
}

export function AdminListSkeleton() {
  return (
    <div className="space-y-4">
      <CardSkeleton />
      <CardSkeleton />
      <CardSkeleton />
    </div>
  );
}

export function AdminFormSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <FormSkeleton />
    </div>
  );
}

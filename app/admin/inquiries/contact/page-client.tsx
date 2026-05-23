"use client";

import { Loader2, Mail } from "lucide-react";
import { EmptyState } from "@/components/ui/error-state";
import {
  useAdminContactInquiries,
  useUpdateContactInquiryStatus,
  type ContactInquiry,
} from "@/lib/admin/hooks";
import { cn } from "@/lib/utils";

const statuses = ["new", "read", "resolved"] as const;

function StatusSelector({
  inquiry,
  pending,
  onChange,
}: {
  inquiry: ContactInquiry;
  pending: boolean;
  onChange: (status: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {statuses.map((status) => (
        <button
          key={status}
          type="button"
          disabled={pending}
          onClick={() => onChange(status)}
          className={cn(
            "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
            inquiry.status === status
              ? "bg-primary/15 text-primary"
              : "bg-muted text-muted-foreground hover:bg-accent"
          )}
        >
          {status}
        </button>
      ))}
    </div>
  );
}

export default function AdminContactInquiriesPageClient() {
  const { data: inquiries } = useAdminContactInquiries();
  const updateStatus = useUpdateContactInquiryStatus();

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Contact inquiries</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground md:text-base">
          Inquiry queues are protected behind admin auth and support optimistic status updates for
          faster triage.
        </p>
      </section>

      {inquiries.length === 0 ? (
        <EmptyState
          title="No contact inquiries"
          message="Public contact submissions will appear here once they arrive."
          icon={Mail}
        />
      ) : (
        <div className="space-y-4">
          {inquiries.map((inquiry) => {
            const pending =
              updateStatus.isPending && updateStatus.variables?.id === inquiry.id;

            return (
              <article key={inquiry.id} className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-2">
                    <div>
                      <h2 className="text-lg font-semibold">{inquiry.subject}</h2>
                      <p className="text-sm text-muted-foreground">
                        {inquiry.name} · {inquiry.email}
                      </p>
                    </div>
                    <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                      {inquiry.message}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Received {new Date(inquiry.created_at).toLocaleString()}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                      {pending ? <Loader2 className="h-4 w-4 animate-spin text-primary" /> : null}
                      Status
                    </div>
                    <StatusSelector
                      inquiry={inquiry}
                      pending={pending}
                      onChange={(status) => updateStatus.mutate({ id: inquiry.id, status })}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

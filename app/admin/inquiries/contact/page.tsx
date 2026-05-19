"use client";

import { useState, useEffect } from "react";
import { Mail, Loader2, AlertCircle } from "lucide-react";

interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}

export default function AdminContactInquiriesPage() {
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/inquiries/contact")
      .then((r) => r.json())
      .then((d) => setInquiries(d.inquiries ?? []))
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Contact Inquiries</h1>
        <p className="mt-2 text-muted-foreground">
          Messages submitted through the public contact form.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {inquiries.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <Mail className="mx-auto h-10 w-10 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold">No Inquiries</h3>
          <p className="mt-2 text-sm text-muted-foreground">No contact form submissions yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {inquiries.map((inq) => (
            <div key={inq.id} className="rounded-xl border border-border bg-card p-6">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold">{inq.subject}</h3>
                  <p className="text-sm text-muted-foreground">
                    {inq.name} · {inq.email}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    inq.status === "new"
                      ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                      : inq.status === "read"
                        ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                        : "bg-emerald/10 text-emerald"
                  }`}
                >
                  {inq.status || "new"}
                </span>
              </div>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{inq.message}</p>
              <p className="mt-3 text-xs text-muted-foreground">
                Received: {new Date(inq.created_at).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { partnerFormSchema, type PartnerFormData } from "@/lib/validators";
import { submitPartner } from "@/app/actions/submit-partner";

const PARTNER_TYPES = [
  "Tourism Board",
  "Museum / Gallery",
  "Restaurant / Cafe",
  "Retail Store",
  "Hotel",
  "Event Venue",
  "Parks / Recreation",
  "Technology Partner",
  "Sponsor",
  "Other",
];

export function PartnerForm() {
  const [status, setStatus] = useState<"idle" | "pending" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PartnerFormData>({
    resolver: zodResolver(partnerFormSchema),
  });

  const onSubmit = async (data: PartnerFormData) => {
    setStatus("pending");
    setErrorMessage(null);
    try {
      const formData = new FormData();
      formData.append("firstName", data.firstName);
      formData.append("lastName", data.lastName);
      formData.append("email", data.email);
      formData.append("company", data.company);
      formData.append("partnerType", data.partnerType);
      formData.append("location", data.location ?? "");
      formData.append("message", data.message ?? "");
      formData.append("website", data.website ?? "");
      const result = await submitPartner(formData);
      if (!result.success) {
        setStatus("error");
        setErrorMessage(result.message);
        return;
      }
      setStatus("success");
      reset();
    } catch {
      setStatus("error");
      setErrorMessage("Something went wrong");
    }
  };

  if (status === "success") {
    return (
      <div className="rounded-xl border border-border bg-card p-8 text-center">
        <CheckCircle className="mx-auto h-12 w-12 text-emerald mb-4" />
        <h3 className="text-lg font-semibold">Inquiry Submitted!</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Thank you for your interest in partnering with Nebula Forge. We&apos;ll review your inquiry and respond within 5 business days.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium mb-1.5">First Name</label>
          <input
            type="text"
            {...register("firstName")}
            className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          {errors.firstName && (
            <p className="mt-1 text-xs text-destructive">{errors.firstName.message}</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Last Name</label>
          <input
            type="text"
            {...register("lastName")}
            className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          {errors.lastName && (
            <p className="mt-1 text-xs text-destructive">{errors.lastName.message}</p>
          )}
        </div>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium mb-1.5">Email</label>
          <input
            type="email"
            {...register("email")}
            className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          {errors.email && (
            <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Company / Organization</label>
          <input
            type="text"
            {...register("company")}
            className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          {errors.company && (
            <p className="mt-1 text-xs text-destructive">{errors.company.message}</p>
          )}
        </div>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium mb-1.5">Partner Type</label>
          <select
            {...register("partnerType")}
            className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">Select type...</option>
            {PARTNER_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.partnerType && (
            <p className="mt-1 text-xs text-destructive">{errors.partnerType.message}</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Location</label>
          <input
            type="text"
            {...register("location")}
            className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1.5">Tell us about your interest</label>
        <textarea
          rows={4}
          {...register("message")}
          className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-y"
        />
      </div>
      <div className="hidden" aria-hidden="true">
        <input type="text" {...register("website")} tabIndex={-1} autoComplete="off" />
      </div>

      {status === "error" && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {errorMessage}
        </div>
      )}

      <button
        type="submit"
        disabled={status === "pending"}
        className="rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors inline-flex items-center gap-2"
      >
        {status === "pending" && <Loader2 className="h-4 w-4 animate-spin" />}
        {status === "pending" ? "Submitting..." : "Submit Inquiry"}
      </button>
    </form>
  );
}

"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { partnerFormSchema, type PartnerFormData } from "@/lib/validators";
import { submitPartner } from "@/app/actions/submit-partner";
import { useTranslation } from "@/lib/i18n/provider";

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
  const { t } = useTranslation();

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
      setErrorMessage(t("common.forms.errorDefault"));
    }
  };

  if (status === "success") {
    return (
      <div className="rounded-xl border border-border bg-card p-8 text-center">
        <CheckCircle className="mx-auto h-12 w-12 text-emerald mb-4" />
        <h3 className="text-lg font-semibold">{t("common.forms.partnerSuccessTitle")}</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          {t("common.forms.partnerSuccessMessage")}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium mb-1.5">
            {t("common.labels.firstName")}
          </label>
          <input
            type="text"
            title={t("common.labels.firstNameTooltip")}
            {...register("firstName")}
            className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          {errors.firstName && (
            <p className="mt-1 text-xs text-destructive">{errors.firstName.message}</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">
            {t("common.labels.lastName")}
          </label>
          <input
            type="text"
            title={t("common.labels.lastNameTooltip")}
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
          <label className="block text-sm font-medium mb-1.5">
            {t("common.labels.email")}
          </label>
          <input
            type="email"
            title={t("common.labels.emailTooltip")}
            {...register("email")}
            className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          {errors.email && (
            <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">
            {t("common.labels.company")}
          </label>
          <input
            type="text"
            title={t("common.labels.companyTooltip")}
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
          <label className="block text-sm font-medium mb-1.5">
            {t("common.labels.partnerType")}
          </label>
          <select
            title={t("common.labels.partnerTypeTooltip")}
            {...register("partnerType")}
            className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">{t("common.forms.selectType")}</option>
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
          <label className="block text-sm font-medium mb-1.5">
            {t("common.labels.location")}
          </label>
          <input
            type="text"
            title={t("common.labels.locationTooltip")}
            {...register("location")}
            className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1.5">
          {t("common.labels.message")}
        </label>
        <textarea
          rows={4}
          title={t("common.labels.messageTooltip")}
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
        {status === "pending" ? t("common.buttons.sending") : t("common.buttons.send")}
      </button>
    </form>
  );
}

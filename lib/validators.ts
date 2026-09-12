import { z } from "zod";

export const contactFormSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  email: z.string().email("Valid email is required").max(200),
  subject: z.string().min(1, "Subject is required").max(200),
  message: z.string().min(1, "Message is required").max(5000),
  website: z.string().max(0).optional(), // honeypot
});

export type ContactFormData = z.infer<typeof contactFormSchema>;

export const partnerFormSchema = z.object({
  firstName: z.string().min(1, "First name is required").max(100),
  lastName: z.string().min(1, "Last name is required").max(100),
  email: z.string().email("Valid email is required").max(200),
  company: z.string().min(1, "Company is required").max(200),
  partnerType: z.string().min(1, "Partner type is required"),
  location: z.string().max(200).optional(),
  message: z.string().max(5000).optional(),
  website: z.string().max(0).optional(), // honeypot
});

export type PartnerFormData = z.infer<typeof partnerFormSchema>;

export const newsletterFormSchema = z.object({
  email: z.string().email("Valid email is required").max(200),
  website: z.string().max(0).optional(), // honeypot
});

export type NewsletterFormData = z.infer<typeof newsletterFormSchema>;

export function formatZodErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const path = issue.path.join(".");
    if (path && !errors[path]) {
      errors[path] = issue.message;
    }
  }
  return errors;
}

"use client";

import { Mail, Shield, Handshake } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { useTranslation } from "@/lib/i18n/provider";

export default function ContactPage() {
  const { t } = useTranslation();

  const CONTACT_EMAIL = "nebula.forge.digital.studio@gmail.com";
  const CONTACT_CARDS = [
    { title: t("contact.generalTitle"), subject: "General%20Inquiry", desc: t("contact.generalDesc"), icon: Mail },
    { title: t("contact.partnersTitle"), subject: "Partnership", desc: t("contact.partnersDesc"), icon: Handshake },
    { title: t("contact.supportTitle"), subject: "Support", desc: t("contact.supportDesc"), icon: Shield },
  ];

  return (
    <div className="container mx-auto max-w-4xl px-4 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight">{t("contact.title")}</h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">{t("contact.subtitle")}</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-3 mb-16">
        {CONTACT_CARDS.map((card) => (
          <div key={card.title} className="rounded-xl border border-border bg-card p-6 text-center">
            <card.icon className="mx-auto h-8 w-8 text-primary mb-3" />
            <h3 className="font-semibold">{card.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{card.desc}</p>
            <a
              href={`mailto:${CONTACT_EMAIL}?subject=${card.subject}`}
              className="mt-4 inline-block rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              {t("common.buttons.send")}
            </a>
          </div>
        ))}
      </div>

      <section className="rounded-xl border border-border bg-card p-8">
        <h2 className="text-2xl font-bold mb-6">{t("contact.formTitle")}</h2>
        <ContactForm />
      </section>
    </div>
  );
}

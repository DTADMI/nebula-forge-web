import type { Metadata } from "next";
import { Mail, Shield, Handshake } from "lucide-react";
import { ContactForm } from "@/components/contact-form";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Nebula Forge Digital Studio — support, partnerships, and general inquiries.",
};

const CONTACT_CARDS = [
  {
    title: "General Inquiries",
    email: "contact@nebulaforge.com",
    description: "Questions about our studio, projects, or anything else.",
    icon: Mail,
  },
  {
    title: "Partnerships",
    email: "partners@nebulaforge.com",
    description: "Interested in partnering with us on a project or initiative.",
    icon: Handshake,
  },
  {
    title: "Support",
    email: "support@nebulaforge.com",
    description: "Need help with one of our products? We're here to assist.",
    icon: Shield,
  },
];

export default function ContactPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight">Contact Us</h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          We&apos;d love to hear from you. Reach out through any of the channels below.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-3 mb-16">
        {CONTACT_CARDS.map((card) => (
          <div key={card.title} className="rounded-xl border border-border bg-card p-6 text-center">
            <card.icon className="mx-auto h-8 w-8 text-primary mb-3" />
            <h3 className="font-semibold">{card.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{card.description}</p>
            <a
              href={`mailto:${card.email}`}
              className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
            >
              {card.email}
            </a>
          </div>
        ))}
      </div>

      <section className="rounded-xl border border-border bg-card p-8">
        <h2 className="text-2xl font-bold mb-6">Send a Message</h2>
        <ContactForm />
      </section>
    </div>
  );
}

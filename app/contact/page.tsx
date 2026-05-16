import type { Metadata } from "next";
import { Mail, Shield, Handshake } from "lucide-react";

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

      {/* Contact Form */}
      <section className="rounded-xl border border-border bg-card p-8">
        <h2 className="text-2xl font-bold mb-6">Send a Message</h2>
        <form className="space-y-6" action="/api/contact" method="POST">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="block text-sm font-medium mb-1.5">
                Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                required
                className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-1.5">
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                required
                className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>
          <div>
            <label htmlFor="subject" className="block text-sm font-medium mb-1.5">
              Subject
            </label>
            <input
              type="text"
              id="subject"
              name="subject"
              required
              className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label htmlFor="message" className="block text-sm font-medium mb-1.5">
              Message
            </label>
            <textarea
              id="message"
              name="message"
              rows={5}
              required
              className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-y"
            />
          </div>
          {/* Honeypot */}
          <div className="hidden" aria-hidden="true">
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Send Message
          </button>
        </form>
      </section>
    </div>
  );
}

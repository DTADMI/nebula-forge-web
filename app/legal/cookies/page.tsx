import type { Metadata } from "next";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "Cookie policy for Nebula Forge Digital Studio — how we use cookies and similar technologies.",
};

export default function CookiesPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-16">
      <h1 className="text-4xl font-bold tracking-tight mb-8">Cookie Policy</h1>
      <div className="prose prose-gray dark:prose-invert max-w-none">
        <p className="text-muted-foreground">Last updated: May 2026</p>

        <h2>What Are Cookies</h2>
        <p>
          Cookies are small text files placed on your device when you visit a website. They help websites
          remember your preferences, understand how you interact with the site, and provide essential functionality.
        </p>

        <h2>How We Use Cookies</h2>

        <h3>Essential Cookies</h3>
        <p>
          These cookies are necessary for our websites to function properly. They enable core features like
          authentication, security, and session management. Without these, some services cannot be provided.
        </p>

        <h3>Performance Cookies</h3>
        <p>
          These cookies help us understand how visitors interact with our websites by collecting anonymous
          usage data. We use this information to improve performance and user experience.
        </p>

        <h3>Functionality Cookies</h3>
        <p>
          These cookies allow our websites to remember choices you make (such as language preference or
          theme) and provide enhanced, more personalized features.
        </p>

        <h2>Third-Party Cookies</h2>
        <p>
          Some of our services may use third-party services that set their own cookies:
        </p>
        <ul>
          <li><strong>Analytics:</strong> We use Vercel Analytics and similar tools to understand usage patterns.</li>
          <li><strong>Authentication:</strong> Supabase, our authentication provider, may set session-related cookies.</li>
        </ul>

        <h2>Managing Cookies</h2>
        <p>
          Most web browsers allow you to control cookies through their settings. You can usually:
        </p>
        <ul>
          <li>View cookies stored on your device</li>
          <li>Delete individual cookies or all cookies</li>
          <li>Block cookies from specific sites</li>
          <li>Block all cookies (note: this may break essential functionality)</li>
        </ul>

        <h2>Updates</h2>
        <p>
          We may update this Cookie Policy from time to time. Changes will be posted on this page with an
          updated revision date.
        </p>

        <h2>Contact</h2>
        <p>
          For questions about our Cookie Policy,{" "}
          <a href="mailto:nebula.forge.digital.studio@gmail.com?subject=Cookie%20Policy" className="text-primary hover:underline">
            contact us via email
          </a>
          .
        </p>
      </div>
    </div>
  );
}

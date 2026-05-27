import type { Metadata } from "next";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of service for Nebula Forge Digital Studio websites and applications.",
};

export default function TermsPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-16">
      <h1 className="text-4xl font-bold tracking-tight mb-8">Terms of Service</h1>
      <div className="prose prose-gray dark:prose-invert max-w-none">
        <p className="text-muted-foreground">Last updated: May 2026</p>

        <h2>1. Acceptance of Terms</h2>
        <p>
          By accessing or using any website, application, or service operated by Nebula Forge Digital Studio
          (&quot;Nebula Forge&quot;, &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;), you agree to be bound by
          these Terms of Service. If you do not agree, do not use our services.
        </p>

        <h2>2. Description of Services</h2>
        <p>
          Nebula Forge operates a portfolio of digital products including but not limited to QuestHunt,
          StoryForge, LibraKeeper, VelvetGalaxy, GameHub, and AscentLegacy. Each product may have its own
          additional terms and conditions.
        </p>

        <h2>3. Intellectual Property</h2>
        <p>
          All content, trademarks, service marks, trade names, logos, and intellectual property displayed on
          our websites and applications are the property of Nebula Forge or their respective owners. You may
          not use, reproduce, or distribute any content without prior written permission.
        </p>

        <h2>4. User Accounts</h2>
        <p>
          Some services require account creation. You are responsible for maintaining the confidentiality of
          your account credentials and for all activities under your account. You must provide accurate and
          complete information when creating an account.
        </p>

        <h2>5. Acceptable Use</h2>
        <p>You agree not to use our services to:</p>
        <ul>
          <li>Violate any applicable laws or regulations</li>
          <li>Infringe on the rights of others</li>
          <li>Distribute malware or harmful code</li>
          <li>Attempt unauthorized access to our systems</li>
          <li>Interfere with the proper functioning of our services</li>
        </ul>

        <h2>6. Limitation of Liability</h2>
        <p>
          Nebula Forge provides services &quot;as is&quot; without warranties of any kind. To the fullest extent
          permitted by law, we shall not be liable for any indirect, incidental, special, or consequential damages
          arising from your use of our services.
        </p>

        <h2>7. Changes to Terms</h2>
        <p>
          We reserve the right to modify these terms at any time. Changes take effect upon posting. Continued
          use of our services after changes constitutes acceptance of the modified terms.
        </p>

        <h2>8. Contact</h2>
        <p>
          For questions about these Terms,{" "}
          <a href="mailto:nebula.forge.digital.studio@gmail.com?subject=Terms%20of%20Service" className="text-primary hover:underline">
            contact us via email
          </a>
          .
        </p>
      </div>
    </div>
  );
}

import type { Metadata } from "next";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy policy for Nebula Forge Digital Studio — how we collect, use, and protect your data.",
};

export default function PrivacyPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-16">
      <h1 className="text-4xl font-bold tracking-tight mb-8">Privacy Policy</h1>
      <div className="prose prose-gray dark:prose-invert max-w-none">
        <p className="text-muted-foreground">Last updated: May 2026</p>

        <h2>Our Commitment</h2>
        <p>
          Nebula Forge Digital Studio (&quot;Nebula Forge&quot;, &quot;we&quot;, &quot;us&quot;, &quot;our&quot;)
          is committed to protecting your privacy. This policy explains how we collect, use, and safeguard your
          personal information across our portfolio of products and services.
        </p>

        <h2>Information We Collect</h2>
        <h3>Information You Provide</h3>
        <ul>
          <li>Account registration details (email, name)</li>
          <li>Profile information you choose to share</li>
          <li>Communications you send to us</li>
          <li>Form submissions (contact, partnership, etc.)</li>
        </ul>

        <h3>Automatic Collection</h3>
        <ul>
          <li>Browser type and version</li>
          <li>Device information</li>
          <li>IP address</li>
          <li>Usage patterns and interactions</li>
          <li>Cookies and similar technologies</li>
        </ul>

        <h2>How We Use Your Information</h2>
        <ul>
          <li>Provide and maintain our services</li>
          <li>Improve user experience</li>
          <li>Communicate about your account</li>
          <li>Respond to inquiries</li>
          <li>Ensure security and prevent fraud</li>
        </ul>

        <h2>Data Sharing</h2>
        <p>
          We do not sell your personal information. We may share data with trusted service providers
          who assist us in operating our platform, subject to strict confidentiality obligations.
        </p>

        <h2>Your Rights</h2>
        <p>Depending on your jurisdiction, you may have rights to:</p>
        <ul>
          <li>Access your personal data</li>
          <li>Correct inaccurate data</li>
          <li>Delete your data</li>
          <li>Restrict or object to processing</li>
          <li>Data portability</li>
        </ul>

        <h2>Data Retention</h2>
        <p>
          We retain personal information only as long as necessary for the purposes described in this policy
          or as required by law.
        </p>

        <h2>Security</h2>
        <p>
          We implement appropriate technical and organizational measures to protect your personal information
          against unauthorized access, alteration, disclosure, or destruction.
        </p>

        <h2>Contact</h2>
        <p>
          For privacy-related inquiries,{" "}
          <a href="mailto:nebula.forge.digital.studio@gmail.com?subject=Privacy%20Inquiry" className="text-primary hover:underline">
            contact our Data Protection Officer via email
          </a>
          .
        </p>
      </div>
    </div>
  );
}

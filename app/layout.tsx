import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
import { ThemeProvider } from "@/components/theme-provider";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { ServiceWorkerRegistrar } from "@/components/layout/service-worker-registrar";
import I18nServerProvider from "@/lib/i18n/server-provider";
import { defaultLocale } from "@/lib/i18n/config";
import { SkipLink } from "@/components/layout/skip-link";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://www.nebulaforge.ca").replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Nebula Forge Digital Studio",
    template: "%s | Nebula Forge",
  },
  description:
    "Nebula Forge Digital Studio - a multi-project commercialization portfolio building immersive digital experiences across gaming, social platforms, finance, and creative tools.",
  keywords: [
    "Nebula Forge",
    "digital studio",
    "QuestHunt",
    "game development",
    "web applications",
    "Montreal",
  ],
  authors: [{ name: "Nebula Forge Digital Studio" }],
  creator: "Nebula Forge Digital Studio",
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": "/feed.xml",
    },
    languages: {
      "en-CA": "/",
      "fr-CA": "/",
      "x-default": "/",
    },
  },
  openGraph: {
    type: "website",
    locale: "en_CA",
    alternateLocale: "fr_CA",
    siteName: "Nebula Forge Digital Studio",
    title: "Nebula Forge Digital Studio",
    description:
      "Building immersive digital experiences across gaming, social platforms, finance, and creative tools.",
    images: [
      {
        url: "/images/og-image.png",
        width: 1200,
        height: 630,
        alt: "Nebula Forge Digital Studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nebula Forge Digital Studio",
    description:
      "Building immersive digital experiences across gaming, social platforms, finance, and creative tools.",
    images: ["/images/og-image.png"],
  },
  icons: {
    icon: "/favicon.svg",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.webmanifest",
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafbfc" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

/** Donnees structurees Schema.org : identifient le studio et le site pour les moteurs. */
const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${appUrl}/#organization`,
      name: "Nebula Forge Digital Studio",
      url: appUrl,
      description:
        "A multi-project commercialization portfolio building immersive digital experiences across gaming, social platforms, finance, and creative tools.",
    },
    {
      "@type": "WebSite",
      "@id": `${appUrl}/#website`,
      url: appUrl,
      name: "Nebula Forge Digital Studio",
      inLanguage: ["en-CA", "fr-CA"],
      publisher: { "@id": `${appUrl}/#organization` },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang={defaultLocale} dir="ltr" className={inter.variable} suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        <ServiceWorkerRegistrar />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
        />
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange storageKey="nebulaforge-theme">
          <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>}>
            <I18nServerProvider>
              <SkipLink />
              <div className="relative flex min-h-screen flex-col">
                <Navbar />
                <main id="main-content" className="flex-1">{children}</main>
                <Footer />
              </div>
            </I18nServerProvider>
          </Suspense>
        </ThemeProvider>
      </body>
    </html>
  );
}

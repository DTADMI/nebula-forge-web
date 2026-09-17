import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
import { ThemeProvider } from "@/components/theme-provider";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import I18nServerProvider from "@/lib/i18n/server-provider";
import "./globals.css";
import { defaultLocale } from "@/lib/i18n/config";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://nebulaforge.com").replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Nebula Forge Digital Studio",
    template: "%s | Nebula Forge",
  },
  description:
    "Nebula Forge Digital Studio — a multi-project commercialization portfolio building immersive digital experiences across gaming, social platforms, finance, and creative tools.",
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang={defaultLocale} className={inter.variable} suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground focus:ring-2 focus:ring-royal-blue/40 focus:ring-offset-2"
        >
          Skip to content
        </a>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange storageKey="nebulaforge-theme">
          <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>}>
            <I18nServerProvider>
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

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { I18nProvider } from "@/lib/i18n/provider";
import { QueryProvider } from "@/lib/query-provider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://nebulaforge.com"),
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
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    siteName: "Nebula Forge Digital Studio",
    title: "Nebula Forge Digital Studio",
    description:
      "Building immersive digital experiences across gaming, social platforms, finance, and creative tools.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Nebula Forge Digital Studio",
    description:
      "Building immersive digital experiences across gaming, social platforms, finance, and creative tools.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground">
          Skip to content
        </a>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <I18nProvider>
            <QueryProvider>
              <div className="relative flex min-h-screen flex-col">
                <Navbar />
                <main id="main-content" className="flex-1">{children}</main>
                <Footer />
              </div>
            </QueryProvider>
          </I18nProvider>
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}

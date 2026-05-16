import Link from "next/link";
import { Sparkles } from "lucide-react";

interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

const FOOTER_LINKS: Record<string, FooterLink[]> = {
  Company: [
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "Careers", href: "/careers" },
    { label: "Partners", href: "/partners" },
  ],
  Projects: [
    { label: "QuestHunt", href: "https://questhunt.app", external: true },
    { label: "Upcoming", href: "/upcoming" },
    { label: "Blog", href: "/blog" },
  ],
  Legal: [
    { label: "Terms", href: "/legal/terms" },
    { label: "Privacy", href: "/legal/privacy" },
    { label: "Cookies", href: "/legal/cookies" },
  ],
};

export default function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="container mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2 font-semibold text-lg">
              <Sparkles className="h-5 w-5 text-royal-green" />
              <span className="bg-gradient-to-r from-royal-green via-royal-blue to-purple bg-clip-text text-transparent">
                Nebula Forge
              </span>
            </Link>
            <p className="mt-3 text-sm text-muted-foreground">
              Digital Studio building immersive experiences across gaming, social platforms, finance, and creative tools.
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              1825 Sainte-Rose Street, Montreal, QC H2K 4M1
            </p>
          </div>

          {Object.entries(FOOTER_LINKS).map(([heading, links]) => (
            <div key={heading}>
              <h3 className="text-sm font-semibold">{heading}</h3>
              <ul className="mt-3 space-y-2">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      target={link.external ? "_blank" : undefined}
                      rel={link.external ? "noopener noreferrer" : undefined}
                      className="text-sm text-muted-foreground hover:text-primary transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-border pt-6 text-center text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} Nebula Forge Digital Studio. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

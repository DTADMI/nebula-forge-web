import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Glossary",
  description:
    "A plain-language glossary of the terms Nebula Forge Digital Studio uses, so first-time readers can follow our projects and our approach.",
};

export default function GlossaireLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

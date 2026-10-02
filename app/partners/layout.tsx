import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Partners",
  description:
    "Partner with Nebula Forge Digital Studio: collaboration, integrations and shared projects.",
};

export default function PartnersLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

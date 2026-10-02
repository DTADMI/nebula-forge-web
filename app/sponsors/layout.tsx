import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sponsors",
  description:
    "The sponsors who support Nebula Forge Digital Studio and its independent projects.",
};

export default function SponsorsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

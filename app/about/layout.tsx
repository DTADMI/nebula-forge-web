import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description:
    "Nebula Forge Digital Studio: who we are, the values we build on, and why we make immersive digital experiences.",
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

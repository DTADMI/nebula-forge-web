import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Support",
  description:
    "Support Nebula Forge Digital Studio and its independent projects, and learn how your help is used.",
};

export default function SoutienLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Upcoming",
  description:
    "Projects, features and releases coming next from Nebula Forge Digital Studio.",
};

export default function UpcomingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

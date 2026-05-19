import type { MetadataRoute } from "next";

const BUILD_DATE = new Date("2026-05-01");

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://nebulaforge.com";

  const routes = [
    { url: "", changeFrequency: "weekly" as const, priority: 1 },
    { url: "/about", changeFrequency: "monthly" as const, priority: 0.8 },
    { url: "/contact", changeFrequency: "monthly" as const, priority: 0.8 },
    { url: "/upcoming", changeFrequency: "weekly" as const, priority: 0.7 },
    { url: "/partners", changeFrequency: "monthly" as const, priority: 0.7 },
    { url: "/blog", changeFrequency: "weekly" as const, priority: 0.7 },
    { url: "/legal/terms", changeFrequency: "yearly" as const, priority: 0.3 },
    { url: "/legal/privacy", changeFrequency: "yearly" as const, priority: 0.3 },
    { url: "/legal/cookies", changeFrequency: "yearly" as const, priority: 0.2 },
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route.url}`,
    lastModified: BUILD_DATE,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}

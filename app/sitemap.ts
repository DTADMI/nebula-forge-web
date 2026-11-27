import type { MetadataRoute } from "next";
import { getBlogPosts } from "@/lib/data";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.nebulaforge.ca";
  const buildDate = new Date();

  const routes = [
    { url: "", changeFrequency: "weekly" as const, priority: 1 },
    { url: "/about", changeFrequency: "monthly" as const, priority: 0.8 },
    { url: "/contact", changeFrequency: "monthly" as const, priority: 0.8 },
    { url: "/soutien", changeFrequency: "monthly" as const, priority: 0.5 },
    { url: "/upcoming", changeFrequency: "weekly" as const, priority: 0.7 },
    { url: "/partners", changeFrequency: "monthly" as const, priority: 0.7 },
    { url: "/blog", changeFrequency: "weekly" as const, priority: 0.7 },
    { url: "/careers", changeFrequency: "monthly" as const, priority: 0.6 },
    { url: "/sponsors", changeFrequency: "monthly" as const, priority: 0.5 },
    { url: "/suivi", changeFrequency: "weekly" as const, priority: 0.6 },
    { url: "/cartographie", changeFrequency: "monthly" as const, priority: 0.6 },
    { url: "/souche", changeFrequency: "monthly" as const, priority: 0.6 },
    { url: "/legal/terms", changeFrequency: "yearly" as const, priority: 0.3 },
    { url: "/legal/privacy", changeFrequency: "yearly" as const, priority: 0.3 },
    { url: "/legal/cookies", changeFrequency: "yearly" as const, priority: 0.2 },
  ];

  const staticRoutes = routes.map((route) => ({
    url: `${baseUrl}${route.url}`,
    lastModified: buildDate,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const blogPosts = getBlogPosts().map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.date),
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  return [...staticRoutes, ...blogPosts];
}

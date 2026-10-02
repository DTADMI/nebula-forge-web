import { getBlogPosts } from "@/lib/data";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.nebulaforge.ca";
  const posts = getBlogPosts();
  const now = new Date().toUTCString();

  const items = posts
    .map((post) => {
      const title = post.title;
      const description = (post.excerpt ?? "").replace(/\s+/g, " ").trim();
      const link = `${baseUrl}/blog/${post.slug}`;
      const pubDate = new Date(post.date).toUTCString();
      return `    <item>\n      <title>${escapeXml(title)}</title>\n      <link>${escapeXml(link)}</link>\n      <guid isPermaLink="true">${escapeXml(link)}</guid>\n      <description>${escapeXml(description)}</description>\n      <pubDate>${pubDate}</pubDate>\n    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n  <channel>\n    <title>Nebula Forge - Blog</title>\n    <link>${escapeXml(baseUrl)}</link>\n    <description>Notes de blog de Nebula Forge Digital Studio - économie politique, société, design.</description>\n    <language>fr-CA</language>\n    <atom:link href="${escapeXml(baseUrl)}/feed.xml" rel="self" type="application/rss+xml" />\n    <lastBuildDate>${now}</lastBuildDate>\n${items}\n  </channel>\n</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}

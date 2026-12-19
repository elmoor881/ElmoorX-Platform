import type { MetadataRoute } from "next";

const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://elmoorx-web.onrender.com";
const BACKEND = process.env.BACKEND_URL || "http://127.0.0.1:4000";

async function serviceSlugs(): Promise<string[]> {
  try {
    const res = await fetch(`${BACKEND}/api/services`, { cache: "no-store" });
    if (!res.ok) return [];
    const j = (await res.json()) as { services?: { slug: string; active: boolean }[] };
    return (j.services || []).filter((s) => s.active).map((s) => s.slug);
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const slugs = await serviceSlugs();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/services`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/projects`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/rent`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/marketing`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/demos`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
  ];

  const serviceRoutes: MetadataRoute.Sitemap = slugs.map((slug) => ({
    url: `${BASE}/services/${slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  return [...staticRoutes, ...serviceRoutes];
}

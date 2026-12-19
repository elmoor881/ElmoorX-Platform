import type { MetadataRoute } from "next";

const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://elmoorx-web.onrender.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: BASE, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/services`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/projects`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/rent`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/marketing`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/demos`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
  ];
}

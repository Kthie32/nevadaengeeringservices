import type { MetadataRoute } from "next";
import { news } from "@/content/news";
import { services } from "@/content/services";
import { absoluteUrl } from "@/lib/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticRoutes: [string, number][] = [
    ["/", 1],
    ["/services", 0.9],
    ["/products", 0.8],
    ["/quote", 0.8],
    ["/about", 0.7],
    ["/projects", 0.7],
    ["/contact", 0.7],
    ["/team", 0.5],
    ["/news", 0.5],
  ];
  return [
    ...staticRoutes.map(([path, priority]) => ({ url: absoluteUrl(path), lastModified: now, changeFrequency: "monthly" as const, priority })),
    ...services.map((s) => ({ url: absoluteUrl(`/services/${s.slug}`), lastModified: now, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...news.map((p) => ({ url: absoluteUrl(`/news/${p.slug}`), lastModified: p.date ? new Date(p.date) : now, changeFrequency: "yearly" as const, priority: 0.4 })),
  ];
}

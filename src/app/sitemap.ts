import type { MetadataRoute } from "next";
import { news } from "@/content/news";
import { pages } from "@/content/pages";
import { projects } from "@/content/projects";
import { team } from "@/content/team";
import { livePage } from "@/lib/cms/pageSections";
import { pagePath, withSystemPages } from "@/lib/cms/systemPages";
import { services } from "@/content/services";
import { absoluteUrl } from "@/lib/config";
import { ensureContent } from "@/server/content/live";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await ensureContent();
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
    ["/faq", 0.5],
    ["/gallery", 0.5],
  ];
  const all = withSystemPages(pages);
  const custom = all.filter((p) => p.kind !== "system" && livePage(p) && !livePage(p)?.noindex);
  return [
    ...staticRoutes.map(([path, priority]) => ({ url: absoluteUrl(path), lastModified: now, changeFrequency: "monthly" as const, priority })),
    ...services.map((s) => ({ url: absoluteUrl(`/services/${s.slug}`), lastModified: now, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...projects.map((p) => ({ url: absoluteUrl(`/projects/${p.slug}`), lastModified: now, changeFrequency: "yearly" as const, priority: 0.5 })),
    ...team.map((m) => ({ url: absoluteUrl(`/team/${m.slug}`), lastModified: now, changeFrequency: "yearly" as const, priority: 0.3 })),
    ...custom.map((p) => ({ url: absoluteUrl(pagePath(p, all)), lastModified: new Date(livePage(p)?.publishedAt ?? now), changeFrequency: "monthly" as const, priority: 0.6 })),
    ...news.map((p) => ({ url: absoluteUrl(`/news/${p.slug}`), lastModified: p.date ? new Date(p.date) : now, changeFrequency: "yearly" as const, priority: 0.4 })),
  ];
}

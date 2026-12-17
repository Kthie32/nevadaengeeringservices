/**
 * PAGES — custom pages built in the admin (Website → Pages), stored in content/data/pages.json.
 * Published pages are rendered at /<slug> by app/[slug]/page.tsx. Drafts are not public.
 * (The admin reads/writes the live JSON via lib/admin; this bundled view is for the public site.)
 */
import data from "./data/pages.json";
import type { Page } from "@/lib/admin/pageSections";

export const pages = data.pages as unknown as Page[];
export const publishedPages = pages.filter((p) => p.status === "published");
export const getPublishedPage = (slug: string) => publishedPages.find((p) => p.slug === slug);

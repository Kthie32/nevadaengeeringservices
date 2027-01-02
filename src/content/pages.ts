/**
 * PAGES — custom pages built in the admin (Website → Pages), stored in src/content/data/pages.json.
 * Published pages are rendered at their path (parent path + slug) by app/[...path]/page.tsx.
 * Drafts / unpublished / archived pages are not public. Built-in pages' layouts live here too.
 * (The admin reads/writes the live JSON via lib/admin; this bundled view is for the public site.)
 */
import { onContent } from "./live";
import { livePage, type Page } from "@/lib/cms/pageSections";

export let pages: Page[] = [];
export let publishedPages: Page[] = [];
onContent((b) => {
  pages = b.pages.pages as unknown as Page[];
  publishedPages = pages.filter((p) => p.kind !== "system" && livePage(p) !== null);
});


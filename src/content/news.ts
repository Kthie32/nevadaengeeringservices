/**
 * NEWS & UPDATES — newest post first. If the list is empty, /news shows "Updates coming soon".
 *
 * The data lives in src/content/data/news.json and is edited from the admin dashboard (/admin).
 * You can also edit that JSON file by hand. Types and helpers stay here.
 */

import { onContent } from "./live";

export type NewsPost = {
  slug: string;
  title: string;
  /** SEO title, ≤ 60 characters. */
  metaTitle: string;
  /** SEO description, 150–160 characters. */
  metaDescription: string;
  /** ISO date (YYYY-MM-DD). Leave "" if unknown — the date is then not displayed. */
  date: string;
  excerpt: string;
  image: { src: string; alt: string };
  /** Body as blocks; "list" renders a bullet list. */
  body: ({ type: "p"; text: string } | { type: "list"; items: string[] })[];
  relatedProductCategory?: string;
};

export let news: NewsPost[] = [];
onContent((b) => {
  news = b.news.news as NewsPost[];
});

/**
 * LIVE CONTENT REGISTRY.
 *
 * Every content module (site.ts, services.ts …) exports `let` bindings that start with the bundled
 * JSON in src/content/data/*.json. On the server, `ensureContent()` (server/content/live.ts) loads the
 * PUBLISHED content from Firebase before a page renders and calls `setContent()`, which updates every
 * module's exports in place (ES-module live bindings). Pages therefore keep their simple
 * `import { site } from "@/content/site"` while showing the latest published content.
 *
 * Without Firebase nothing calls setContent(), so the site behaves exactly as before (JSON files).
 * Browser (client) components must receive content as props from a server component, because the
 * browser bundle only contains the bundled JSON.
 */
import site from "./data/site.json";
import contact from "./data/contact.json";
import social from "./data/social.json";
import services from "./data/services.json";
import products from "./data/products.json";
import projects from "./data/projects.json";
import news from "./data/news.json";
import team from "./data/team.json";
import testimonials from "./data/testimonials.json";
import navigation from "./data/navigation.json";
import pages from "./data/pages.json";
import settings from "./data/settings.json";
import forms from "./data/forms.json";
import faq from "./data/faq.json";
import gallery from "./data/gallery.json";
import announcements from "./data/announcements.json";

export const seed = { site, contact, social, services, products, projects, news, team, testimonials, navigation, pages, settings, forms, faq, gallery, announcements };
export type ContentBundle = typeof seed;
export type DatasetName = keyof ContentBundle;
export const PUBLIC_DATASETS = Object.keys(seed) as DatasetName[];

let current: ContentBundle = seed;
const listeners: ((b: ContentBundle) => void)[] = [];

/** Register a module's updater; it runs now with the current content and again on every update. */
export function onContent(fn: (b: ContentBundle) => void): void {
  listeners.push(fn);
  fn(current);
}

/** Replace the content everywhere (server only — called by ensureContent()). */
export function setContent(next: Partial<ContentBundle>): void {
  current = { ...seed, ...next } as ContentBundle;
  for (const fn of listeners) fn(current);
}

export const currentContent = () => current;

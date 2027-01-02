/**
 * The seed copy of every PUBLIC dataset, bundled into the app at build time.
 *
 * Used as the fallback when a dataset is not in Firebase (or GitHub) yet. Because these are static
 * imports, they are always inside the serverless function bundle. Reading the files from disk at
 * runtime is not reliable on Vercel.
 *
 * Private data (messages, quotes, users, activity) is NOT listed here: it is git-ignored and is never
 * bundled.
 */
import announcements from "./announcements.json";
import contact from "./contact.json";
import faq from "./faq.json";
import forms from "./forms.json";
import gallery from "./gallery.json";
import media from "./media.json";
import navigation from "./navigation.json";
import news from "./news.json";
import pages from "./pages.json";
import products from "./products.json";
import projects from "./projects.json";
import redirects from "./redirects.json";
import services from "./services.json";
import settings from "./settings.json";
import site from "./site.json";
import social from "./social.json";
import team from "./team.json";
import templates from "./templates.json";
import testimonials from "./testimonials.json";

const BUNDLED: Record<string, unknown> = {
  announcements,
  contact,
  faq,
  forms,
  gallery,
  media,
  navigation,
  news,
  pages,
  products,
  projects,
  redirects,
  services,
  settings,
  site,
  social,
  team,
  templates,
  testimonials,
};

/** A fresh copy of the bundled dataset (callers may mutate it), or null if there is no such file. */
export function bundledDataset(name: string): unknown | null {
  return name in BUNDLED ? structuredClone(BUNDLED[name]) : null;
}

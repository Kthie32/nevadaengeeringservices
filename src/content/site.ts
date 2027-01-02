/**
 * SITE-WIDE TEXT — company name, tagline, hero, about, process, home sections.
 *
 * The data lives in src/content/data/site.json and is edited from the admin dashboard (/admin).
 * You can also edit that JSON file by hand. Types and helpers stay here.
 */

import { onContent, seed } from "./live";

export let site = seed.site.site;
onContent((b) => {
  site = b.site.site;
});

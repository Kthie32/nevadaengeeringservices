/**
 * SERVICES — one entry per service. Each has its own page at /services/[slug].
 *
 * The data lives in src/content/data/services.json and is edited from the admin dashboard (/admin).
 * You can also edit that JSON file by hand. Types and helpers stay here.
 */

import { onContent } from "./live";

export type IconName =
  | "consult" | "civil" | "shield" | "design" | "weld" | "solar" | "hvac" | "machine" | "gear" | "maintenance";

export type Service = {
  slug: string;
  title: string;
  shortTitle: string;
  icon: IconName;
  summary: string;
  bullets: [string, string, string];
  image: { src: string; alt: string };
  metaTitle: string;
  metaDescription: string;
  intro: string;
  scope: string[];
  industries: string[];
  /** Main offerings, as listed on the original service page. Cards show the image, or the icon if there is none. */
  offerings: { title: string; text: string; image?: { src: string; alt: string }; icon?: string }[];
  /** Optional service-specific steps; otherwise the shared site.process is used. */
  process?: { title: string; text: string; icon?: string }[];
  faqs: { q: string; a: string }[];
  relatedProductCategory?: string;
};

export let services: Service[] = [];
onContent((b) => {
  services = b.services.services as Service[];
});

export function getService(slug: string) {
  return services.find((s) => s.slug === slug);
}

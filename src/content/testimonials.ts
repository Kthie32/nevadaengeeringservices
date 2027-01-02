/**
 * TESTIMONIALS, CLIENT LOGOS AND STATISTICS.
 *
 * The data lives in src/content/data/testimonials.json and is edited from the admin dashboard (/admin).
 * You can also edit that JSON file by hand. Types and helpers stay here.
 */

import { onContent } from "./live";

export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  company: string;
  /** Service the client used (shown as a tag). */
  service: string;
  rating: 1 | 2 | 3 | 4 | 5;
  sample?: boolean;
};

export let testimonials: Testimonial[] = [];
export let clientLogos: { name: string; src: string }[] = [];
export let stats: { label: string; value: string }[] = [];
onContent((b) => {
  testimonials = b.testimonials.testimonials as Testimonial[];
  clientLogos = b.testimonials.clientLogos;
  stats = b.testimonials.stats;
});

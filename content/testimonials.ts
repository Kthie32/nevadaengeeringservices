/**
 * TESTIMONIALS, CLIENT LOGOS AND STATISTICS.
 *
 * The data lives in content/data/testimonials.json and is edited from the admin dashboard (/admin).
 * You can also edit that JSON file by hand. Types and helpers stay here.
 */

import data from "./data/testimonials.json";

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

export const testimonials = data.testimonials as Testimonial[];
export const clientLogos: { name: string; src: string }[] = data.clientLogos;
export const stats: { label: string; value: string }[] = data.stats;

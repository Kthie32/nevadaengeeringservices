/**
 * PRODUCTS — categories and items. No prices are shown; every item routes to a quote or WhatsApp.
 *
 * The data lives in content/data/products.json and is edited from the admin dashboard (/admin).
 * You can also edit that JSON file by hand. Types and helpers stay here.
 */

import data from "./data/products.json";

export type ProductCategory = {
  slug: string;
  name: string;
  description: string;
  /** Three-beat tagline for compact lists (home "What We Supply"). */
  tagline: string;
  icon: string;
  image: { src: string; alt: string };
};

export type Product = {
  slug: string;
  name: string;
  category: string;
  description: string;
  image: { src: string; alt: string };
};

export const productCategories = data.productCategories as ProductCategory[];
export const products = data.products as Product[];

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

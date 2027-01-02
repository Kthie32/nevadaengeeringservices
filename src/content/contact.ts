/**
 * CONTACT DETAILS — single source of truth for phones, email, WhatsApp, location and hours.
 *
 * The data lives in src/content/data/contact.json and is edited from the admin dashboard (/admin).
 * You can also edit that JSON file by hand. Types and helpers stay here.
 */

import { onContent, seed } from "./live";

export let contact = seed.contact.contact;
onContent((b) => {
  contact = b.contact.contact;
});

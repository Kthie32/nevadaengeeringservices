/**
 * The Settings page's sub-sections (the left column in the two-pane Settings screen).
 *  - kind "collection": edits a whole content file (e.g. site, contact, social).
 *  - kind "settings": edits one slice of src/content/data/settings.json.
 */
export type SettingsSection = {
  slug: string;
  label: string;
  desc: string;
  icon: string;
} & ({ kind: "collection"; name: string } | { kind: "settings"; key: string } | { kind: "custom" });

export const settingsSections: SettingsSection[] = [
  { slug: "general", label: "General", desc: "Name, tagline, logo and site text", icon: "gear", kind: "collection", name: "site" },
  { slug: "branding", label: "Branding & identity", desc: "Logo, favicon, colours and fonts", icon: "palette", kind: "custom" },
  { slug: "business", label: "Business details", desc: "Phones, email, address and hours", icon: "phone", kind: "collection", name: "contact" },
  { slug: "social", label: "Social links", desc: "Facebook, Instagram and others", icon: "facebook", kind: "collection", name: "social" },
  { slug: "quote", label: "Quote requests", desc: "References, notifications and prices", icon: "quote", kind: "settings", key: "quote" },
  { slug: "catalogue", label: "Catalogue", desc: "Intro wording for products, services, projects", icon: "box", kind: "settings", key: "catalogue" },
  { slug: "email", label: "Email wording", desc: "Subjects and auto-replies people receive", icon: "mail", kind: "settings", key: "email" },
  { slug: "chat", label: "Chat button", desc: "The floating Contact Us button", icon: "chat", kind: "settings", key: "chat" },
];

export const getSettingsSection = (slug: string) => settingsSections.find((s) => s.slug === slug);

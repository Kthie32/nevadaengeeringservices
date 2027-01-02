/**
 * The editable content files, in dashboard order. Each maps to src/content/data/<name>.json.
 *  - group: which sidebar section it appears under ("Catalogue" or "Website").
 *  - createLabel: shown in the "Quick create" menu (omitted = not quick-creatable).
 */
export const collections = [
  // ── Category: the catalogue of things shown on the site ──
  { name: "products", label: "Products", icon: "box", group: "Category", createLabel: "Product", description: "Product categories and the product catalogue." },
  { name: "projects", label: "Projects", icon: "layers", group: "Category", createLabel: "Project", description: "Portfolio projects shown on /projects and the home page." },
  { name: "services", label: "Services", icon: "gear", group: "Category", createLabel: "Service", description: "The services: card text, service pages, offerings, scope, FAQs and SEO." },
  { name: "news", label: "News & Updates", icon: "quote", group: "Category", createLabel: "News post", description: "News articles: title, date, image, excerpt and body." },
  { name: "testimonials", label: "Testimonials & Stats", icon: "award", group: "Category", createLabel: "Testimonial", description: "Client testimonials, client logos and statistics." },
  { name: "team", label: "Team", icon: "users", group: "Category", createLabel: "Team member", description: "The directors shown on the About and Team pages (not admin accounts)." },
  { name: "faq", label: "FAQs", icon: "quote", group: "Category", createLabel: "FAQ", description: "Frequently asked questions — shown on /faq and in FAQ sections." },
  { name: "gallery", label: "Gallery", icon: "layers", group: "Category", createLabel: "Album", description: "Photo albums — shown on /gallery and in gallery sections." },
  { name: "announcements", label: "Announcement bar", icon: "quote", group: "Category", description: "A message strip shown at the top of every page (turn it on or off)." },
  // ── Settings-only / special (not shown as their own sidebar item) ──
  { name: "contact", label: "Contact Details", icon: "phone", hidden: true, description: "Phones, WhatsApp, email, address, map and opening hours." },
  { name: "social", label: "Social Media", icon: "facebook", hidden: true, description: "Social profile links (leave empty to hide an icon)." },
  { name: "site", label: "Site Text", icon: "design", hidden: true, description: "Company name, tagline, home page sections, About text, process steps." },
  { name: "navigation", label: "Menus", icon: "menu", hidden: true, description: "The header menu and the footer's Company links." },
  { name: "settings", label: "Settings", icon: "gear", hidden: true, description: "Theme, catalogue wording, quote, email wording and chat button settings." },
] as const;

/** Internal pages offered as suggestions when editing a link. */
export function sitePages(extra: { services: { slug: string; title: string }[]; news: { slug: string; title: string }[] }) {
  return [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/services", label: "Services (all)" },
    { href: "/products", label: "Products" },
    { href: "/projects", label: "Projects" },
    { href: "/team", label: "Team" },
    { href: "/news", label: "News" },
    { href: "/faq", label: "FAQs" },
    { href: "/gallery", label: "Gallery" },
    { href: "/contact", label: "Contact" },
    { href: "/quote", label: "Request a Quote" },
    ...extra.services.map((s) => ({ href: `/services/${s.slug}`, label: `Service: ${s.title}` })),
    ...extra.news.map((n) => ({ href: `/news/${n.slug}`, label: `News: ${n.title}` })),
  ];
}


export function getCollection(name: string) {
  return collections.find((c) => c.name === name);
}

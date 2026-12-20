/**
 * PAGES & SECTIONS MODEL (shared by the admin editor and the public site — no server-only imports).
 *
 *  - A page is an ordered list of sections. Each section = { type, data (content), design (look),
 *    hidden }. Content and design are stored separately; the template (type) decides the layout.
 *  - Draft vs live: `sections`/`title`/`seo`… are the DRAFT (what the editor works on). Publishing
 *    copies them into `live`, which is the only thing public visitors ever see.
 *  - Built-in pages (Home, About, Services…) are "system" pages: their layout lives here too, and
 *    their hand-built parts are `system:*` blocks (see lib/cms/systemPages.ts).
 *  - Hierarchy (`parentId`) is independent of menus (navigation is managed in Menus).
 */
import type { SectionDesign } from "@/lib/cms/design";

export type Json = string | number | boolean | null | Json[] | { [k: string]: Json };
export type SectionData = { [k: string]: Json };
export type Section = { id: string; type: string; data: SectionData; design?: SectionDesign; hidden?: boolean; label?: string };

export type PageStatus = "draft" | "published" | "unpublished" | "archived";
export type PageSnapshot = {
  title: string;
  seo: { title: string; description: string };
  featuredImage?: { src: string; alt: string };
  noindex?: boolean;
  sections: Section[];
  publishedAt: string;
  publishedBy?: string;
};
export type Page = {
  id: string;
  slug: string;
  title: string;
  status: PageStatus;
  updatedAt: string;
  seo: { title: string; description: string };
  sections: Section[];
  /** "system" = a built-in page (home, about…); its slug is fixed. */
  kind?: "custom" | "system";
  systemKey?: string;
  template?: string;
  /** Custom page id, or "sys:<key>" for a built-in parent (e.g. "sys:about"). */
  parentId?: string | null;
  featuredImage?: { src: string; alt: string };
  /** Keep out of search engines / sitemap. */
  noindex?: boolean;
  live?: PageSnapshot;
  /** True when the draft differs from the live version. */
  hasDraftChanges?: boolean;
};

/** The version visitors see (null = not public). Older pages without `live` use their own fields. */
export function livePage(p: Page): PageSnapshot | null {
  if (p.status !== "published") return null;
  if (p.live) return p.live;
  return { title: p.title, seo: p.seo, featuredImage: p.featuredImage, noindex: p.noindex, sections: p.sections, publishedAt: p.updatedAt };
}

type CatalogItem = { type: string; label: string; group: string; icon: string; blurb: string; blank: () => SectionData; system?: boolean };

const IMG = (src: string, alt: string) => ({ src, alt });

export const sectionCatalog: CatalogItem[] = [
  // ── Heroes ──
  {
    type: "hero",
    label: "Hero banner",
    group: "Heroes",
    icon: "design",
    blurb: "Big opening banner: eyebrow, headline, text, two buttons and an image.",
    blank: () => ({
      eyebrow: "Engineering • Supplies • Maintenance",
      heading: "Smart engineering. Reliable solutions.",
      highlight: "Across Uganda.",
      text: "Professional engineering services, industrial maintenance and quality supplies for businesses and individuals.",
      primaryLabel: "Get a free quote",
      primaryHref: "/quote",
      secondaryLabel: "Our services",
      secondaryHref: "/services",
      image: IMG("/images/hero-industrial-maintenance-technician.webp", "Technician carrying out industrial maintenance"),
      layout: "split",
    }),
  },
  { type: "pageHeader", label: "Page header", group: "Heroes", icon: "design", blurb: "A title band with a short intro.", blank: () => ({ heading: "New page", intro: "A short introduction goes here." }) },

  // ── Text & media ──
  { type: "text", label: "Text", group: "Text and media", icon: "quote", blurb: "A heading and paragraphs.", blank: () => ({ heading: "Heading", body: "Write your text here. Leave an empty line between paragraphs." }) },
  {
    type: "photoText",
    label: "Image and text",
    group: "Text and media",
    icon: "design",
    blurb: "An image next to a block of text, with an optional button.",
    blank: () => ({ image: IMG("/images/about/engineers-reviewing-technical-drawings.webp", "Engineers reviewing technical drawings"), eyebrow: "", heading: "Heading", body: "Describe what is shown and why it matters.", imageSide: "left", buttonLabel: "", buttonHref: "" }),
  },
  {
    type: "statement",
    label: "Statement with highlights",
    group: "Text and media",
    icon: "quote",
    blurb: "A short statement beside highlight points.",
    blank: () => ({
      statement: "Your vision. Our design. Built in Uganda.",
      highlights: [
        { icon: "award", title: "Quality workmanship", text: "Careful, well-finished work on every job." },
        { icon: "users", title: "Experienced team", text: "Engineers and technicians who know industry." },
      ],
    }),
  },
  {
    type: "featureCards",
    label: "Feature cards",
    group: "Text and media",
    icon: "layers",
    blurb: "Cards with an icon, title and text (values, benefits, mission & vision).",
    blank: () => ({
      heading: "Why work with us",
      intro: "",
      cards: [
        { icon: "shield", title: "Safety first", text: "Every job follows strict safety procedures." },
        { icon: "award", title: "Quality", text: "Durable, well-finished work you can rely on." },
        { icon: "clock", title: "On time", text: "Clear schedules and honest progress updates." },
      ],
    }),
  },
  {
    type: "steps",
    label: "Process steps",
    group: "Text and media",
    icon: "layers",
    blurb: "Numbered steps in a row.",
    blank: () => ({ heading: "How it works", steps: [{ title: "Assess", text: "We review your requirements." }, { title: "Quote", text: "You receive a clear quotation." }, { title: "Deliver", text: "We complete the work safely." }] }),
  },
  {
    type: "timeline",
    label: "Timeline / history",
    group: "Text and media",
    icon: "clock",
    blurb: "Milestones by year — company history.",
    blank: () => ({ heading: "Our story", items: [{ year: "2018", title: "Founded", text: "Nevada Engineering starts in Bweyogerere." }, { year: "2021", title: "Growing team", text: "New workshop and more technicians." }] }),
  },
  { type: "video", label: "Video", group: "Text and media", icon: "play", blurb: "A YouTube/Vimeo video or an uploaded .mp4.", blank: () => ({ heading: "See our work", url: "", caption: "" }) },
  { type: "gallery", label: "Image gallery", group: "Text and media", icon: "layers", blurb: "A grid of photos (from a Gallery album or your own).", blank: () => ({ heading: "Gallery", album: "projects", images: [] }) },
  { type: "quoteBlock", label: "Quote", group: "Text and media", icon: "quote", blurb: "A highlighted quotation with its author.", blank: () => ({ quote: "Engineering that keeps your business moving.", author: "Nevada Engineering" }) },

  // ── Live content (always up to date with the catalogue) ──
  { type: "servicesGrid", label: "Services cards", group: "Website content", icon: "gear", blurb: "Cards for your services (all, or the ones you choose).", blank: () => ({ heading: "Our services", intro: "", only: [], limit: 0, buttonLabel: "View all services", buttonHref: "/services" }) },
  { type: "projectsGrid", label: "Project cards", group: "Website content", icon: "layers", blurb: "Your projects (featured, or the latest).", blank: () => ({ heading: "Recent projects", intro: "", featuredOnly: true, limit: 3, buttonLabel: "View all projects", buttonHref: "/projects" }) },
  { type: "productsGrid", label: "Product cards", group: "Website content", icon: "box", blurb: "Product categories or products from one category.", blank: () => ({ heading: "What we supply", intro: "", category: "", limit: 6, buttonLabel: "Browse products", buttonHref: "/products" }) },
  { type: "newsPreview", label: "News preview", group: "Website content", icon: "quote", blurb: "The latest news articles.", blank: () => ({ heading: "News & updates", limit: 3, buttonLabel: "All news", buttonHref: "/news" }) },
  { type: "teamGrid", label: "Team members", group: "Website content", icon: "users", blurb: "Your team with photos.", blank: () => ({ heading: "Meet the team", intro: "" }) },
  { type: "testimonials", label: "Testimonials", group: "Website content", icon: "award", blurb: "What clients say.", blank: () => ({ heading: "What our clients say", limit: 3 }) },
  { type: "stats", label: "Statistics / counters", group: "Website content", icon: "award", blurb: "Impact numbers (your Stats, or custom).", blank: () => ({ heading: "", useSiteStats: true, items: [{ value: "100+", label: "Projects completed" }] }) },
  { type: "partners", label: "Clients & partners", group: "Website content", icon: "handshake", blurb: "Logos of clients, partners or suppliers.", blank: () => ({ heading: "Trusted by", useClientLogos: true, logos: [] }) },
  { type: "faq", label: "FAQs", group: "Website content", icon: "quote", blurb: "Questions and answers (from FAQs, or your own).", blank: () => ({ heading: "Frequently asked questions", useSiteFaqs: true, category: "", items: [] }) },

  // ── Contact & conversion ──
  { type: "ctaBand", label: "Call to action", group: "Contact and forms", icon: "arrowRight", blurb: "A prompt with a button.", blank: () => ({ heading: "Ready to start?", text: "Get in touch with our team today.", buttonLabel: "Request a Quote", buttonHref: "/quote" }) },
  { type: "contactInfo", label: "Contact details", group: "Contact and forms", icon: "phone", blurb: "Address, phones, email, WhatsApp and hours.", blank: () => ({ heading: "Get in touch", intro: "", showHours: true, showMap: true }) },
  { type: "form", label: "Form", group: "Contact and forms", icon: "mail", blurb: "Any form from Website → Forms (contact, enquiry, newsletter…).", blank: () => ({ heading: "Send us a message", intro: "", formKey: "contact" }) },
  { type: "map", label: "Map", group: "Contact and forms", icon: "pin", blurb: "Google map of your office.", blank: () => ({ heading: "" }) },
  { type: "linkList", label: "Links / sub-pages", group: "Contact and forms", icon: "menu", blurb: "A list of links, or this page's child pages.", blank: () => ({ heading: "In this section", useChildPages: true, links: [] }) },
];

/** Section types the system pages use for their built-in parts (not offered in the Add panel). */
export const SYSTEM_TYPE_PREFIX = "system:";
export const isSystemType = (type: string) => type.startsWith(SYSTEM_TYPE_PREFIX);

export const getSectionType = (type: string) => sectionCatalog.find((s) => s.type === type);

/** Random short id. */
export const newId = () => Math.random().toString(36).slice(2, 10);

export function slugify(s: string): string {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
}

/** Paths the public site already uses — a top-level page slug may not collide with these. */
export const RESERVED_SLUGS = new Set([
  "about", "contact", "news", "products", "projects", "quote", "services", "team", "faq", "gallery", "admin", "preview", "images", "api", "sitemap.xml", "robots.txt",
]);

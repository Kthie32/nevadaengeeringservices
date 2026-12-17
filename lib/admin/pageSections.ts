/**
 * The catalogue of section types a page can be built from. Each has a blank() factory for its
 * default content. The actual appearance lives in components/pages/SectionView.tsx (shared by the
 * builder preview and the public page). Content is edited schema-free from the section's `data`.
 */
export type Json = string | number | boolean | null | Json[] | { [k: string]: Json };
export type SectionData = { [k: string]: Json };
export type Section = { id: string; type: string; data: SectionData };

export type PageStatus = "draft" | "published";
export type Page = {
  id: string;
  slug: string;
  title: string;
  status: PageStatus;
  updatedAt: string;
  seo: { title: string; description: string };
  sections: Section[];
};

export const sectionCatalog: { type: string; label: string; group: string; icon: string; blurb: string; blank: () => SectionData }[] = [
  {
    type: "pageHeader",
    label: "Page header",
    group: "Heroes",
    icon: "design",
    blurb: "A title band with a short intro.",
    blank: () => ({ heading: "New page", intro: "A short introduction goes here." }),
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
    type: "text",
    label: "Text",
    group: "Text and media",
    icon: "quote",
    blurb: "A heading and paragraphs.",
    blank: () => ({ heading: "Heading", body: "Write your text here. You can use several sentences to explain this part of the page." }),
  },
  {
    type: "photoText",
    label: "Photo with text",
    group: "Text and media",
    icon: "design",
    blurb: "An image next to a block of text.",
    blank: () => ({
      image: { src: "/images/about/engineers-reviewing-technical-drawings.webp", alt: "Engineers reviewing technical drawings" },
      heading: "Heading",
      body: "Describe what is shown and why it matters.",
      imageSide: "left",
    }),
  },
  {
    type: "steps",
    label: "Process steps",
    group: "Text and media",
    icon: "layers",
    blurb: "Numbered steps in a row.",
    blank: () => ({
      heading: "How it works",
      steps: [
        { title: "Assess", text: "We review your requirements." },
        { title: "Quote", text: "You receive a clear quotation." },
        { title: "Deliver", text: "We complete the work safely." },
      ],
    }),
  },
  {
    type: "ctaBand",
    label: "Call to action",
    group: "Text and media",
    icon: "arrowRight",
    blurb: "A prompt with a button.",
    blank: () => ({ heading: "Ready to start?", text: "Get in touch with our team today.", buttonLabel: "Request a Quote", buttonHref: "/quote" }),
  },
];

export const getSectionType = (type: string) => sectionCatalog.find((s) => s.type === type);

/** Random short id. */
export const newId = () => Math.random().toString(36).slice(2, 10);

export function slugify(s: string): string {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
}

/** Paths the public site already uses — a page slug may not collide with these. */
export const RESERVED_SLUGS = new Set([
  "about", "contact", "news", "products", "projects", "quote", "services", "team", "admin", "images", "api", "sitemap.xml", "robots.txt",
]);

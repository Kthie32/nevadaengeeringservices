/**
 * TEMPLATE LIBRARY (built-in, Nevada-adapted). Shared by server and admin.
 *  - Page templates: predefined section arrangements for each kind of page.
 *  - Section templates: ready-styled sections (content + design presets).
 *  - Form templates: ready-made forms (fields, rules, messages).
 * Admins can also save their own page/section templates (stored in Firestore → "templates").
 * Templates are COPIED into a page/form when used, so editing a page never changes the template.
 */
import { getSectionType, newId, type Section, type SectionData } from "@/lib/admin/pageSections";
import type { SectionDesign } from "@/lib/cms/design";
import type { FormConfig } from "@/content/forms";

const sec = (type: string, data?: SectionData, design?: SectionDesign): Section => ({ id: newId(), type, data: { ...(getSectionType(type)?.blank() ?? {}), ...(data ?? {}) }, ...(design ? { design } : {}) });

export type PageTemplate = { id: string; name: string; category: string; description: string; icon: string; suggestedSlug: string; suggestedParent?: string; sections: () => Section[] };

export const PAGE_TEMPLATES: PageTemplate[] = [
  { id: "blank", name: "Blank page", category: "General", description: "A page header only — build the rest yourself.", icon: "design", suggestedSlug: "new-page", sections: () => [sec("pageHeader")] },
  {
    id: "landing",
    name: "Landing page",
    category: "General",
    description: "Hero, services, stats, projects, testimonials and a call to action — like a second homepage.",
    icon: "design",
    suggestedSlug: "welcome",
    sections: () => [sec("hero"), sec("servicesGrid", { limit: 6 }), sec("stats"), sec("projectsGrid"), sec("testimonials"), sec("ctaBand")],
  },
  {
    id: "about",
    name: "About us",
    category: "Company",
    description: "Story, values, team and a call to action.",
    icon: "users",
    suggestedSlug: "who-we-are",
    sections: () => [
      sec("pageHeader", { heading: "About us", intro: "Who we are and how we work." }),
      sec("photoText", { heading: "Our story", body: "Tell visitors how the company started and what drives you." }),
      sec("featureCards", { heading: "Our values" }),
      sec("teamGrid"),
      sec("ctaBand"),
    ],
  },
  {
    id: "mission",
    name: "Mission & vision",
    category: "Company",
    description: "Mission, vision and core values as cards.",
    icon: "award",
    suggestedSlug: "mission-and-vision",
    suggestedParent: "sys:about",
    sections: () => [
      sec("pageHeader", { heading: "Mission & vision", intro: "What we aim for, every day." }),
      sec("featureCards", {
        heading: "",
        cards: [
          { icon: "award", title: "Our mission", text: "To deliver safe, reliable and affordable engineering solutions that keep Ugandan businesses moving." },
          { icon: "design", title: "Our vision", text: "To be Uganda's most trusted partner for engineering services and industrial supplies." },
          { icon: "handshake", title: "Our promise", text: "Honest advice, quality workmanship and support long after handover." },
        ],
      }),
      sec("quoteBlock"),
      sec("ctaBand"),
    ],
  },
  {
    id: "history",
    name: "Company history",
    category: "Company",
    description: "A timeline of milestones.",
    icon: "clock",
    suggestedSlug: "our-history",
    suggestedParent: "sys:about",
    sections: () => [sec("pageHeader", { heading: "Our history", intro: "How we grew, year by year." }), sec("timeline"), sec("ctaBand")],
  },
  {
    id: "servicesListing",
    name: "Services listing",
    category: "Services",
    description: "All services as cards, with process steps and FAQs.",
    icon: "gear",
    suggestedSlug: "what-we-do",
    sections: () => [sec("pageHeader", { heading: "What we do", intro: "Engineering, maintenance and supplies under one roof." }), sec("servicesGrid", { buttonLabel: "" }), sec("steps"), sec("faq"), sec("ctaBand")],
  },
  {
    id: "serviceDetail",
    name: "Service detail",
    category: "Services",
    description: "One service: intro, image+text, benefits, process, related projects, FAQs.",
    icon: "gear",
    suggestedSlug: "service-name",
    suggestedParent: "sys:services",
    sections: () => [
      sec("pageHeader", { heading: "Service name", intro: "One sentence that explains this service." }),
      sec("photoText", { heading: "What we offer", body: "Describe the service, who it is for and what is included." }),
      sec("featureCards", { heading: "Why choose us for this" }),
      sec("steps"),
      sec("projectsGrid"),
      sec("faq"),
      sec("ctaBand"),
    ],
  },
  {
    id: "projectsListing",
    name: "Projects listing",
    category: "Projects",
    description: "Portfolio grid with stats and testimonials.",
    icon: "layers",
    suggestedSlug: "portfolio",
    sections: () => [sec("pageHeader", { heading: "Our work", intro: "Selected projects across Uganda." }), sec("projectsGrid", { featuredOnly: false, limit: 0, buttonLabel: "" }), sec("stats"), sec("testimonials"), sec("ctaBand")],
  },
  {
    id: "caseStudy",
    name: "Project case study",
    category: "Projects",
    description: "Challenge, solution, photos and results for one project.",
    icon: "layers",
    suggestedSlug: "project-name",
    suggestedParent: "sys:projects",
    sections: () => [
      sec("pageHeader", { heading: "Project name", intro: "Client · Location · Year" }),
      sec("photoText", { heading: "The challenge", body: "What the client needed." }),
      sec("photoText", { heading: "Our solution", body: "What we designed, supplied and installed.", imageSide: "right" }),
      sec("gallery", { heading: "Photos" }),
      sec("stats", { useSiteStats: false, items: [{ value: "6 weeks", label: "From order to handover" }] }),
      sec("ctaBand"),
    ],
  },
  { id: "newsListing", name: "News listing", category: "News", description: "Latest articles with a newsletter form.", icon: "quote", suggestedSlug: "updates", sections: () => [sec("pageHeader", { heading: "Updates" }), sec("newsPreview", { limit: 9, buttonLabel: "" }), sec("form", { heading: "Get our updates", formKey: "newsletter" })] },
  {
    id: "article",
    name: "Article",
    category: "News",
    description: "A long-form article page with an image and related news.",
    icon: "quote",
    suggestedSlug: "article-title",
    sections: () => [sec("pageHeader", { heading: "Article title", intro: "Short summary." }), sec("text", { heading: "", body: "Write the article here. Leave an empty line between paragraphs." }), sec("photoText"), sec("newsPreview")],
  },
  { id: "team", name: "Team", category: "Company", description: "Team members and a careers prompt.", icon: "users", suggestedSlug: "our-people", sections: () => [sec("pageHeader", { heading: "Our people" }), sec("teamGrid"), sec("ctaBand", { heading: "Want to join us?", text: "We are always looking for skilled technicians and engineers.", buttonLabel: "Apply now", buttonHref: "/careers" })] },
  {
    id: "teamProfile",
    name: "Team profile",
    category: "Company",
    description: "A page about one person.",
    icon: "users",
    suggestedSlug: "person-name",
    suggestedParent: "sys:team",
    sections: () => [sec("pageHeader", { heading: "Person name", intro: "Role" }), sec("photoText", { heading: "About", body: "Background, qualifications and responsibilities." }), sec("ctaBand")],
  },
  { id: "gallery", name: "Gallery", category: "Media", description: "Photo grid from a Gallery album, plus a video.", icon: "layers", suggestedSlug: "photos", sections: () => [sec("pageHeader", { heading: "Gallery" }), sec("gallery", { heading: "" }), sec("video"), sec("ctaBand")] },
  { id: "contact", name: "Contact", category: "Contact", description: "Contact details, map and the contact form.", icon: "phone", suggestedSlug: "get-in-touch", sections: () => [sec("pageHeader", { heading: "Contact us" }), sec("contactInfo"), sec("form", { heading: "Send us a message", formKey: "contact" })] },
  { id: "quote", name: "Quote / enquiry", category: "Contact", description: "Benefits, process and an enquiry form.", icon: "mail", suggestedSlug: "enquiry", sections: () => [sec("pageHeader", { heading: "Request a quotation" }), sec("steps", { heading: "What happens next" }), sec("form", { heading: "Tell us about your project", formKey: "enquiry" }), sec("partners")] },
  { id: "info", name: "General information", category: "General", description: "Text with an image and a call to action.", icon: "quote", suggestedSlug: "information", sections: () => [sec("pageHeader"), sec("text"), sec("photoText"), sec("ctaBand")] },
  { id: "faq", name: "FAQs", category: "Support", description: "Frequently asked questions with a contact prompt.", icon: "quote", suggestedSlug: "help", sections: () => [sec("pageHeader", { heading: "Frequently asked questions" }), sec("faq", { heading: "" }), sec("ctaBand", { heading: "Still have a question?", buttonLabel: "Contact us", buttonHref: "/contact" })] },
  { id: "testimonials", name: "Testimonials", category: "Support", description: "Client testimonials, logos and stats.", icon: "award", suggestedSlug: "what-clients-say", sections: () => [sec("pageHeader", { heading: "What our clients say" }), sec("testimonials", { limit: 12 }), sec("partners"), sec("stats"), sec("ctaBand")] },
  {
    id: "legal",
    name: "Legal / policy",
    category: "Legal",
    description: "Privacy policy, terms, warranty or safety policy.",
    icon: "shield",
    suggestedSlug: "privacy-policy",
    sections: () => [
      sec("pageHeader", { heading: "Privacy policy", intro: "Last updated: " + new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) }),
      sec("text", { heading: "1. Who we are", body: "Write this section of the policy." }),
      sec("text", { heading: "2. What information we collect", body: "Write this section of the policy." }),
      sec("text", { heading: "3. How to contact us", body: "Write this section of the policy." }),
    ],
  },
  {
    id: "careers",
    name: "Careers",
    category: "Company",
    description: "Why work with us, open roles and an application form.",
    icon: "users",
    suggestedSlug: "careers",
    sections: () => [sec("pageHeader", { heading: "Careers", intro: "Build Uganda's infrastructure with us." }), sec("featureCards", { heading: "Why work at Nevada" }), sec("text", { heading: "Open positions", body: "List the roles you are hiring for." }), sec("form", { heading: "Apply", formKey: "jobApplication" })],
  },
];

export type SectionTemplate = { id: string; name: string; description: string; section: () => Section };

export const SECTION_TEMPLATES: SectionTemplate[] = [
  { id: "hero-split", name: "Hero — dark split", description: "Headline left, photo right, brand gradient.", section: () => sec("hero") },
  {
    id: "hero-photo",
    name: "Hero — full photo",
    description: "Centred headline over a photo with a dark overlay.",
    section: () =>
      sec("hero", { layout: "centered" }, { background: { type: "image", image: "/images/hero-industrial-maintenance-technician.webp", overlayColor: "#0A1F6B", overlayOpacity: 70 }, layout: { minHeight: "lg" }, typography: { align: "center" }, animation: { type: "fade", duration: 900 } }),
  },
  { id: "hero-light", name: "Hero — light", description: "Clean white hero with dark text.", section: () => sec("hero", {}, { background: { type: "solid", color: "#F4F7FE" }, typography: { headingColor: "#0A1A5C", textColor: "#5B6474" } }) },
  { id: "cta-gradient", name: "Call to action — gradient", description: "Brand gradient band with a white button.", section: () => sec("ctaBand") },
  { id: "cta-accent", name: "Call to action — bright", description: "Bright button-colour band.", section: () => sec("ctaBand", {}, { background: { type: "gradient", gradientFrom: "#2563EB", gradientTo: "#1F45C4", gradientAngle: 90 }, animation: { type: "zoomIn" } }) },
  { id: "stats-dark", name: "Impact counters", description: "Your statistics on a dark band.", section: () => sec("stats", {}, { animation: { type: "slideUp", stagger: true } }) },
  { id: "cards-hover", name: "Feature cards — animated", description: "Cards that slide in and lift on hover.", section: () => sec("featureCards", {}, { animation: { type: "slideUp", stagger: true, hover: "lift" } }) },
  { id: "photo-right", name: "Image and text — image right", description: "Text left, photo right.", section: () => sec("photoText", { imageSide: "right" }) },
  { id: "services-3", name: "Services — 3 columns", description: "Service cards in three columns.", section: () => sec("servicesGrid", { limit: 6 }, { layout: { columns: 3 }, animation: { type: "fade", stagger: true, hover: "lift" } }) },
  { id: "projects-featured", name: "Featured projects", description: "Three featured projects.", section: () => sec("projectsGrid") },
  { id: "testimonials", name: "Testimonials", description: "Three client testimonials.", section: () => sec("testimonials") },
  { id: "partners", name: "Client logos", description: "Your client logos in a row.", section: () => sec("partners") },
  { id: "faq", name: "FAQ accordion", description: "Questions from your FAQ list.", section: () => sec("faq") },
  { id: "contact", name: "Contact details + map", description: "Details beside the map.", section: () => sec("contactInfo") },
  { id: "newsletter", name: "Newsletter sign-up", description: "Newsletter form on a tinted band.", section: () => sec("form", { heading: "Get engineering tips and offers", intro: "One short email a month. Unsubscribe any time.", formKey: "newsletter" }, { background: { type: "solid", color: "#EEF3FD" }, layout: { width: "narrow" } }) },
  { id: "video", name: "Video showcase", description: "A centred video.", section: () => sec("video") },
];

/* ── Form templates ─────────────────────────────────────────────────────────────────────── */
type F = FormConfig["fields"][number];
const f = (id: string, type: string, label: string, name: string, extra: Partial<F> = {}): F => ({ id, type, label, name, placeholder: "", help: "", required: false, width: "full", ...extra });

export type FormTemplate = { id: string; name: string; description: string; form: () => Omit<FormConfig, "id" | "updatedAt"> };

export const FORM_TEMPLATES: FormTemplate[] = [
  {
    id: "contact",
    name: "Contact form",
    description: "Name, company, phone or email, subject and message.",
    form: () => ({
      key: "contact-form",
      name: "Contact form",
      usedFor: "Contact",
      active: true,
      requireOneOf: ["email", "phone"],
      submitLabel: "Send",
      successMessage: "Thank you — your message has been sent. We will get back to you during working hours.",
      fields: [f("a", "shortText", "Name", "name", { required: true, width: "half" }), f("b", "shortText", "Company", "company", { width: "half" }), f("c", "phone", "Phone", "phone", { width: "half" }), f("d", "email", "Email", "email", { width: "half" }), f("e", "shortText", "Subject", "subject"), f("g", "longText", "Message", "message", { required: true })],
    }),
  },
  {
    id: "enquiry",
    name: "General enquiry",
    description: "Enquiry type, details and preferred contact method.",
    form: () => ({
      key: "enquiry",
      name: "General enquiry",
      usedFor: "Enquiries",
      active: true,
      requireOneOf: ["email", "phone"],
      submitLabel: "Send enquiry",
      successMessage: "Thank you for your enquiry. Our team will contact you shortly.",
      fields: [
        f("a", "shortText", "Name", "name", { required: true, width: "half" }),
        f("b", "phone", "Phone", "phone", { width: "half" }),
        f("c", "email", "Email", "email", { width: "half" }),
        f("d", "dropdown", "Enquiry about", "topic", { width: "half", required: true, options: ["Engineering service", "Products / supplies", "Maintenance contract", "Something else"] }),
        f("e", "longText", "Details", "message", { required: true }),
        f("g", "chooseOne", "Preferred contact", "preferred", { options: ["Phone call", "WhatsApp", "Email"] }),
      ],
    }),
  },
  {
    id: "siteVisit",
    name: "Site visit request",
    description: "Book an assessment at the customer's site.",
    form: () => ({
      key: "site-visit",
      name: "Site visit request",
      usedFor: "Site visits",
      active: true,
      submitLabel: "Request a visit",
      successMessage: "Thank you — we will call you to confirm the visit date.",
      fields: [
        f("a", "shortText", "Name", "name", { required: true, width: "half" }),
        f("b", "phone", "Phone", "phone", { required: true, width: "half" }),
        f("c", "shortText", "Site location", "location", { required: true, width: "half" }),
        f("d", "date", "Preferred date", "date", { width: "half" }),
        f("e", "longText", "What should we look at?", "message", { required: true }),
      ],
    }),
  },
  {
    id: "maintenance",
    name: "Maintenance / service booking",
    description: "Equipment, problem description and urgency.",
    form: () => ({
      key: "maintenance",
      name: "Maintenance booking",
      usedFor: "Maintenance",
      active: true,
      submitLabel: "Book service",
      successMessage: "Thank you — a technician will contact you shortly.",
      fields: [
        f("a", "shortText", "Name", "name", { required: true, width: "half" }),
        f("b", "phone", "Phone", "phone", { required: true, width: "half" }),
        f("c", "shortText", "Equipment (e.g. generator, AC unit)", "equipment", { required: true }),
        f("d", "chooseOne", "How urgent is it?", "urgency", { options: ["Emergency (today)", "This week", "Planned maintenance"] }),
        f("e", "longText", "Describe the problem", "message", { required: true }),
        f("g", "file", "Photos (optional)", "photos"),
      ],
    }),
  },
  { id: "newsletter", name: "Newsletter subscription", description: "Email sign-up with consent.", form: () => ({ key: "newsletter", name: "Newsletter", usedFor: "Newsletter", active: true, submitLabel: "Subscribe", successMessage: "You're subscribed — thank you!", fields: [f("a", "shortText", "Name", "name", { width: "half" }), f("b", "email", "Email", "email", { required: true, width: "half" }), f("c", "tickBox", "Consent", "consent", { required: true, help: "I agree to receive emails from Nevada Engineering." })] }) },
  {
    id: "feedback",
    name: "Feedback form",
    description: "Rating and comments about a completed job.",
    form: () => ({
      key: "feedback",
      name: "Customer feedback",
      usedFor: "Feedback",
      active: true,
      submitLabel: "Send feedback",
      successMessage: "Thank you for your feedback!",
      fields: [f("a", "shortText", "Name", "name", { width: "half" }), f("b", "shortText", "Company", "company", { width: "half" }), f("c", "chooseOne", "How satisfied were you?", "rating", { required: true, options: ["Very satisfied", "Satisfied", "Neutral", "Unsatisfied"] }), f("d", "longText", "Comments", "message")],
    }),
  },
  {
    id: "jobApplication",
    name: "Job application",
    description: "Position, experience and CV upload.",
    form: () => ({
      key: "jobApplication",
      name: "Job application",
      usedFor: "Careers",
      active: true,
      submitLabel: "Send application",
      successMessage: "Thank you for applying. We will contact shortlisted candidates.",
      fields: [
        f("a", "shortText", "Full name", "name", { required: true, width: "half" }),
        f("b", "phone", "Phone", "phone", { required: true, width: "half" }),
        f("c", "email", "Email", "email", { width: "half" }),
        f("d", "shortText", "Position applied for", "position", { required: true, width: "half" }),
        f("e", "longText", "Experience and qualifications", "message", { required: true }),
        f("g", "file", "CV (PDF)", "cv"),
      ],
    }),
  },
  {
    id: "supplier",
    name: "Supplier registration",
    description: "Companies that want to supply Nevada.",
    form: () => ({
      key: "supplier",
      name: "Supplier registration",
      usedFor: "Suppliers",
      active: true,
      submitLabel: "Register",
      successMessage: "Thank you — our procurement team will be in touch.",
      fields: [f("a", "shortText", "Company name", "company", { required: true, width: "half" }), f("b", "shortText", "Contact person", "name", { required: true, width: "half" }), f("c", "email", "Email", "email", { required: true, width: "half" }), f("d", "phone", "Phone", "phone", { width: "half" }), f("e", "chooseSeveral", "What do you supply?", "categories", { options: ["Electrical", "Mechanical spares", "PPE", "Building materials", "Other"] }), f("g", "longText", "Details", "message")],
    }),
  },
  { id: "blank", name: "Blank form", description: "Start from scratch.", form: () => ({ key: "new-form", name: "New form", active: true, submitLabel: "Send", successMessage: "", fields: [f("a", "shortText", "Name", "name", { required: true })] }) },
];

/** Fresh ids for a copied section list. */
export const cloneSections = (sections: Section[]): Section[] => sections.map((s) => ({ ...structuredClone(s), id: newId() }));

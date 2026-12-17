/**
 * TESTIMONIALS
 *
 * ⚠ SAMPLE DATA — the three entries below are placeholders written so the section can be designed.
 * They are NOT real client statements. Before launch, replace each with a real, approved quote
 * (with the client's permission) and set `sample: false` — or delete them.
 * While `sample` is true, a small "Sample" badge shows on the card (hidden when
 * NEXT_PUBLIC_SHOW_PLACEHOLDERS=false). Listed in PLACEHOLDERS.md.
 */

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

export const testimonials: Testimonial[] = [
  {
    quote:
      "Nevada Engineering serviced our production machinery on schedule and kept us informed at every step. Breakdowns are down and our team finally has a maintenance plan we trust.",
    name: "Client Name",
    role: "Plant Engineer",
    company: "Agro-processing factory",
    service: "Contract Maintenance",
    rating: 5,
    sample: true,
  },
  {
    quote:
      "From the site visit to handover, the fabrication team was professional and practical. The steel water-tank stand was built exactly to our drawings and delivered on time.",
    name: "Client Name",
    role: "Project Coordinator",
    company: "NGO / development partner",
    service: "Welding & Fabrication",
    rating: 5,
    sample: true,
  },
  {
    quote:
      "We order PPE and spares from Nevada for several sites. Quotations come back quickly, the quality is consistent and they always find the part we need.",
    name: "Client Name",
    role: "Procurement Officer",
    company: "Construction company",
    service: "PPE & Industrial Spares",
    rating: 5,
    sample: true,
  },
];

/** Client / partner logos for the trust strip. Empty = placeholders shown. */
export const clientLogos: { name: string; src: string }[] = [
  // SAMPLE — generic "client logo" artwork. Replace with real client/partner logos (with permission).
  { name: "Client One", src: "/images/clients/sample-client-1.svg" },
  { name: "Client Two", src: "/images/clients/sample-client-2.svg" },
  { name: "Client Three", src: "/images/clients/sample-client-3.svg" },
  { name: "Client Four", src: "/images/clients/sample-client-4.svg" },
];

/**
 * Trust-strip statistics. ⚠ SAMPLE numbers — replace with verified figures before launch.
 */
export const stats = [
  { label: "Projects completed", value: "120+" }, // SAMPLE
  { label: "Years operating", value: "5+" }, // SAMPLE
  { label: "Districts served", value: "15+" }, // SAMPLE
  { label: "Team size", value: "25+" }, // SAMPLE
];

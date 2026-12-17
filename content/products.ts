/**
 * PRODUCTS — categories and items. Add, remove or rename freely.
 * No prices are shown; every item routes to a quote or a WhatsApp enquiry.
 * Each description must be unique (checked by `npm run check:content`).
 */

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

export const productCategories: ProductCategory[] = [
  {
    slug: "bearings-spares",
    tagline: "Bearings. Seals. Couplings.",
    icon: "gear",
    name: "Industrial Bearings & Spares",
    description: "Bearings, seals, couplings and mechanical spare parts for industrial machinery.",
    image: { src: "/images/products/bearings-and-spares.webp", alt: "Assorted bearings, oil seals, couplings, gears, belts and gear motors" },
  },
  {
    slug: "belts-filters-fasteners",
    tagline: "Belts. Filters. Fasteners.",
    icon: "wrench",
    name: "Belts, Filters & Fasteners",
    description: "Drive belts, chains, filters and fasteners to keep equipment running.",
    image: { src: "/images/products/belts-filters-fasteners.webp", alt: "Electric motor, timing belt, chain, sprockets, seals and couplings on a white background" },
  },
  {
    slug: "lubricants-consumables",
    tagline: "Oils. Greases. Shop supplies.",
    icon: "box",
    name: "Lubricants & Consumables",
    description: "Industrial oils, greases and everyday maintenance consumables.",
    image: { src: "/images/products/lubricants-consumables.webp", alt: "Lubricant containers with oil filters, air filters and small mechanical parts" },
  },
  {
    slug: "electrical-components",
    tagline: "Cables. Switchgear. Motors.",
    icon: "machine",
    name: "Electrical Components",
    description: "Cables, switchgear, motors and electrical materials for installation and repair.",
    image: { src: "/images/products/electrical-components.webp", alt: "Electric motors, bearings, gears, contactors and a multimeter laid out on a workbench" },
  },
  {
    slug: "solar-equipment",
    tagline: "Panels. Inverters. Batteries.",
    icon: "solar",
    name: "Solar Equipment",
    description: "Solar panels and system components for homes, businesses and off-grid sites.",
    image: { src: "/images/products/solar-equipment.webp", alt: "Technicians holding a solar panel next to testing equipment on a solar rooftop" },
  },
  {
    slug: "welding-materials",
    tagline: "Electrodes. Discs. Abrasives.",
    icon: "weld",
    name: "Welding Materials",
    description: "Welding consumables, cutting discs and abrasives for fabrication work.",
    image: { src: "/images/products/welding-materials-abrasives.webp", alt: "Assorted abrasive flap discs, sanding belts, cutting discs and sanding pads" },
  },
  {
    slug: "construction-materials",
    tagline: "Supplied and delivered to site.",
    icon: "civil",
    name: "Construction Materials",
    description: "Building and construction materials supplied and delivered to site.",
    image: { src: "/images/products/construction-materials.webp", alt: "Site engineer and supervisor in hard hats reviewing plans beside safety boots on a construction site" },
  },
  {
    slug: "ppe",
    tagline: "Helmets. Harnesses. Boots.",
    icon: "shield",
    name: "Personal Protective Equipment",
    description: "Helmets, harnesses, goggles, gloves, boots and more for safe workplaces.",
    image: { src: "/images/services/ppe-safety-supplies.webp", alt: "Assorted PPE including hi-vis jacket, helmet, boots, gloves, respirator and safety harness" },
  },
];

export const products: Product[] = [
  // Industrial Bearings & Spares
  { slug: "ball-and-roller-bearings", name: "Ball & Roller Bearings", category: "bearings-spares", description: "Deep-groove, taper and roller bearings for motors, pumps, gearboxes and conveyors.", image: productCategories[0].image },
  { slug: "seals-and-gaskets", name: "Oil Seals & Mechanical Seals", category: "bearings-spares", description: "Shaft seals, mechanical seals and gaskets to stop leaks and protect rotating parts.", image: productCategories[0].image },
  { slug: "couplings-transmission-parts", name: "Couplings & Transmission Parts", category: "bearings-spares", description: "Flexible couplings, gears and power-transmission parts matched to your drive.", image: productCategories[0].image },

  // Belts, Filters & Fasteners
  { slug: "drive-belts-and-chains", name: "Drive Belts, Chains & Sprockets", category: "belts-filters-fasteners", description: "V-belts, timing belts, roller chains and sprockets for reliable power transfer.", image: productCategories[1].image },
  { slug: "industrial-filters", name: "Industrial Filters", category: "belts-filters-fasteners", description: "Oil, air and fuel filters for engines, compressors and plant equipment.", image: productCategories[2].image },
  { slug: "bolts-nuts-fasteners", name: "Bolts, Nuts & Fasteners", category: "belts-filters-fasteners", description: "Standard and high-tensile fasteners, washers and anchors in common sizes.", image: productCategories[1].image },

  // Lubricants & Consumables
  { slug: "industrial-lubricants-greases", name: "Industrial Lubricants & Greases", category: "lubricants-consumables", description: "Gear oils, hydraulic oils and greases that reduce wear and extend equipment life.", image: productCategories[2].image },
  { slug: "maintenance-consumables", name: "Maintenance Consumables", category: "lubricants-consumables", description: "Cleaning agents, sealants, tapes and shop supplies for routine maintenance work.", image: productCategories[2].image },

  // Electrical Components
  { slug: "cables-and-wiring-accessories", name: "Cables & Wiring Accessories", category: "electrical-components", description: "Power and control cables, conduits, trunking and termination accessories.", image: productCategories[3].image },
  { slug: "switchgear-and-control", name: "Switchgear & Control Components", category: "electrical-components", description: "Breakers, contactors, distribution boards and control gear for safe power distribution.", image: productCategories[3].image },
  { slug: "electric-motors", name: "Electric Motors", category: "electrical-components", description: "Induction motors and geared motors for pumps, fans, conveyors and machinery.", image: productCategories[3].image },

  // Solar Equipment
  { slug: "solar-panels", name: "Solar Panels", category: "solar-equipment", description: "Photovoltaic modules for rooftop and ground-mounted solar power systems.", image: productCategories[4].image },
  { slug: "solar-inverters-batteries", name: "Inverters, Batteries & Controllers", category: "solar-equipment", description: "Inverters, storage batteries and charge controllers sized to your power needs.", image: productCategories[4].image },

  // Welding Materials
  { slug: "welding-electrodes-consumables", name: "Welding Electrodes & Consumables", category: "welding-materials", description: "Electrodes, wire and welding accessories for steel fabrication and repairs.", image: productCategories[5].image },
  { slug: "cutting-grinding-discs", name: "Cutting & Grinding Discs", category: "welding-materials", description: "Cutting discs, flap discs and abrasives for clean cuts and smooth finishes.", image: productCategories[5].image },

  // Construction Materials
  { slug: "building-construction-materials", name: "Building & Construction Materials", category: "construction-materials", description: "Materials for building and civil works, supplied and delivered to your site.", image: productCategories[6].image },

  // Personal Protective Equipment (items from the original site)
  { slug: "safety-helmet", name: "Safety Helmet", category: "ppe", description: "Hard-shell helmet with adjustable suspension that guards against falling objects.", image: { src: "/images/products/ppe/safety-helmet.webp", alt: "Yellow hard-shell safety helmet" } },
  { slug: "safety-harness", name: "Safety Harness", category: "ppe", description: "Full-body fall-arrest harness for work at height on roofs, towers and scaffolds.", image: { src: "/images/products/ppe/safety-harness.webp", alt: "Orange and black full-body safety harness with buckles" } },
  { slug: "safety-goggles", name: "Safety Goggles", category: "ppe", description: "Wrap-around clear goggles that shield eyes from dust, chips and splashes.", image: { src: "/images/products/ppe/safety-goggles.webp", alt: "Clear wrap-around safety goggles with an elastic strap" } },
  { slug: "safety-gloves", name: "Safety Gloves", category: "ppe", description: "Coated work gloves offering grip and cut and abrasion protection for handling tasks.", image: { src: "/images/products/ppe/safety-gloves.webp", alt: "Pair of black coated work gloves with grey knitted cuffs" } },
  { slug: "safety-boots", name: "Safety Boots", category: "ppe", description: "Protective-toe leather boots with slip-resistant soles for site and factory floors.", image: { src: "/images/products/ppe/safety-boots.webp", alt: "Black leather lace-up safety boot" } },
  { slug: "respirator", name: "Respirator", category: "ppe", description: "Half-face respirator with replaceable cartridges for dust, fumes and vapours.", image: { src: "/images/products/ppe/respirator.webp", alt: "Grey half-face respirator with twin filter cartridges" } },
  { slug: "hearing-protection", name: "Hearing Protection", category: "ppe", description: "Padded ear defenders and earplugs for noisy workshops and machinery areas.", image: { src: "/images/products/ppe/hearing-protection.webp", alt: "Black ear defenders with yellow ear cushions" } },
  { slug: "face-shield", name: "Face Shield", category: "ppe", description: "Clear full-face visor that protects against flying particles during grinding.", image: { src: "/images/products/ppe/face-shield.webp", alt: "Clear face shield visor with a black headband" } },
  { slug: "coveralls", name: "Coveralls", category: "ppe", description: "Durable one-piece work overalls that keep clothing clean and skin covered.", image: { src: "/images/products/ppe/coveralls.webp", alt: "Folded navy-blue work coverall" } },
  { slug: "safety-vest", name: "Safety Vest", category: "ppe", description: "High-visibility reflective vest that keeps workers seen near traffic and machinery.", image: { src: "/images/products/ppe/safety-vest.webp", alt: "Orange high-visibility safety vest with silver reflective stripes" } },
];

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

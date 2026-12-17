/**
 * SERVICES — one entry per service (10 total). Each has its own page at /services/[slug].
 *
 * Slugs match the original WordPress URLs so old links redirect cleanly (see next.config.mjs).
 * Card bullets marked "original" are preserved from the old site; others were written for
 * services whose old card was missing or showed another service's bullets (see CHANGES.md).
 * FAQ answers deliberately avoid prices, timelines, warranties or certifications — add those
 * only once the client confirms them.
 */

export type IconName =
  | "consult" | "civil" | "shield" | "design" | "weld" | "solar" | "hvac" | "machine" | "gear" | "maintenance";

export type Service = {
  slug: string;
  title: string;
  shortTitle: string;
  icon: IconName;
  summary: string;
  bullets: [string, string, string];
  image: { src: string; alt: string };
  metaTitle: string;
  metaDescription: string;
  intro: string;
  scope: string[];
  industries: string[];
  faqs: { q: string; a: string }[];
  relatedProductCategory?: string;
};

export const services: Service[] = [
  {
    slug: "industrial-and-technical-consultancy",
    title: "Industrial and Technical Consultancy",
    shortTitle: "Technical Consultancy",
    icon: "consult",
    summary: "Practical engineering advice and technical support that helps you plan projects, choose the right equipment and run operations more efficiently.",
    bullets: [
      "Industrial Technical Assessments & Advisory", // original
      "Engineering Project Planning & Support", // original
      "Equipment Selection & Operational Improvement", // original
    ],
    image: { src: "/images/services/industrial-technical-consultancy.webp", alt: "Three engineers in Nevada Engineering uniforms discussing drawings beside bearings and a laptop" },
    metaTitle: "Industrial & Technical Consultancy Uganda | Nevada",
    metaDescription: "Independent engineering advice in Uganda: technical assessments, project planning and equipment selection to cut downtime. Book a consultation with Nevada.",
    intro: "Before you commit budget to new equipment, an expansion or a recurring repair, an experienced second opinion can save time and money. Our consultancy service gives you clear, practical engineering advice grounded in how plants and facilities actually run day to day.",
    scope: [
      "Site and plant technical assessments with written findings",
      "Root-cause review of recurring breakdowns and inefficiencies",
      "Engineering project planning, scoping and budgeting support",
      "Equipment selection and supplier specification",
      "Operational improvement recommendations for energy, uptime and safety",
      "Technical support for NGO and development-partner projects",
    ],
    industries: ["Manufacturing & agro-processing", "NGOs & development partners", "Commercial facilities", "Construction & real estate", "Institutions (schools, hospitals)"],
    faqs: [
      { q: "What does a technical assessment involve?", a: "We visit your site, inspect the equipment or process in question, talk to your operators and then share our findings and recommended next steps." },
      { q: "Can you help us choose between equipment suppliers?", a: "Yes. We compare options against your operating conditions, budget and maintenance capacity and recommend what best fits your needs." },
      { q: "Do you also carry out the work you recommend?", a: "We can. Because we also offer installation, fabrication, maintenance and supplies, one team can take your project from advice to completion." },
      { q: "Do you support donor-funded or NGO projects?", a: "Yes — supporting NGOs and development partners is one of our focus areas. Contact us to discuss your project's technical requirements." },
    ],
  },
  {
    slug: "general-civil-works-and-material-supply",
    title: "General Civil Works and Material Supply",
    shortTitle: "Civil Works & Materials",
    icon: "civil",
    summary: "Building and general civil construction works, plus reliable supply and delivery of construction materials to your site.",
    bullets: [
      "Building & General Civil Construction Works", // original
      "Concrete, Masonry & Structural Works", // original
      "Construction Materials Supply & Delivery", // original
    ],
    image: { src: "/images/services/general-civil-works.webp", alt: "Construction workers in yellow hard hats and hi-vis vests working with steel reinforcement on a building site" },
    metaTitle: "Civil Works & Construction Materials Uganda | Nevada",
    metaDescription: "Building and civil construction works, concrete and masonry, plus construction material supply and delivery in Wakiso, Kampala and across Uganda. Get a quote.",
    intro: "From foundations and slabs to equipment bases and boundary walls, we handle general civil works that support your building or industrial project — and we can supply the construction materials needed to keep work moving.",
    scope: [
      "Building and general civil construction works",
      "Concrete works: foundations, slabs and machine bases",
      "Masonry, plastering and finishing works",
      "Structural works and steel-reinforced concrete elements",
      "Drainage, walkways and site improvement works",
      "Supply and delivery of construction materials",
    ],
    industries: ["Commercial & residential construction", "Industrial plants & warehouses", "NGOs & development projects", "Institutions & public facilities"],
    faqs: [
      { q: "Do you supply materials only, or only with construction work?", a: "Both. You can engage us for civil works, for material supply and delivery on its own, or for both together." },
      { q: "Can you build bases and plinths for machines or tanks?", a: "Yes. We regularly coordinate civil works with our installation and fabrication teams, so equipment bases are built to suit the equipment going on them." },
      { q: "How do I get a quotation for civil works?", a: "Send us your drawings, bill of quantities or a description of the work through the quote form or WhatsApp. We may arrange a site visit to confirm the scope." },
    ],
    relatedProductCategory: "construction-materials",
  },
  {
    slug: "general-ppe-and-safety-supplies",
    title: "General PPE and Safety Supplies",
    shortTitle: "PPE & Safety Supplies",
    icon: "shield",
    summary: "Reliable sourcing and supply of personal protective equipment (PPE) and workplace safety products for individuals, sites and industries.",
    bullets: [
      "Head, Eye, Hearing & Respiratory Protection",
      "Safety Boots, Gloves, Coveralls & Hi-Vis Vests",
      "Fall Protection Harnesses & Site Safety Supplies",
    ],
    image: { src: "/images/services/ppe-safety-supplies.webp", alt: "Range of PPE and safety supplies: hi-vis jacket, safety helmet, boots, respirator, gloves, harness, cones and fire extinguisher" },
    metaTitle: "PPE & Safety Equipment Suppliers in Uganda | Nevada",
    metaDescription: "PPE suppliers in Uganda: safety helmets, boots, gloves, goggles, harnesses, respirators, hi-vis vests and coveralls. Bulk orders welcome. Request a quote.",
    intro: "Keeping workers safe starts with the right protective equipment. We supply PPE and safety products for construction sites, factories, workshops and facilities — for single orders or for equipping a whole workforce.",
    scope: [
      "Safety helmets and hard hats",
      "Safety goggles, face shields and hearing protection",
      "Respirators and respiratory protection",
      "Safety boots, protective gloves and coveralls",
      "High-visibility reflective vests",
      "Fall protection harnesses and site safety supplies",
    ],
    industries: ["Construction sites", "Manufacturing & factories", "Workshops & garages", "NGOs & field operations", "Warehousing & logistics"],
    faqs: [
      { q: "Do you supply bulk PPE orders?", a: "Yes. We handle both individual and bulk orders. Share your quantities and sizes and we will prepare a quotation." },
      { q: "Can you help us choose the right PPE for a job?", a: "Yes. Tell us the work environment and hazards involved and we will recommend suitable protective equipment." },
      { q: "Can I order PPE through WhatsApp?", a: "Yes. Use the “Ask on WhatsApp” button on any product to send us the item name and we will respond during working hours." },
    ],
    relatedProductCategory: "ppe",
  },
  {
    slug: "customized-structural-and-component-designs",
    title: "Customized Structural and Component Designs",
    shortTitle: "Structural & Component Design",
    icon: "design",
    summary: "Custom design of steel structures, machine components and plant layouts — engineered to your load, space and production requirements.",
    bullets: [
      "Steel Structure & Support Frame Design",
      "Machine Component & Part Design",
      "Plant & Production Line Layout Drawings",
    ],
    image: { src: "/images/services/structural-component-designs.webp", alt: "3D design model of a plant with storage silos, conveyors and steel support structures" },
    metaTitle: "Structural & Component Design Services Uganda | Nevada",
    metaDescription: "Custom steel structure, machine component and production line layout design in Uganda. 3D models and fabrication-ready drawings from Nevada Engineering.",
    intro: "When an off-the-shelf part or structure will not fit your space or process, we design one that does. Our designs are prepared with fabrication and installation in mind, so the transition from drawing to finished product is smooth.",
    scope: [
      "Steel structures: sheds, platforms, frames and tank stands",
      "Machine components, brackets, guards and replacement parts",
      "Production line and plant layout design",
      "3D models and fabrication-ready drawings",
      "Design modifications for existing equipment and structures",
    ],
    industries: ["Manufacturing & agro-processing", "Construction", "Water & storage projects", "Workshops & fabricators"],
    faqs: [
      { q: "Can you fabricate what you design?", a: "Yes. Our welding and fabrication team can build the structures and components we design, which keeps the design and build under one roof." },
      { q: "What information do you need to start a design?", a: "Dimensions, photos of the site or equipment, loads or capacities involved and any existing drawings. Upload them with your quote request." },
      { q: "Can you redesign a part that keeps failing?", a: "Yes. We review how and why the part fails and propose a modified design to address the problem." },
    ],
  },
  {
    slug: "welding-and-fabrication-works",
    title: "Welding and Fabrication Works",
    shortTitle: "Welding & Fabrication",
    icon: "weld",
    summary: "Industrial and structural steel fabrication, welding and custom metalwork — from gates and tank stands to frames and machine repairs.",
    bullets: [
      "Industrial & Structural Steel Fabrication", // original
      "Metal Welding, Cutting & Assembly", // original
      "Custom Metalwork, Repairs & Modifications", // original
    ],
    image: { src: "/images/services/welding-fabrication.webp", alt: "Welder in protective gloves welding a steel pipe with bright sparks" },
    metaTitle: "Welding & Fabrication Services Kampala | Nevada",
    metaDescription: "Welding and steel fabrication in Kampala and Wakiso: structural steel, tank stands, gates, frames, custom metalwork and repairs. Request a fabrication quote.",
    intro: "Our fabrication team turns raw steel into strong, well-finished structures and components. Whether it is a new water-tank stand, a steel-frame shed, a security gate or a repair to worn machinery, we build to your specifications.",
    scope: [
      "Structural steel fabrication and erection",
      "Water-tank stands, towers and support frames",
      "Steel gates, louvres, railings and enclosures",
      "Metal cutting, welding and assembly",
      "Machine repairs, modifications and custom parts",
      "Fabrication from customer or Nevada-prepared drawings",
    ],
    industries: ["Construction & real estate", "Manufacturing plants", "Homes & residential estates", "Water & sanitation projects", "NGOs & institutions"],
    faqs: [
      { q: "Do you fabricate on site or in a workshop?", a: "It depends on the job. Some items are fabricated off-site and installed; others, such as repairs and large structures, are completed on site. We advise during quoting." },
      { q: "Can you work from my drawings?", a: "Yes. Upload your drawings with your quote request. If you don't have drawings, our design team can prepare them." },
      { q: "Do you repair existing steel structures and machinery?", a: "Yes. We carry out welding repairs, reinforcement and modifications on existing structures and equipment." },
    ],
    relatedProductCategory: "welding-materials",
  },
  {
    slug: "electrical-and-solar-supplies-and-installations",
    title: "Electrical and Solar Supplies and Installations",
    shortTitle: "Electrical & Solar",
    icon: "solar",
    summary: "Supply and installation of electrical equipment and solar power systems, plus wiring, repairs and maintenance for homes and industry.",
    bullets: [
      "Electrical Equipment & Materials Supply", // original
      "Solar Power Systems & Installation", // original
      "Electrical Wiring, Repairs & Maintenance", // original
    ],
    image: { src: "/images/services/electrical-solar-installation.webp", alt: "Two technicians in hard hats holding a solar panel and testing equipment on a rooftop solar installation" },
    metaTitle: "Solar Installation & Electrical Works Wakiso | Nevada",
    metaDescription: "Solar installation in Wakiso and Kampala, plus electrical supplies, wiring, panel work and repairs for homes, businesses and industry in Uganda. Get a quote.",
    intro: "Reliable power keeps everything else running. We supply electrical materials and solar equipment and install, wire and maintain systems for residential, commercial and industrial clients.",
    scope: [
      "Solar power system supply and installation",
      "Electrical wiring for new and existing buildings",
      "Distribution boards, control panels and switchgear",
      "Electrical fault-finding, repairs and maintenance",
      "Supply of cables, fittings and electrical components",
    ],
    industries: ["Homes & residential estates", "Commercial buildings", "Factories & workshops", "Schools, clinics & NGOs", "Off-grid sites"],
    faqs: [
      { q: "How do you size a solar system?", a: "We start with the appliances or loads you need to power and how long you need them, then recommend panels, batteries and an inverter to match." },
      { q: "Do you supply electrical materials without installation?", a: "Yes. You can order electrical and solar equipment from us for your own team to install." },
      { q: "Can you troubleshoot an existing installation?", a: "Yes. We carry out fault-finding, repairs and maintenance on existing electrical and solar systems." },
    ],
    relatedProductCategory: "solar-equipment",
  },
  {
    slug: "heating-ventilation-and-air-conditioning-systems-hvac",
    title: "Heating, Ventilation and Air Conditioning (HVAC)",
    shortTitle: "HVAC Systems",
    icon: "hvac",
    summary: "Professional HVAC solutions for comfortable, healthy and efficient indoor environments in homes, offices and industrial facilities.",
    bullets: [
      "Air Conditioning Installation & Servicing", // original
      "Ventilation System Installation & Maintenance", // original
      "HVAC Repairs & Preventive Maintenance", // original
    ],
    image: { src: "/images/services/hvac-installation.webp", alt: "Two technicians in blue overalls servicing rooftop air-conditioning units with a city view behind" },
    metaTitle: "HVAC & Air Conditioning Services Uganda | Nevada",
    metaDescription: "Air conditioning installation and servicing, ventilation systems and HVAC repairs for offices, homes and industrial sites in Kampala, Wakiso and across Uganda.",
    intro: "Good airflow and temperature control protect people, products and equipment. We install, service and repair air-conditioning and ventilation systems, keeping them efficient and dependable.",
    scope: [
      "Split and cassette air-conditioning installation",
      "Routine AC servicing and cleaning",
      "Ventilation and extraction system installation",
      "HVAC fault diagnosis and repairs",
      "Preventive maintenance schedules for multiple units",
    ],
    industries: ["Offices & commercial buildings", "Hotels & hospitality", "Hospitals & clinics", "Server rooms", "Factories & warehouses"],
    faqs: [
      { q: "How often should air conditioners be serviced?", a: "It depends on usage and how dusty the environment is. We recommend a schedule after inspecting your units." },
      { q: "Do you offer maintenance contracts for several units?", a: "Yes. HVAC maintenance can be included in a contractual maintenance agreement covering all your units." },
      { q: "Can you improve ventilation in a hot workshop or kitchen?", a: "Yes. We assess airflow and recommend and install suitable ventilation or extraction equipment." },
    ],
  },
  {
    slug: "machine-installations-and-commissioning",
    title: "Machine Installations and Commissioning",
    shortTitle: "Machine Installation",
    icon: "machine",
    summary: "Professional installation, setup and commissioning of industrial machinery and equipment — tested and verified before handover.",
    bullets: [
      "Industrial Machinery Installation & Setup", // original
      "Equipment Testing & Performance Verification", // original
      "Commissioning, Calibration & Technical Support", // original
    ],
    image: { src: "/images/services/machine-installation-commissioning.webp", alt: "Technician in a yellow hard hat working on an industrial milling machine" },
    metaTitle: "Machine Installation & Commissioning Uganda | Nevada",
    metaDescription: "Industrial machine installation, alignment, testing and commissioning in Uganda. Get new equipment running correctly from day one with Nevada Engineering.",
    intro: "New equipment is only valuable once it is installed correctly and running to specification. We position, align, connect and test machinery, then commission it and support your team through start-up.",
    scope: [
      "Machinery positioning, levelling and anchoring",
      "Mechanical alignment of motors, pumps and drives",
      "Electrical and utility connections",
      "Testing and performance verification",
      "Commissioning, calibration and operator hand-over",
      "Relocation and re-installation of existing equipment",
    ],
    industries: ["Manufacturing & agro-processing", "Water pumping & treatment", "Workshops", "Food & beverage plants"],
    faqs: [
      { q: "Can you install equipment bought from another supplier?", a: "Yes. We install and commission machinery regardless of where it was purchased, following the manufacturer's requirements." },
      { q: "Do you prepare the foundation or base?", a: "We can. Our civil works team can build machine bases and plinths so the installation is completed by one contractor." },
      { q: "What happens after commissioning?", a: "We hand over to your operators and can continue to support the equipment through maintenance and spare-part supply." },
    ],
  },
  {
    slug: "supply-of-industrial-spares-and-consumables",
    title: "Supply of Industrial Spares and Consumables",
    shortTitle: "Industrial Spares",
    icon: "gear",
    summary: "Quality mechanical spares, transmission components, lubricants and maintenance consumables to keep your equipment running.",
    bullets: [
      "Mechanical & Engineering Spare Parts", // original
      "Bearings, Belts, Seals & Transmission Components", // original
      "Industrial Lubricants & Maintenance Consumables", // original
    ],
    image: { src: "/images/services/industrial-spares-consumables.webp", alt: "Warehouse shelves of labelled industrial spares: bearings, seals, belts, chains, pumps and electric motors" },
    metaTitle: "Industrial Spares & Consumables Supplier Uganda | Nevada",
    metaDescription: "Industrial spares in Uganda: bearings, belts, seals, chains, filters, fasteners, lubricants and consumables, sourced to your specification. Get a quote.",
    intro: "Waiting for a spare part can stop a production line. We source and supply the mechanical spares and consumables your maintenance team needs — matched to your equipment's part numbers and specifications.",
    scope: [
      "Ball and roller bearings",
      "V-belts, timing belts, chains and sprockets",
      "Oil seals, mechanical seals and gaskets",
      "Couplings and power-transmission components",
      "Filters, fasteners and fittings",
      "Industrial lubricants, greases and maintenance consumables",
    ],
    industries: ["Manufacturing & agro-processing", "Workshops & garages", "Construction equipment operators", "Facilities maintenance teams"],
    faqs: [
      { q: "Can you find a part if I only have the old one?", a: "Often, yes. Send a photo with any visible part numbers or dimensions and we will work to identify and source a match." },
      { q: "Do you supply in bulk for maintenance stores?", a: "Yes. We can quote for regular or bulk supply of frequently used spares and consumables." },
      { q: "How do I request a quotation?", a: "Use the quote form with part numbers, quantities and photos, or send the details on WhatsApp." },
    ],
    relatedProductCategory: "bearings-spares",
  },
  {
    slug: "contractual-industrial-and-domestic-maintenance",
    title: "Contractual Industrial and Domestic Maintenance",
    shortTitle: "Contract Maintenance",
    icon: "maintenance",
    summary: "Reliable preventive and corrective maintenance designed to keep industrial facilities, machinery and domestic systems operating safely and efficiently.",
    bullets: [
      "Preventive & Scheduled Maintenance", // original
      "Industrial Machinery Repairs & Servicing", // original
      "Rapid Emergency Breakdown Repairs", // original
    ],
    image: { src: "/images/services/industrial-domestic-maintenance.webp", alt: "Technician in blue overalls and a white hard hat using a tablet beside a machine in a factory" },
    metaTitle: "Industrial & Domestic Maintenance Contracts Uganda | Nevada",
    metaDescription: "Preventive and corrective maintenance contracts for factories, facilities and homes in Uganda: scheduled servicing, machinery repairs and breakdown response.",
    intro: "Planned maintenance costs less than unplanned downtime. We set up maintenance contracts that cover your machinery and building systems on a schedule, with responsive repairs when something does go wrong.",
    scope: [
      "Preventive and scheduled maintenance programmes",
      "Industrial machinery repairs and servicing",
      "Emergency breakdown repairs",
      "Domestic electrical and mechanical maintenance",
      "Maintenance records and recommendations after each visit",
    ],
    industries: ["Factories & processing plants", "Commercial buildings & estates", "Hotels & institutions", "Homes & residential properties"],
    faqs: [
      { q: "What does a maintenance contract cover?", a: "Each contract is tailored. We agree the equipment, visit frequency and scope of work with you before starting." },
      { q: "Do you handle domestic maintenance as well as industrial?", a: "Yes. We maintain household electrical and mechanical systems as well as industrial machinery." },
      { q: "What if we have a breakdown between scheduled visits?", a: "Call or WhatsApp us during working hours and we will arrange a breakdown repair as quickly as possible." },
    ],
  },
];

export function getService(slug: string) {
  return services.find((s) => s.slug === slug);
}

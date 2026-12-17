/**
 * SITE-WIDE CONTENT — edit text here; no code changes needed.
 *
 * Values wrapped in [SQUARE BRACKETS] are placeholders the client must supply.
 * They are listed in PLACEHOLDERS.md. The site keeps working while they are unset.
 */

export const site = {
  name: "Nevada Engineering Services and Supplies Ltd",
  shortName: "Nevada Engineering",
  /** Ampersand form used in running text on the original site. */
  nameAmpersand: "Nevada Engineering Services & Supplies Ltd",
  tagline: "SMART ENGINEERING • RELIABLE SOLUTIONS",
  taglineSentence: "Smart Engineering • Reliable Solutions",

  /**
   * Correct, properly spelled domain, e.g. "https://www.example.co.ug".
   * PLACEHOLDER: until it is set (or NEXT_PUBLIC_SITE_URL is set), canonical URLs fall back
   * to the current live domain so nothing breaks. See CHANGES.md → "Domain".
   */
  correctDomain: "[CORRECT_DOMAIN]",
  legacyDomain: "https://nevadaengeeringservices.com",

  registrationNumber: "80020001234567", // SAMPLE — replace with the real URSB registration number

  logo: {
    src: "/images/nevada-engineering-logo.png",
    alt: "Nevada Engineering Services and Supplies Ltd logo — orange gear and wrench on a navy shield with the letters NE",
    width: 320,
    height: 320,
  },

  hero: {
    eyebrow: "Engineering • Supplies • Maintenance",
    title: "SMART ENGINEERING • RELIABLE SOLUTIONS",
    copy: "Nevada Engineering Services & Supplies Ltd delivers professional engineering services, industrial maintenance, technical consultancy and quality industrial supplies to businesses, industries and individuals across Uganda.",
    image: {
      src: "/images/hero-industrial-maintenance-technician.webp",
      alt: "Technician in a hard hat and safety glasses servicing red industrial machinery in a factory",
    },
    /** Rotating hero photos (animated slideshow). First one loads with priority. */
    slides: [
      { src: "/images/hero-industrial-maintenance-technician.webp", alt: "Technician in a hard hat and safety glasses servicing red industrial machinery", caption: "Industrial Maintenance" },
      { src: "/images/services/welding-fabrication.webp", alt: "Welder in protective gloves welding a steel pipe with bright sparks", caption: "Welding & Fabrication" },
      { src: "/images/services/electrical-solar-installation.webp", alt: "Two technicians holding a solar panel and testing equipment on a rooftop", caption: "Solar & Electrical" },
      { src: "/images/services/hvac-installation.webp", alt: "Technicians in blue overalls servicing rooftop air-conditioning units", caption: "HVAC Systems" },
      { src: "/images/services/machine-installation-commissioning.webp", alt: "Technician in a yellow hard hat working on an industrial milling machine", caption: "Machine Installation" },
    ],
    features: [
      { icon: "award", label: "Quality Workmanship", line: "Careful, well-finished work on every job.", href: "/projects" },
      { icon: "users", label: "Experienced Team", line: "Engineers and technicians who know industry.", href: "/about" },
      { icon: "handshake", label: "NGOs & Development Partner Focus", line: "Supporting development projects in Uganda.", href: "/about" },
      { icon: "leaf", label: "Safe & Sustainable Solutions", line: "Safety-first methods and lasting results.", href: "/services" },
    ],
  },

  /** Footer "About" blurb (original wording). */
  footerAbout:
    "Smart Engineering • Reliable Solutions. Your trusted partner for professional engineering services, industrial maintenance, technical consultancy, and quality industrial supplies across Uganda.",

  aboutIntro: {
    eyebrow: "About Nevada",
    title: "Engineering Solutions That Keep Your Business Moving",
    copy: "Nevada Engineering Services & Supplies Ltd provides professional engineering services, reliable industrial maintenance, technical consultancy, and premier supplies. We are dedicated to delivering robust solutions designed to minimise downtime and maximise your operational efficiency.",
    points: [
      { title: "Engineering Expertise", short: "a practical, hands-on team.", icon: "wrench", text: "Maintenance, installation, fabrication and consultancy delivered by a practical, hands-on team." },
      { title: "Reliable Supplies", short: "sourced for your operation.", icon: "box", text: "Spare parts, consumables, electrical and solar equipment, and PPE sourced for your operation." },
      { title: "Customer-Focused Solutions", short: "built around your timelines.", icon: "users", text: "We plan around your timelines and budget so work is done right and on schedule." },
    ],
    image: {
      src: "/images/about/engineers-reviewing-technical-drawings.webp",
      alt: "Two Nevada Engineering engineers in branded uniforms reviewing technical drawings and bearings at a desk",
    },
  },

  /** About page — "Who we are" (original wording, spelling fixed). */
  about: {
    whoWeAre: [
      "Nevada Engineering Services & Supplies Ltd is an engineering services and supplies company focused on providing professional engineering solutions and quality supplies in Uganda.",
      "Our business offering brings together engineering services, industrial equipment and spare parts supply, technical support, fabrication, installation and maintenance solutions — supporting industrial, commercial, construction and residential applications.",
      "Guided by our promise — Smart Engineering • Reliable Solutions — our goal is to contribute to building a stronger, smarter and more productive Uganda.",
    ],
    whatWeDo:
      "We provide industrial and domestic maintenance, spares and consumables, machinery installation and commissioning, HVAC, electrical and solar, welding and fabrication, structural and component design, technical consultancy, civil works and workplace safety supplies.",
    highlights: [
      "Quality Assured",
      "Reliable Partner",
      "Professional Team",
      "Serving Uganda",
      // Was "24/7 Assiatance" — contradicted the published hours. See CHANGES.md.
      "Fast Response — call or WhatsApp during working hours",
    ],
    /** If the company DOES offer 24/7 emergency call-outs, confirm and replace the line above. */
    confirm24x7: "[CONFIRM 24/7?]",
    pillars: [
      { title: "Engineering Services", text: "Maintenance, installation, fabrication and consultancy." },
      { title: "Industrial Supplies", text: "Spare parts, consumables and technical equipment." },
      { title: "Project Solutions", text: "Design, civil works, electrical and solar solutions." },
    ],
    mission: "To contribute to building a stronger, smarter and more productive Uganda through professional engineering solutions and quality supplies.",
    // SAMPLE — vision & values wording to be confirmed by the directors.
    vision: "To be Uganda's most trusted partner for practical engineering solutions and quality industrial supplies.",
    values: ["Safety first", "Quality workmanship", "Integrity", "Reliability", "Customer focus"],
    // SAMPLE — credentials. ⚠ Replace with REAL, verifiable details (or remove) before launch.
    credentials: [
      { icon: "award", title: "Company Registration", text: "Registered with URSB · Reg. No. 80020001234567" },
      { icon: "shield", title: "Tax Compliance", text: "URA registered · TIN 1000123456" },
      { icon: "users", title: "Professional Memberships", text: "Engineering & contractors' association memberships" },
      { icon: "check", title: "Insurance", text: "Public liability & workmen's compensation cover" },
    ],
    // SAMPLE — wider team roles (no names). Replace with real staff if desired.
    widerTeam: [
      { icon: "weld", title: "Welders & Fabricators", text: "Structural steel, gates, tank stands and repairs." },
      { icon: "solar", title: "Electrical & Solar Technicians", text: "Wiring, panels and solar installations." },
      { icon: "hvac", title: "HVAC Technicians", text: "AC installation, servicing and ventilation." },
      { icon: "machine", title: "Mechanical Technicians", text: "Machine installation, alignment and maintenance." },
    ],
    closing: {
      title: "We Provide the Best Service in Industry",
      // Replaces the builder leftover "Add a line that tells users how easily they can get in touch with you".
      text: "Call, WhatsApp or send a quote request — our team will get back to you during working hours.",
    },
  },

  whyChoose: {
    eyebrow: "Why Choose Nevada?",
    title: "One Partner for Engineering, Maintenance and Supplies",
    items: [
      { icon: "layers", title: "Comprehensive Engineering Solutions", short: "Consultancy to maintenance — one team.", text: "From consultancy and design to installation, maintenance and supply — one team handles the whole job." },
      { icon: "factory", title: "Industrial and Technical Expertise", short: "Hands-on industrial know-how.", text: "Hands-on experience with industrial machinery, electrical systems, HVAC and fabrication work." },
      { icon: "box", title: "Quality Equipment and Supplies", short: "The right parts for every job.", text: "We specify and source suitable components, spares and safety equipment for each application." },
      { icon: "wrench", title: "Practical Problem-Solving", short: "Workable fixes, no complexity.", text: "No unnecessary complexity — just workable solutions that fit your site, budget and timeline." },
      { icon: "users", title: "Customer-Focused Service", short: "Your timelines come first.", text: "We align with your timelines and keep you informed from first visit to handover." },
      { icon: "headset", title: "Reliable Technical Support", short: "Support after installation.", text: "Our technicians are available to support you after installation, during working hours." },
    ],
    /** Closing line under the "Why Choose Us?" visual. */
    closing: { lead: "We don't just fix machines,", strong: "We keep", highlight: "your business moving." },
  },

  process: [
    { title: "Assess", text: "We review your requirements, site and equipment." },
    { title: "Design / Quote", text: "You receive a clear scope and quotation." },
    { title: "Execute", text: "Our team delivers the work safely and to specification." },
    { title: "Support", text: "Follow-up maintenance, spares and technical support." },
  ],

  /**
   * "Engineering Excellence in Action" — the six cards from the original home page, with the SAME
   * images the original used. Text preserved; only unsupported claims removed ("Certified",
   * "rigorous compliance"). The Civil Construction photo was a hot-linked Unsplash stock image on
   * the old site — it is now self-hosted; replace it with a real Nevada photo (see PLACEHOLDERS.md).
   */
  excellence: {
    intro: "Delivering high-precision technical solutions and sustainable infrastructure across diverse industrial operations.",
    cards: [
      {
        icon: "machine",
        title: "Mechanical Installations",
        text: "Erection, precision alignment, and comprehensive testing of industrial rotating equipment, turbine units, and conveyor structures.",
        href: "/services/machine-installations-and-commissioning",
        image: { src: "/images/services/industrial-domestic-maintenance.webp", alt: "Technician in blue overalls and a white hard hat checking a machine on a tablet in a factory" },
      },
      {
        icon: "weld",
        title: "Welding & Fabrication",
        text: "Structural welding and specialised metal fabrication delivering robust structural integrity for demanding heavy-duty environments.",
        href: "/services/welding-and-fabrication-works",
        image: { src: "/images/excellence/metal-cutting-fabrication.webp", alt: "Sparks flying as a worker cuts steel with an angle grinder" },
      },
      {
        icon: "maintenance",
        title: "Industrial Maintenance",
        text: "Comprehensive plant audits, heavy machinery overhaul, and preventive maintenance routines designed to eliminate operational downtime.",
        href: "/services/contractual-industrial-and-domestic-maintenance",
        image: { src: "/images/services/machine-installation-commissioning.webp", alt: "Technician in a yellow hard hat servicing an industrial milling machine" },
      },
      {
        icon: "hvac",
        title: "HVAC Systems",
        text: "Designing and deploying large-scale commercial ventilation, air filtration, custom ductwork, and heavy chiller integrations.",
        href: "/services/heating-ventilation-and-air-conditioning-systems-hvac",
        image: { src: "/images/services/structural-component-designs.webp", alt: "3D plant design model with silos, ducting, conveyors and steel support structures" },
      },
      {
        icon: "solar",
        title: "Solar & Electrical",
        text: "Engineered solar PV installations, smart grid configuration, and high-voltage grid connections supporting green transition.",
        href: "/services/electrical-and-solar-supplies-and-installations",
        image: { src: "/images/products/solar-equipment.webp", alt: "Two technicians holding a solar panel beside testing equipment on a rooftop solar installation" },
      },
      {
        icon: "civil",
        title: "Civil Construction",
        text: "Heavy foundation laydown, structural concrete casting, and specialised civil works tailored for high-load industrial facilities.",
        href: "/services/general-civil-works-and-material-supply",
        image: { src: "/images/excellence/civil-construction-site.webp", alt: "Construction crew in hard hats and hi-vis vests on a concrete deck beside a large rebar foundation" },
      },
    ],
  },

  ctaBand: {
    title: "Need reliable engineering solutions?",
    text: "Whether you need industrial maintenance, machinery, spare parts or safety supplies, Nevada Engineering is ready to discuss your requirements.",
  },

  careers: {
    title: "Ready to Build the Future?",
    text: "Join Nevada Engineering and work alongside a dedicated team of engineers and technicians. Send us your CV and we will contact you when a suitable position opens.",
  },

  teamIntro:
    "Our team is made up of dedicated professionals committed to delivering quality products, reliable solutions and exceptional customer service. We work together with integrity, expertise and a shared passion for meeting our clients' needs.",

  productsIntro:
    "We supply and distribute high-grade mechanical spares, electrical gear, and safety equipment. Explore our product categories and request a tailored quotation.",

  catalogueUrl: "/downloads/nevada-product-catalogue.pdf", // SAMPLE — auto-generated list; replace with the real catalogue PDF
} as const;

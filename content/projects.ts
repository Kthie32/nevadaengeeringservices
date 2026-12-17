/**
 * PROJECTS — photos from the original site with descriptive captions.
 *
 * Titles and scope describe only what the photo shows. Client, location and year are
 * ⚠ SAMPLE values: the client must confirm or replace them (use client names only with permission).
 * `service` must match a slug in content/services.ts (used for the /projects filter).
 */

export type Project = {
  slug: string;
  title: string;
  client: string;
  location: string;
  scope: string;
  year: string;
  service: string;
  featured?: boolean;
  images: { src: string; alt: string; caption: string }[];
};

export const projects: Project[] = [
  {
    slug: "steel-water-tank-stand",
    title: "Steel Water Tank Stand",
    client: "Private client", // SAMPLE
    location: "Mukono", // SAMPLE
    scope: "Fabrication and erection of an elevated steel stand carrying twin water tanks.",
    year: "2026", // SAMPLE
    service: "welding-and-fabrication-works",
    featured: true,
    images: [{ src: "/images/projects/steel-water-tank-stand.webp", alt: "Red-oxide primed steel tower with ladder supporting two black water tanks", caption: "Elevated steel tank stand with access ladder." }],
  },
  {
    slug: "steel-frame-shed",
    title: "Steel-Frame Shed Structure",
    client: "Private client", // SAMPLE
    location: "Wakiso", // SAMPLE
    scope: "Erection of a steel portal-frame shed with roof sheeting over new concrete works.",
    year: "2025", // SAMPLE
    service: "general-civil-works-and-material-supply",
    featured: true,
    images: [{ src: "/images/projects/steel-frame-shed-construction.webp", alt: "Steel-frame shed with roof sheeting under construction beside concrete chambers", caption: "Steel shed frame and roofing with concrete works in progress." }],
  },
  {
    slug: "production-line-layout-design",
    title: "Production Line Layout Design",
    client: "Private client", // SAMPLE
    location: "Kampala", // SAMPLE
    scope: "3D layout design of a press and conveyor production line.",
    year: "2026", // SAMPLE
    service: "customized-structural-and-component-designs",
    featured: true,
    images: [
      { src: "/images/projects/production-line-layout-design.webp", alt: "3D model of a production line with a press machine, roller conveyor and operator", caption: "3D layout of a press-and-conveyor production line." },
      { src: "/images/services/structural-component-designs.webp", alt: "3D design of silos, conveyors and steel support structures", caption: "Silo and conveyor plant design model." },
    ],
  },
  {
    slug: "steel-lattice-tower",
    title: "Steel Lattice Tower",
    client: "Private client", // SAMPLE
    location: "Jinja", // SAMPLE
    scope: "Fabrication and installation of a galvanised steel lattice tower.",
    year: "2025", // SAMPLE
    service: "welding-and-fabrication-works",
    images: [{ src: "/images/projects/steel-lattice-tower-fabrication.webp", alt: "Tall galvanised steel lattice tower beside a building under construction", caption: "Galvanised steel lattice tower." }],
  },
  {
    slug: "louvred-steel-gate",
    title: "Louvred Steel Gate",
    client: "Private client", // SAMPLE
    location: "Kira", // SAMPLE
    scope: "Fabrication of a large louvred steel gate panel.",
    year: "2026", // SAMPLE
    service: "welding-and-fabrication-works",
    images: [{ src: "/images/projects/louvred-steel-gate-fabrication.webp", alt: "Large black louvred steel gate panel standing outdoors", caption: "Louvred steel gate panel before installation." }],
  },
  {
    slug: "pump-and-blower-installation",
    title: "Pump & Blower Installation",
    client: "Private client", // SAMPLE
    location: "Entebbe", // SAMPLE
    scope: "Installation of blowers, pumps and pipework at a treatment facility.",
    year: "2025", // SAMPLE
    service: "machine-installations-and-commissioning",
    images: [{ src: "/images/projects/pump-and-blower-installation.webp", alt: "Industrial blowers with blue pipework and valves mounted on concrete plinths", caption: "Blower units and pipework on concrete bases." }],
  },
  {
    slug: "electrical-panel-wiring",
    title: "Electrical Control Panel Wiring",
    client: "Private client", // SAMPLE
    location: "Kampala", // SAMPLE
    scope: "Wiring and termination work inside an industrial distribution panel.",
    year: "2026", // SAMPLE
    service: "electrical-and-solar-supplies-and-installations",
    images: [{ src: "/images/projects/electrical-panel-wiring.webp", alt: "Electrician in a blue hard hat and red gloves working inside a large control panel", caption: "Control panel wiring and terminations." }],
  },
  {
    slug: "ac-outdoor-unit-servicing",
    title: "Air-Conditioning Unit Servicing",
    client: "Private client", // SAMPLE
    location: "Mukono", // SAMPLE
    scope: "Servicing of a wall-mounted split air-conditioning outdoor unit.",
    year: "2026", // SAMPLE
    service: "heating-ventilation-and-air-conditioning-systems-hvac",
    images: [{ src: "/images/projects/split-ac-outdoor-unit-servicing.webp", alt: "Technician in an orange hard hat servicing a wall-mounted air-conditioning outdoor unit", caption: "Outdoor AC unit servicing." }],
  },
];

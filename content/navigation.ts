/** NAVIGATION — header and footer links. Every href must point to a real page. */

export const mainNav = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services", mega: true },
  { label: "Products", href: "/products" },
  { label: "Projects", href: "/projects" },
  { label: "Team", href: "/team" },
  { label: "News", href: "/news" },
  { label: "Contact", href: "/contact" },
] as const;

export const footerCompanyLinks = [
  { label: "Who We Are", href: "/about" },
  { label: "Services We Provide", href: "/services" },
  { label: "What We Have Done", href: "/projects" },
  { label: "Our Team", href: "/team" },
  { label: "Products", href: "/products" },
  { label: "News & Updates", href: "/news" },
  { label: "Contact Us", href: "/contact" },
  { label: "Request a Quote", href: "/quote" },
];

/** @type {import('next').NextConfig} */

// Old WordPress URLs → new routes (301). Keeps existing Google rankings and shared links working.
const legacyServiceSlugs = [
  "industrial-and-technical-consultancy",
  "general-civil-works-and-material-supply",
  "general-ppe-and-safety-supplies",
  "customized-structural-and-component-designs",
  "welding-and-fabrication-works",
  "electrical-and-solar-supplies-and-installations",
  "heating-ventilation-and-air-conditioning-systems-hvac",
  "machine-installations-and-commissioning",
  "supply-of-industrial-spares-and-consumables",
  "contractual-industrial-and-domestic-maintenance",
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    serverActions: {
      // Quote form allows photo/drawing uploads up to 10 MB.
      bodySizeLimit: "11mb",
    },
  },
  async redirects() {
    return [
      { source: "/teams", destination: "/team", permanent: true },
      { source: "/contact-us", destination: "/contact", permanent: true },
      { source: "/news-updates", destination: "/news", permanent: true },
      { source: "/category/:path*", destination: "/news", permanent: true },
      { source: "/author/:path*", destination: "/news", permanent: true },
      ...legacyServiceSlugs.map((slug) => ({
        source: `/${slug}`,
        destination: `/services/${slug}`,
        permanent: true,
      })),
    ];
  },
};

export default nextConfig;

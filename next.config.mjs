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
  compress: true,
  images: {
    // WebP only: AVIF is ~20% smaller but many times slower to encode, which made first visits wait
    // seconds per image. Source images are already WebP, so these convert almost instantly.
    formats: ["image/webp"],
    // Keep optimised images cached for 30 days so repeat visits load them instantly.
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // Media Library files stored in Firebase Storage.
    remotePatterns: [{ protocol: "https", hostname: "firebasestorage.googleapis.com", pathname: "/v0/b/**" }],
  },
  async headers() {
    return [
      {
        // Static files in /public/images: cache for 30 days, then revalidate in the background.
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }],
      },
    ];
  },
  experimental: {
    serverActions: {
      // Quote form allows uploads up to 10 MB; the Media Library accepts videos up to 40 MB.
      bodySizeLimit: "41mb",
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

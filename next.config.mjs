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

// Baseline security headers for every response. (Outgoing iframes — Google Maps, YouTube — are not
// affected; X-Frame-Options only stops OTHER sites from framing this one.)
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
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
      { source: "/:path*", headers: securityHeaders },
      {
        // Static files in /public/images: cache for 30 days, then revalidate in the background.
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }],
      },
    ];
  },
  experimental: {
    serverActions: {
      // Vercel rejects request bodies over 4.5 MB, so the same limit applies everywhere (local = live).
      // Forms accept 4 MB of attachments; larger Media Library files go straight to Firebase Storage.
      bodySizeLimit: "5mb",
    },
    // Files the admin reads from disk at runtime, which Vercel's bundler can't detect on its own:
    // the Media Library lists the site's own images. Keys match routes ("/admin" = every admin page,
    // whose functions also run its server actions). Content JSON is bundled via imports instead.
    outputFileTracingIncludes: {
      "/admin": ["./public/images/**/*", "./public/files/uploads/**/*"],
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

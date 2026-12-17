import type { Metadata } from "next";
import { site } from "@/content/site";
import { contact } from "@/content/contact";
import { social } from "@/content/social";
import { SITE_URL, absoluteUrl, isPlaceholder, PUBLIC_EMAIL } from "@/lib/config";

const DEFAULT_OG_IMAGE = "/images/hero-industrial-maintenance-technician.webp";

type PageMetaInput = {
  title: string; // ≤ 60 chars, used verbatim (no template suffix) so nothing is truncated
  description: string; // 150–160 chars
  path: string;
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
};

export function pageMetadata({ title, description, path, image = DEFAULT_OG_IMAGE, imageAlt, type = "website" }: PageMetaInput): Metadata {
  const url = absoluteUrl(path);
  const images = [{ url: image, alt: imageAlt ?? title }];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      type,
      url,
      title,
      description,
      siteName: site.name,
      locale: "en_UG",
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

const realSocialUrls = () => Object.values(social).filter(Boolean);

export function localBusinessJsonLd() {
  const geo =
    !isPlaceholder(contact.location.geo.latitude) && !isPlaceholder(contact.location.geo.longitude)
      ? { geo: { "@type": "GeoCoordinates", latitude: contact.location.geo.latitude, longitude: contact.location.geo.longitude } }
      : {};
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${SITE_URL}/#business`,
    name: site.name,
    slogan: site.taglineSentence,
    description: site.hero.copy,
    url: SITE_URL,
    logo: absoluteUrl(site.logo.src),
    image: absoluteUrl(site.hero.image.src),
    telephone: contact.phones.map((p) => p.tel),
    email: PUBLIC_EMAIL,
    address: {
      "@type": "PostalAddress",
      ...(isPlaceholder(contact.location.street) ? {} : { streetAddress: contact.location.street }),
      addressLocality: `${contact.location.area}, ${contact.location.municipality}`,
      addressRegion: contact.location.district,
      addressCountry: "UG",
    },
    ...geo,
    areaServed: { "@type": "Country", name: "Uganda" },
    openingHoursSpecification: contact.hours
      .filter((h) => h.schema)
      .map((h) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: h.schema!.days, opens: h.schema!.opens, closes: h.schema!.closes })),
    ...(realSocialUrls().length ? { sameAs: realSocialUrls() } : {}),
  };
}

export function serviceJsonLd(s: { title: string; summary: string; slug: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.title,
    description: s.summary,
    url: absoluteUrl(`/services/${s.slug}`),
    serviceType: s.title,
    areaServed: { "@type": "Country", name: "Uganda" },
    provider: { "@type": "LocalBusiness", "@id": `${SITE_URL}/#business`, name: site.name },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, item: absoluteUrl(item.path) })),
  };
}

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { whatsappLink } from "@/lib/config";

/* Building blocks for the NovaMotion-style home page. */

/** Small uppercase label followed by a thin rule: "BUILT FOR PERFORMANCE ———" */
export function EyebrowLine({ children, onDark = false, className = "" }: { children: ReactNode; onDark?: boolean; className?: string }) {
  return (
    <p className={`mb-3 flex items-center gap-3 font-heading text-eyebrow font-semibold uppercase ${onDark ? "text-white/80" : "text-navy"} ${className}`}>
      <span>{children}</span>
      <span aria-hidden="true" className="h-px w-16 bg-accent" />
    </p>
  );
}

/** Serif section heading. */
export function DisplayHeading({ id, children, onDark = false, className = "" }: { id?: string; children: ReactNode; onDark?: boolean; className?: string }) {
  return (
    <h2 id={id} className={`font-display text-[30px] font-semibold leading-[38px] lg:text-[40px] lg:leading-[48px] ${onDark ? "text-white" : "text-navy-dark"} ${className}`}>
      {children}
    </h2>
  );
}

const pillBase = "inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 font-heading text-base font-semibold tracking-wide transition-colors";

export function PillPrimary({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link href={href} className={`${pillBase} bg-accent text-white hover:bg-accent-hover ${className}`}>
      {children}
      <Icon name="arrowRight" size={18} />
    </Link>
  );
}

export function PillOutline({ href, children, onDark = false, className = "" }: { href: string; children: ReactNode; onDark?: boolean; className?: string }) {
  return (
    <Link
      href={href}
      className={`${pillBase} border-[1.5px] ${onDark ? "border-white/80 text-white hover:bg-white hover:text-navy-dark" : "border-navy text-navy hover:bg-navy hover:text-white"} ${className}`}
    >
      {children}
      <Icon name="arrowRight" size={18} />
    </Link>
  );
}

export function PillWhatsApp({ message, label = "WhatsApp Us" }: { message?: string; label?: string }) {
  return (
    <a href={whatsappLink(message)} target="_blank" rel="noopener noreferrer" className={`${pillBase} bg-whatsapp text-navy-dark hover:bg-whatsapp-hover`}>
      <Icon name="whatsapp" size={20} />
      {label}
      <span className="sr-only"> (opens WhatsApp in a new tab)</span>
    </a>
  );
}

/**
 * Photo card with a dark gradient and the label overlaid at the bottom (template "industries" cards).
 * The whole card is clickable via a stretched link on the title; `extra` sits above it for a second action.
 */
export function OverlayCard({
  href,
  image,
  title,
  subtitle,
  aspect = "aspect-[3/4]",
  sizes,
  extra,
  headingLevel = "h3",
}: {
  href: string;
  image: { src: string; alt: string };
  title: string;
  subtitle?: string;
  aspect?: string;
  sizes: string;
  extra?: ReactNode;
  headingLevel?: "h3" | "h4";
}) {
  const H = headingLevel;
  return (
    <article className={`group relative isolate w-full overflow-hidden rounded-card bg-navy-dark shadow-card ${aspect}`}>
      <Image src={image.src} alt={image.alt} fill sizes={sizes} className="-z-10 object-cover transition-transform duration-500 group-hover:scale-105" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-dark via-navy-dark/45 to-transparent" />
      <div className="flex h-full flex-col justify-end p-4 lg:p-5">
        <H className="font-heading text-lg font-semibold leading-snug text-white">
          <Link href={href} className="after:absolute after:inset-0 after:content-[''] hover:underline focus-visible:outline-none focus-visible:after:rounded-card focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-accent">
            {title}
          </Link>
        </H>
        {subtitle ? <p className="mt-1 line-clamp-2 text-sm text-white/80">{subtitle}</p> : null}
        {extra ? <div className="relative z-10 mt-3">{extra}</div> : null}
      </div>
    </article>
  );
}

/**
 * Full-width dark band: photo on one side with a diagonal edge, content on the other.
 * Matches the template's "Drive Efficiency" and "Stay Informed" bands.
 */
export function DiagonalSplit({
  image,
  children,
  labelledBy,
  imageSide = "left",
  graphic = true,
}: {
  image: { src: string; alt: string };
  children: ReactNode;
  labelledBy: string;
  imageSide?: "left" | "right";
  graphic?: boolean;
}) {
  const clip = imageSide === "left" ? "lg:[clip-path:polygon(0_0,100%_0,86%_100%,0_100%)]" : "lg:[clip-path:polygon(14%_0,100%_0,100%_100%,0_100%)]";
  return (
    <section aria-labelledby={labelledBy} className="relative isolate overflow-hidden bg-navy-dark text-white">
      {graphic ? (
        <Icon name="gear" size={520} aria-hidden="true" className={`pointer-events-none absolute -z-10 hidden text-white/[0.04] lg:block ${imageSide === "left" ? "-right-24" : "-left-24"} top-1/2 -translate-y-1/2`} />
      ) : null}
      <div className={`grid ${imageSide === "left" ? "lg:grid-cols-[42%_58%]" : "lg:grid-cols-[58%_42%]"}`}>
        <div className={`relative min-h-[280px] sm:min-h-[360px] lg:min-h-[480px] ${clip} ${imageSide === "right" ? "lg:order-2" : ""}`}>
          <Image src={image.src} alt={image.alt} fill sizes="(min-width: 1024px) 42vw, 100vw" className="object-cover" />
        </div>
        <div className={`flex items-center px-4 py-16 sm:px-6 lg:py-20 ${imageSide === "left" ? "lg:pl-12 lg:pr-[max(24px,calc((100vw-1200px)/2))]" : "lg:pr-12 lg:pl-[max(24px,calc((100vw-1200px)/2))]"}`}>
          <div className="w-full">{children}</div>
        </div>
      </div>
    </section>
  );
}

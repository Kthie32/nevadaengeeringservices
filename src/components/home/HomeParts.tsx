import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/shared/Icon";
import { whatsappLink } from "@/lib/config";

/* Building blocks for the NovaMotion-style home page. */

/** Label above a section heading — the site-wide "clean label + heading" style (.heading-eyebrow). */
export function EyebrowLine({ children, onDark = false, className = "" }: { children: ReactNode; onDark?: boolean; className?: string }) {
  return <p className={`heading-eyebrow ${onDark ? "heading-on-dark" : ""} ${className}`}>{children}</p>;
}

/** Section heading — the site-wide style (.heading-section): bold navy, no highlights or ornaments. */
export function DisplayHeading({ id, children, onDark = false, className = "" }: { id?: string; children: ReactNode; onDark?: boolean; className?: string }) {
  return (
    <h2 id={id} className={`heading-section ${onDark ? "text-white" : "text-royal-ink"} ${className}`}>
      {children}
    </h2>
  );
}

/** Standard vertical rhythm for home sections (64px mobile → 80px desktop). */
export const SECTION_Y = "py-16 lg:py-20";

const pillBase = "inline-flex h-12 items-center justify-center gap-2 rounded-btn px-6 font-body text-label-lg font-semibold transition-colors";

export function PillPrimary({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link href={href} className={`${pillBase} bg-accent text-on-accent hover:bg-accent-hover ${className}`}>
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


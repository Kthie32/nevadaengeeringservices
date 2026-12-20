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
    <h2 id={id} className={`font-display text-4xl md:text-5xl xl:text-6xl font-bold leading-[1.1] ${onDark ? "text-white" : "text-navy-dark"} ${className}`}>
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


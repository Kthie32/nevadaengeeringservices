import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { whatsappLink } from "@/lib/config";

/* ---------- Layout ---------- */

export function Section({
  children,
  className = "",
  tone = "white",
  id,
  labelledBy,
}: {
  children: ReactNode;
  className?: string;
  tone?: "white" | "surface" | "navy" | "navy-dark";
  id?: string;
  labelledBy?: string;
}) {
  const tones = {
    white: "bg-white",
    surface: "bg-surface",
    navy: "bg-navy text-white",
    "navy-dark": "bg-navy-dark text-white",
  } as const;
  return (
    <section id={id} aria-labelledby={labelledBy} className={`${tones[tone]} py-10 lg:py-14 ${className}`}>
      <div className="container">{children}</div>
    </section>
  );
}

export function Eyebrow({ children, className = "", onDark = false }: { children: ReactNode; className?: string; onDark?: boolean }) {
  return <p className={`mb-3 font-heading text-eyebrow font-semibold uppercase ${onDark ? "text-royal-sky" : "text-accent"} ${className}`}>{children}</p>;
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  intro,
  align = "left",
  onDark = false,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  intro?: string;
  align?: "left" | "center";
  onDark?: boolean;
}) {
  return (
    <div className={`mb-7 lg:mb-8 ${align === "center" ? "mx-auto max-w-prose text-center" : "max-w-prose"}`}>
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <h2 id={id} className={`font-heading text-4xl md:text-5xl xl:text-6xl font-bold ${onDark ? "text-white" : "text-navy"} leading-[1.1]`}>
        {title}
      </h2>
      {intro ? <p className={`mt-4 text-lg ${onDark ? "text-white/80" : "text-ink-muted"}`}>{intro}</p> : null}
    </div>
  );
}

/* ---------- Buttons ---------- */

const base =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 font-heading text-base font-semibold tracking-wide transition-colors";

type BtnProps = { href: string; children: ReactNode; className?: string; external?: boolean; ariaLabel?: string };

export function ButtonPrimary({ href, children, className = "", ariaLabel }: BtnProps) {
  return (
    <Link href={href} aria-label={ariaLabel} className={`${base} bg-accent text-white hover:bg-accent-hover ${className}`}>
      {children}
    </Link>
  );
}

export function ButtonSecondary({ href, children, className = "", onDark = false, external = false, ariaLabel }: BtnProps & { onDark?: boolean }) {
  const cls = `${base} border-[1.5px] ${onDark ? "border-white text-white hover:bg-white hover:text-navy-dark" : "border-navy text-navy hover:bg-navy hover:text-white"} ${className}`;
  if (external || href.startsWith("http") || href.startsWith("tel:") || href.startsWith("mailto:")) {
    return (
      <a href={href} aria-label={ariaLabel} className={cls} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} aria-label={ariaLabel} className={cls}>
      {children}
    </Link>
  );
}

export function WhatsAppButton({ message, label = "WhatsApp Us", className = "" }: { message?: string; label?: string; className?: string }) {
  return (
    <a
      href={whatsappLink(message)}
      target="_blank"
      rel="noopener noreferrer"
      className={`${base} bg-whatsapp text-navy-dark hover:bg-whatsapp-hover ${className}`}
    >
      <Icon name="whatsapp" size={20} />
      {label}
      <span className="sr-only"> (opens WhatsApp in a new tab)</span>
    </a>
  );
}

export function TextLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link href={href} className={`inline-flex items-center gap-1 font-semibold text-navy underline-offset-4 hover:underline ${className}`}>
      {children}
      <Icon name="arrowRight" size={16} />
    </Link>
  );
}

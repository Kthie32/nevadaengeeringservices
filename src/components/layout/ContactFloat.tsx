"use client";

import { useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Icon } from "@/components/shared/Icon";
/**
 * Floating "Contact us" button — bottom-right on every page. Hovering (mouse), tapping (touch) or
 * pressing Enter/Space (keyboard) opens three working contact options: WhatsApp, call and email.
 * Details are passed from the server (root layout), so contact edits in the admin show at once.
 */

export type ContactFloatData = { phone: { tel: string; display: string }; email: string; whatsappHref: string };

function buildOptions({ phone, email, whatsappHref }: ContactFloatData) {
  return [
    {
      key: "whatsapp",
      label: "WhatsApp Us",
      detail: "Chat with our team",
      icon: "whatsapp",
      href: whatsappHref,
      external: true,
      badge: "bg-whatsapp",
    },
    {
      key: "call",
      label: "Call Us",
      detail: phone.display,
      icon: "phone",
      href: `tel:${phone.tel}`,
      external: false,
      badge: "bg-gradient-to-br from-royal-light to-royal-dark",
    },
    {
      key: "email",
      label: "Email Us",
      detail: email,
      icon: "mail",
      href: `mailto:${email}?subject=${encodeURIComponent("Website enquiry")}`,
      external: false,
      badge: "bg-gradient-to-br from-accent to-royal-deep",
    },
  ] as const;
}

export function ContactFloat({ data }: { data: ContactFloatData }) {
  const options = buildOptions(data);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number>();
  const menuId = useId();

  // Close on outside tap/click and on Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  // Hover only for real mouse pointers; touch devices use tap-to-toggle.
  const onEnter = (e: ReactPointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const onLeave = (e: ReactPointerEvent) => {
    if (e.pointerType !== "mouse") return;
    closeTimer.current = window.setTimeout(() => setOpen(false), 250);
  };

  return (
    <div
      ref={rootRef}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
      className="fixed bottom-6 right-6 z-30 flex flex-col items-end"
    >
      {/* Options */}
      <ul
        id={menuId}
        aria-label="Ways to contact us"
        aria-hidden={!open}
        className={`mb-3 flex flex-col items-end gap-2.5 transition-all duration-200 ${
          open ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
        }`}
      >
        {options.map((o, i) => (
          <li key={o.key} style={{ transitionDelay: open ? `${(options.length - 1 - i) * 40}ms` : "0ms" }} className="transition-transform duration-200">
            <a
              href={o.href}
              tabIndex={open ? 0 : -1}
              {...(o.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              onClick={() => setOpen(false)}
              className="group flex items-center gap-3 rounded-full bg-white py-1.5 pl-4 pr-1.5 shadow-header ring-1 ring-royal/10 transition-colors hover:bg-royal-tint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span className="text-right leading-tight">
                <span className="block font-heading text-[15px] font-bold text-royal-ink">{o.label}</span>
                <span className="block max-w-[200px] truncate text-xs text-ink-muted">{o.detail}</span>
              </span>
              <span className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white ${o.badge}`}>
                <Icon name={o.icon} size={20} />
              </span>
              {o.external ? <span className="sr-only"> (opens in a new tab)</span> : null}
            </a>
          </li>
        ))}
      </ul>

      {/* Toggle */}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={open ? "Close contact options" : "Contact us"}
        onClick={() => setOpen((v) => !v)}
        className="group relative inline-flex h-14 items-center gap-2 rounded-full bg-gradient-to-br from-royal-light to-royal-dark pl-4 pr-4 text-white shadow-header transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:pr-5"
      >
        {!open ? <span aria-hidden="true" className="absolute inset-0 -z-10 animate-ping rounded-full bg-royal-light/40 [animation-duration:2.4s]" /> : null}
        <span className={`inline-flex transition-transform duration-200 ${open ? "rotate-90" : ""}`}>
          <Icon name={open ? "close" : "chat"} size={20} />
        </span>
        <span className="hidden font-heading text-[15px] font-bold sm:inline">Contact Us</span>
      </button>
    </div>
  );
}

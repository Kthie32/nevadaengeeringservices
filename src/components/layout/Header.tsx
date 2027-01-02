"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/shared/Icon";
import type { NavItem } from "@/content/navigation";
import type { Service } from "@/content/services";

/** Live content for the header — passed from the server (root layout) so admin edits show at once. */
export type HeaderData = {
  mainNav: NavItem[];
  /** Separate mobile menu (Menus → Mobile menu); falls back to mainNav. */
  mobileNav?: NavItem[];
  services: Pick<Service, "slug" | "title" | "icon">[];
  site: { name: string; shortName?: string; logo: { src: string } } & Record<string, unknown>;
  contact: { phones: { tel: string; display: string }[] };
  whatsappHref: string;
  cta?: { show: boolean; label: string; href: string };
};

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
const isExternal = (href: string) => /^https?:\/\//.test(href);
const linkProps = (item: NavItem) => (item.newTab || isExternal(item.href) ? { target: "_blank", rel: "noopener noreferrer" } : {});

export function Header({ data }: { data: HeaderData }) {
  const { services, site, contact, whatsappHref } = data;
  const mainNav = data.mainNav.filter((i) => !i.hidden);
  const mobileNav = (data.mobileNav?.length ? data.mobileNav : data.mainNav).filter((i) => !i.hidden);
  const cta = data.cta ?? { show: true, label: "Get a Quote", href: "/quote" };
  const line1 = (site.shortName || site.name).toUpperCase();
  const line2 = site.name.replace(new RegExp(`^${(site.shortName || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*`, "i"), "").trim();

  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState<Record<string, boolean>>({});
  const navRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  // Shadow on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setDrawerOpen(false);
    setOpenKey(null);
  }, [pathname]);

  // Escape closes menus; click outside closes dropdowns
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (drawerOpen) {
        setDrawerOpen(false);
        menuButtonRef.current?.focus();
      }
      setOpenKey(null);
    };
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenKey(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [drawerOpen]);

  // Lock body scroll and move focus into the drawer when open
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    if (drawerOpen) drawerRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const children = (item: NavItem) => (item.children ?? []).filter((c) => !c.hidden);

  return (
    <header className={`sticky top-0 z-40 border-b border-white/10 bg-navy-dark text-white transition-shadow ${scrolled ? "shadow-header" : ""}`}>
      <div className="container flex h-[72px] items-center justify-between gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label={`${site.name} — home`}>
          <span className="rounded-btn bg-white p-0.5">
            <Image src={site.logo.src} alt="" width={44} height={44} priority className="h-11 w-11 object-contain" />
          </span>
          <span className="hidden font-heading leading-tight sm:block">
            <span className="block text-lg font-bold">{line1}</span>
            {line2 ? <span className="block text-xs font-medium tracking-wide text-white/70">{line2}</span> : null}
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav ref={navRef} aria-label="Main" className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((item, idx) => {
              const key = `${idx}-${item.href}`;
              const active = isActive(pathname, item.href);
              const open = openKey === key;
              const kids = children(item);
              const linkCls = `relative inline-flex h-[72px] items-center px-3 font-heading text-[15px] font-semibold text-white/90 hover:text-white after:absolute after:inset-x-3 after:bottom-5 after:h-0.5 after:bg-royal-sky after:transition-opacity ${
                active ? "after:opacity-100" : "after:opacity-0 hover:after:opacity-100"
              }`;
              if (item.mega || kids.length) {
                const panelId = `nav-panel-${idx}`;
                return (
                  <li key={key} className="relative" onMouseEnter={() => setOpenKey(key)} onMouseLeave={() => setOpenKey(null)}>
                    <div className="flex items-center">
                      <Link href={item.href} className={linkCls} aria-current={active ? "page" : undefined} {...linkProps(item)}>
                        {item.label}
                      </Link>
                      <button
                        type="button"
                        className="-ml-2 inline-flex h-8 w-8 items-center justify-center rounded text-white/90"
                        aria-expanded={open}
                        aria-controls={panelId}
                        aria-label={`Show ${item.label} menu`}
                        onClick={() => setOpenKey(open ? null : key)}
                      >
                        <Icon name="chevronDown" size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} />
                      </button>
                    </div>
                    {item.mega ? (
                      <div id={panelId} hidden={!open} className="absolute left-1/2 top-full w-[720px] -translate-x-1/2 rounded-card border border-line bg-white p-6 shadow-header">
                        <ul className="grid grid-cols-2 gap-x-6 gap-y-1">
                          {services.map((s) => (
                            <li key={s.slug}>
                              <Link href={`/services/${s.slug}`} className="flex items-start gap-3 rounded-btn p-2 text-sm text-ink hover:bg-surface" aria-current={pathname === `/services/${s.slug}` ? "page" : undefined}>
                                <Icon name={s.icon} size={20} className="mt-0.5 shrink-0 text-navy" />
                                <span className="font-medium">{s.title}</span>
                              </Link>
                            </li>
                          ))}
                          {kids.map((c, ci) => (
                            <li key={`k${ci}`}>
                              <Link href={c.href} className="flex items-start gap-3 rounded-btn p-2 text-sm text-ink hover:bg-surface" {...linkProps(c)}>
                                <Icon name="arrowRight" size={18} className="mt-0.5 shrink-0 text-navy" />
                                <span className="font-medium">{c.label}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-4 border-t border-line pt-4">
                          <Link href={item.href} className="text-sm font-semibold text-navy hover:underline">
                            View all {item.label.toLowerCase()} →
                          </Link>
                        </div>
                      </div>
                    ) : (
                      <div id={panelId} hidden={!open} className="absolute left-0 top-full min-w-[260px] rounded-card border border-line bg-white p-2 shadow-header">
                        <ul>
                          {kids.map((c, ci) => (
                            <li key={ci}>
                              <Link href={c.href} className="block rounded-btn px-3 py-2 text-sm font-medium text-ink hover:bg-surface" aria-current={pathname === c.href ? "page" : undefined} {...linkProps(c)}>
                                {c.label}
                              </Link>
                              {children(c).length ? (
                                <ul className="mb-1 ml-3 border-l border-line pl-2">
                                  {children(c).map((g, gi) => (
                                    <li key={gi}>
                                      <Link href={g.href} className="block rounded-btn px-3 py-1.5 text-sm text-ink-muted hover:bg-surface hover:text-ink" {...linkProps(g)}>
                                        {g.label}
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </li>
                );
              }
              return (
                <li key={key}>
                  <Link href={item.href} className={linkCls} aria-current={active ? "page" : undefined} {...linkProps(item)}>
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          {cta.show && cta.label ? (
            <Link href={cta.href || "/quote"} className="hidden h-11 items-center gap-2 rounded-full bg-accent px-6 font-heading font-semibold text-on-accent hover:bg-accent-hover sm:inline-flex">
              {cta.label}
              <Icon name="arrowRight" size={16} />
            </Link>
          ) : null}
          <button
            ref={menuButtonRef}
            type="button"
            className="inline-flex h-12 w-12 items-center justify-center rounded-btn text-white xl:hidden"
            aria-expanded={drawerOpen}
            aria-controls="mobile-drawer"
            aria-label="Open menu"
            onClick={() => setDrawerOpen(true)}
          >
            <Icon name="menu" size={20} />
          </button>
        </div>
      </div>

      {/* Mobile full-screen drawer */}
      <div id="mobile-drawer" ref={drawerRef} role="dialog" aria-modal="true" aria-label="Site menu" hidden={!drawerOpen} className="fixed inset-0 z-50 overflow-y-auto bg-navy-dark text-white xl:hidden">
        <div className="container flex h-[72px] items-center justify-between">
          <span className="font-heading text-lg font-bold">Menu</span>
          <button
            type="button"
            className="inline-flex h-12 w-12 items-center justify-center rounded-btn"
            aria-label="Close menu"
            onClick={() => {
              setDrawerOpen(false);
              menuButtonRef.current?.focus();
            }}
          >
            <Icon name="close" size={20} />
          </button>
        </div>
        <nav aria-label="Mobile" className="container pb-10">
          <ul className="divide-y divide-white/10 border-y border-white/10">
            {mobileNav.map((item, idx) => {
              const key = `m${idx}`;
              const kids = item.mega ? [...services.map((s) => ({ label: s.title, href: `/services/${s.slug}` }) as NavItem), ...children(item)] : children(item);
              if (!kids.length)
                return (
                  <li key={key}>
                    <Link
                      href={item.href}
                      className={`block py-4 font-heading text-xl font-semibold ${isActive(pathname, item.href) ? "text-royal-sky" : ""}`}
                      aria-current={isActive(pathname, item.href) ? "page" : undefined}
                      {...linkProps(item)}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              const open = !!mobileOpen[key];
              return (
                <li key={key}>
                  <div className="flex items-center justify-between">
                    <Link href={item.href} className="block py-4 font-heading text-xl font-semibold" {...linkProps(item)}>
                      {item.label}
                    </Link>
                    <button
                      type="button"
                      className="inline-flex h-12 w-12 items-center justify-center"
                      aria-expanded={open}
                      aria-controls={`mobile-sub-${idx}`}
                      aria-label={`Show ${item.label} menu`}
                      onClick={() => setMobileOpen((m) => ({ ...m, [key]: !open }))}
                    >
                      <Icon name="chevronDown" className={`transition-transform ${open ? "rotate-180" : ""}`} />
                    </button>
                  </div>
                  <ul id={`mobile-sub-${idx}`} hidden={!open} className="pb-4">
                    {kids.map((c, ci) => (
                      <li key={ci}>
                        <Link href={c.href} className="block py-2 pl-4 text-white/85 hover:text-white" {...linkProps(c)}>
                          {c.label}
                        </Link>
                        {children(c).map((g, gi) => (
                          <Link key={gi} href={g.href} className="block py-1.5 pl-8 text-sm text-white/70 hover:text-white" {...linkProps(g)}>
                            {g.label}
                          </Link>
                        ))}
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
          <div className="mt-8 grid gap-3">
            {cta.show && cta.label ? (
              <Link href={cta.href || "/quote"} className="inline-flex h-12 items-center justify-center rounded-full bg-accent font-heading font-semibold text-on-accent">
                {cta.label}
              </Link>
            ) : null}
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-whatsapp font-heading font-semibold text-navy-dark">
              <Icon name="whatsapp" size={20} /> WhatsApp Us
            </a>
            <a href={`tel:${contact.phones[0].tel}`} className="inline-flex h-12 items-center justify-center gap-2 rounded-full border-[1.5px] border-white font-heading font-semibold">
              <Icon name="phone" size={18} /> {contact.phones[0].display}
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { mainNav } from "@/content/navigation";
import { services } from "@/content/services";
import { site } from "@/content/site";
import { contact } from "@/content/contact";
import { whatsappLink } from "@/lib/config";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const megaRef = useRef<HTMLLIElement>(null);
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
    setMegaOpen(false);
  }, [pathname]);

  // Escape closes menus; click outside closes mega menu
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (drawerOpen) {
        setDrawerOpen(false);
        menuButtonRef.current?.focus();
      }
      setMegaOpen(false);
    };
    const onClick = (e: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) setMegaOpen(false);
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

  return (
    <header className={`sticky top-0 z-40 border-b border-white/10 bg-navy-dark text-white transition-shadow ${scrolled ? "shadow-header" : ""}`}>
      <div className="container flex h-[72px] items-center justify-between gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label={`${site.name} — home`}>
          <span className="rounded-btn bg-white p-0.5">
            <Image src={site.logo.src} alt="" width={44} height={44} priority className="h-11 w-11" />
          </span>
          <span className="hidden font-heading leading-tight sm:block">
            <span className="block text-lg font-bold">NEVADA ENGINEERING</span>
            <span className="block text-xs font-medium tracking-wide text-white/70">Services and Supplies Ltd</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((item) => {
              const active = isActive(pathname, item.href);
              const linkCls = `relative inline-flex h-[72px] items-center px-3 font-heading text-[15px] font-semibold text-white/90 hover:text-white after:absolute after:inset-x-3 after:bottom-5 after:h-0.5 after:bg-royal-sky after:transition-opacity ${
                active ? "after:opacity-100" : "after:opacity-0 hover:after:opacity-100"
              }`;
              if ("mega" in item && item.mega) {
                return (
                  <li key={item.href} ref={megaRef} className="relative" onMouseEnter={() => setMegaOpen(true)} onMouseLeave={() => setMegaOpen(false)}>
                    <div className="flex items-center">
                      <Link href={item.href} className={linkCls} aria-current={active ? "page" : undefined}>
                        {item.label}
                      </Link>
                      <button
                        type="button"
                        className="-ml-2 inline-flex h-8 w-8 items-center justify-center rounded text-white/90"
                        aria-expanded={megaOpen}
                        aria-controls="services-mega-menu"
                        aria-label="Show all services"
                        onClick={() => setMegaOpen((v) => !v)}
                      >
                        <Icon name="chevronDown" size={16} className={`transition-transform ${megaOpen ? "rotate-180" : ""}`} />
                      </button>
                    </div>
                    <div
                      id="services-mega-menu"
                      hidden={!megaOpen}
                      className="absolute left-1/2 top-full w-[720px] -translate-x-1/2 rounded-card border border-line bg-white p-6 shadow-header"
                    >
                      <ul className="grid grid-cols-2 gap-x-6 gap-y-1">
                        {services.map((s) => (
                          <li key={s.slug}>
                            <Link
                              href={`/services/${s.slug}`}
                              className="flex items-start gap-3 rounded-btn p-2 text-sm text-ink hover:bg-surface"
                              aria-current={pathname === `/services/${s.slug}` ? "page" : undefined}
                            >
                              <Icon name={s.icon} size={20} className="mt-0.5 shrink-0 text-navy" />
                              <span className="font-medium">{s.title}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-4 border-t border-line pt-4">
                        <Link href="/services" className="text-sm font-semibold text-navy hover:underline">
                          View all services →
                        </Link>
                      </div>
                    </div>
                  </li>
                );
              }
              return (
                <li key={item.href}>
                  <Link href={item.href} className={linkCls} aria-current={active ? "page" : undefined}>
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/quote"
            className="hidden h-11 items-center gap-2 rounded-full bg-accent px-6 font-heading font-semibold text-white hover:bg-accent-hover sm:inline-flex"
          >
            Get a Quote
            <Icon name="arrowRight" size={16} />
          </Link>
          <button
            ref={menuButtonRef}
            type="button"
            className="inline-flex h-12 w-12 items-center justify-center rounded-btn text-white xl:hidden"
            aria-expanded={drawerOpen}
            aria-controls="mobile-drawer"
            aria-label="Open menu"
            onClick={() => setDrawerOpen(true)}
          >
            <Icon name="menu" size={28} />
          </button>
        </div>
      </div>

      {/* Mobile full-screen drawer */}
      <div
        id="mobile-drawer"
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        hidden={!drawerOpen}
        className="fixed inset-0 z-50 overflow-y-auto bg-navy-dark text-white xl:hidden"
      >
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
            <Icon name="close" size={28} />
          </button>
        </div>
        <nav aria-label="Mobile" className="container pb-10">
          <ul className="divide-y divide-white/10 border-y border-white/10">
            {mainNav.map((item) =>
              "mega" in item && item.mega ? (
                <li key={item.href}>
                  <div className="flex items-center justify-between">
                    <Link href={item.href} className="block py-4 font-heading text-xl font-semibold">
                      {item.label}
                    </Link>
                    <button
                      type="button"
                      className="inline-flex h-12 w-12 items-center justify-center"
                      aria-expanded={mobileServicesOpen}
                      aria-controls="mobile-services"
                      aria-label="Show all services"
                      onClick={() => setMobileServicesOpen((v) => !v)}
                    >
                      <Icon name="chevronDown" className={`transition-transform ${mobileServicesOpen ? "rotate-180" : ""}`} />
                    </button>
                  </div>
                  <ul id="mobile-services" hidden={!mobileServicesOpen} className="pb-4">
                    {services.map((s) => (
                      <li key={s.slug}>
                        <Link href={`/services/${s.slug}`} className="block py-2 pl-4 text-white/85 hover:text-white">
                          {s.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`block py-4 font-heading text-xl font-semibold ${isActive(pathname, item.href) ? "text-royal-sky" : ""}`}
                    aria-current={isActive(pathname, item.href) ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
          <div className="mt-8 grid gap-3">
            <Link href="/quote" className="inline-flex h-12 items-center justify-center rounded-full bg-accent font-heading font-semibold text-white">
              Get a Quote
            </Link>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-whatsapp font-heading font-semibold text-navy-dark"
            >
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

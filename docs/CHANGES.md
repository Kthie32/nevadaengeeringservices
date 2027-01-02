# CHANGES — audit defect → fix

| Audit defect (old WordPress site) | How it was fixed |
|---|---|
| WhatsApp CTA linked to a `chatgpt.com` conversation | Every WhatsApp button uses `https://wa.me/<number>?text=<prefilled message>` through `whatsappLink()` in `src/lib/config.ts`. Product and service buttons prefill the item or service name. A floating 56px button appears on all pages. |
| "Get Free Quote" and "Request a Quote" went to `#` | They all go to `/quote`, with context in the query (`/quote?service=<slug>`, `/quote?product=<slug>`), which preselects the matching option in the form. |
| Duplicate "Industrial & Technical Consultancy" card | `src/content/data/services.json` has exactly 10 services, one card each. The old first "consultancy" card (which described installation) is now **Machine Installations and Commissioning**. |
| Wrong "Learn More" targets (Civil Works → Electrical, PPE → Welding, Consultancy → Machine Installation) | Cards build their links from their own slug: `/services/[slug]`. The checker confirms 10 unique slugs. |
| PPE card showed Welding bullets | PPE now has its own bullets (head, eye, hearing and respiratory protection; boots, gloves, coveralls, vests; harnesses). The checker fails the build check if two services share bullets. |
| "Customized Structural and Component Designs" had no home card | Added, with its own page. |
| Placeholder social links (facebook.com, youtube.com ×2, `ftwitter.com`) and unlinked labels on team cards | Icons are rendered only from `src/content/data/social.json`, and only when a URL points to a real profile path. Bare domains are rejected by `isRealProfileUrl()`. All entries are empty for now, so no icons are shown. |
| Footer "Company" links all `#` | They now link to /about, /services, /projects, /team, /products, /news, /contact and /quote. |
| "Life at Agency" footer strip | Removed from the footer on every page. It is replaced by a captioned **"On Site"** gallery on /projects. |
| Stray "X" close buttons and Elementor modal ID text | Removed: no builder markup remains. The only close button is the labelled one in the mobile menu. |
| Builder text "Add a line that tells users how easily they can get in touch with you" | Replaced with a real sentence in `src/content/data/site.json` → `about.closing.text`. |
| Unlabelled "Bweyogeree Kirinya" under the logo | Replaced with a labelled location, "📍 Bweyogerere, Kira – Wakiso", in the top bar, linked to Google Maps. The spelling is unified as **Bweyogerere**. |
| "24/7 Assiatance" contradicted the working hours | Now reads "Fast Response — call or WhatsApp during working hours". A `[CONFIRM 24/7?]` placeholder sits on /about in case they do offer emergency call-outs. |
| "safety googles" | Now "Safety Goggles". |
| Contact page email `@gmial.com` | Email comes from one source (`src/content/data/contact.json`), so the typo can't recur. |
| Conflicting working hours (footer vs Contact page) | One source of truth: Mon–Fri 9:00 AM – 9:00 PM, Sat 9:00 AM – 7:00 PM, Sun closed. The same hours feed the LocalBusiness schema. |
| "Engineering Excellence in Action" used twice | The second one is now **Recent Projects**. |
| Tagline "Reliable Solution" (missing S) | It is "SMART ENGINEERING • RELIABLE SOLUTIONS" everywhere. |
| Unsupported claims ("certified technicians", "top-tier", "ISO-compliant", "OSHA", "absolute integrity", "state-of-the-art") | Removed or reworded to factual statements. The checker fails if any of these phrases appear. Credentials have placeholders on /about. |
| Inconsistent phone formatting | All numbers display as `+256 7XX XXX XXX` and are clickable `tel:` links. |
| Projects page: uncaptioned WhatsApp photos, 2 hot-linked Unsplash images | Captioned project cards with title, scope, client, location and year (placeholders where unknown), filterable by service. No hot-linked images remain. |
| "Contact Us Today", "View Open Positions", "Send Your CV" went to `#` | They go to /contact; "Send Your CV" opens a prefilled email. The fake "open positions" button is removed and a placeholder is shown instead. |
| Heavy, uncompressed images with filenames like `WhatsApp-Image-…jpeg` | Renamed to descriptive kebab-case, converted to WebP (hero 177 KB), and served through `next/image` (AVIF/WebP, responsive sizes, lazy loading). Every image has descriptive alt text. |
| Generic page titles, no meta descriptions | Each page has a unique title (≤60 chars) and meta description (150–160 chars) aimed at local searches, plus full Open Graph and Twitter tags. |
| No structured data | Added `LocalBusiness` on the home page, `Service` on each service page and `BreadcrumbList` on inner pages. |
| No sitemap or robots on the new routes | `src/app/sitemap.ts` and `src/app/robots.ts` added. |
| Copyright linked to `http://` | Plain text now: "© {year} Nevada Engineering Services and Supplies Ltd". |

## Domain ("engeering" misspelling)

- Canonical URLs, the sitemap and Open Graph all come from one value: `NEXT_PUBLIC_SITE_URL`, or `src/content/data/site.json` → `correctDomain`.
- **Go-live plan:**
  1. Register the correctly spelled domain and deploy the site there.
  2. Keep `nevadaengeeringservices.com` and set a **301 redirect of every path** to the same path on the new domain. Use a host-level or DNS-provider redirect, e.g. a Vercel domain redirect or a Cloudflare bulk redirect, so that `https://nevadaengeeringservices.com/:path*` goes to `https://NEW_DOMAIN/:path*`.
  3. Add both domains in Google Search Console and use **Change of Address**.
- Old WordPress URLs are also redirected inside the app (`next.config.mjs`). For example, `/teams` goes to `/team`, `/contact-us` to `/contact`, `/news-updates` to `/news`, and each old service URL to `/services/<same-slug>`. Existing links and rankings carry over.

## Verification

Run `npm run build && npm run check:content`. It scans every pre-rendered page and fails on:
- `href="#"`, chatgpt links, bare social domains and `ftwitter`
- "Agency", "Assiatance", "googles", "gmial", "Bweyogeree", builder text, Elementor IDs and unsupported claims
- missing or over-long titles, meta descriptions outside 150–160 characters, duplicate titles, and missing canonical or OG tags
- any page with more or fewer than one `<h1>`, images without `alt`, and `wa.me` links without prefilled text
- duplicate product descriptions, fewer or more than 10 services, and services that share bullets

## Design refresh (inspiration templates)

- **Palette:** the whole site now uses the royal-blue palette: deep royal `#0A1F6B` for header, footer and dark bands; bright royal `#2563EB` for buttons and highlights; light sky `#7DB4FF` for accents on dark backgrounds. WhatsApp buttons stay green. Buttons are rounded pills site-wide.
- **Home:**
  - Tool-showroom hero with an animated photo slider.
  - Sections inspired by Sysinn (strategy), Leontra (orbit, products), DRC ("Why Choose Us?") and the glass-card "Engineering Excellence in Action".
  - Restored "How It Works" band.
  - Testimonials showcase and circle-portrait team.
- **Pages:**

  | Page | Inspiration |
  |---|---|
  | /services | Leontra poster |
  | /products | Axis Works (category tabs, grouped catalogue) |
  | /projects | Compton poster |
  | /about | SkyStructure |
  | /news | NovaMotion |
  | /contact | Kassapay |
  | /team | Circle portraits |

- **Forms:** contact and quote forms share soft-filled rounded fields. The contact form also captures Company and Subject.
- **Placeholders:** filled with **sample data**, listed in PLACEHOLDERS.md. Review badges are opt-in via `NEXT_PUBLIC_SHOW_PLACEHOLDERS=true`.

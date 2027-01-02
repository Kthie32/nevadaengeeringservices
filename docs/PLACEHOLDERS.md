# Sample data to replace before launch

All placeholders on the site have been filled with **SAMPLE (dummy) data** so the pages look complete during review.
**Replace or remove each item before the site goes live.**

**Where to edit:** use the admin dashboard (`/admin`). Each section in the table below matches a content screen there (Settings, Testimonials & Stats, Projects, Team…). The `src/content/data/*.json` paths are the seed copies. Edit them by hand only when running without Firebase. With Firebase, the live content is in Firestore, and changing the JSON has no effect.
Several are business claims (registration, memberships, statistics, client logos, testimonials), and publishing them unverified would mislead customers.

Review tip: set `NEXT_PUBLIC_SHOW_PLACEHOLDERS=true` in `.env.local` to show orange **"Sample"** badges on the sample testimonials.

## ⚠ Must replace (business claims)

| # | Item | Where to edit | Sample value now on the site |
|---|------|---------------|------------------------------|
| 1 | **Testimonials** (3): real, approved quotes with the client's permission. Set `sample: false` | `src/content/data/testimonials.json` → `testimonials` | 3 quotes from "Client Name" |
| 2 | **Key statistics** | `src/content/data/testimonials.json` → `stats` | 120+ projects · 5+ years · 15+ districts · 25+ team |
| 3 | **Client / partner logos** (with permission) | `src/content/data/testimonials.json` → `clientLogos`, files in `public/images/clients/` | 4 generic "CLIENT ONE…FOUR" logos |
| 4 | **Company registration no.** (URSB) | `src/content/data/site.json` → `registrationNumber` and `about.credentials` | 80020001234567 (footer and About page) |
| 5 | **Credentials**: registration, TIN, memberships, insurance | `src/content/data/site.json` → `about.credentials` | Generic sample text on the About page |
| 6 | **Project details**: client, location and year for each of the 8 projects | `src/content/data/projects.json` | "Private client", sample towns, 2025/2026 |
| 7 | **Director bios** (2–3 sentences each, confirmed by each director) | `src/content/data/team.json` → `bio` | Generic role descriptions |
| 8 | **Vision & values** wording | `src/content/data/site.json` → `about.vision`, `about.values` | Sample vision and 5 values |

## Replace when available

| # | Item | Where to edit | Current value |
|---|------|---------------|---------------|
| 9 | **Street address / plot** | `src/content/data/contact.json` → `location.street` | "Plot 12, Kira Road, Bweyogerere" (sample) |
| 10 | **Office GPS coordinates** (for Google rich results) | `src/content/data/contact.json` → `location.geo` | Approximate Bweyogerere centre |
| 11 | **Product catalogue PDF** | Replace `public/downloads/nevada-product-catalogue.pdf` (or change `src/content/data/site.json` → `catalogueUrl`) | Auto-generated text listing of all products |
| 12 | **News article dates** | `src/content/data/news.json` → `date` | Sample dates (Nov–Dec 2026) |
| 13 | **Wider team roles** (optional: real names and photos) | `src/content/data/site.json` → `about.widerTeam` | 4 generic technician roles |
| 14 | **Correct domain** | `src/content/data/site.json` → `correctDomain` (or env `NEXT_PUBLIC_SITE_URL`) | Falls back to `nevadaengeeringservices.com` |
| 15 | **Professional email** `info@…` and **quotes inbox** | `src/content/data/contact.json` → `email`, `quotesEmail` | Uses `nevadaengineeringservices@gmail.com` |
| 16 | **WhatsApp number**: confirm | `src/content/data/contact.json` → `whatsapp` | `256787827893` (first office line) |
| 17 | **Social media profile URLs** | `src/content/data/social.json` | Empty. Icons appear automatically once real URLs are added. Deliberately **not** filled with dummy links, because fake profile URLs send visitors to pages that don't exist |
| 18 | **24/7 emergency call-outs?** | `src/content/data/site.json` → `about.highlights` | "Fast Response — call or WhatsApp during working hours" |
| 19 | **Bisaso Michael photo**: confirm which is correct | `src/content/data/team.json` | About/Team-page photo |
| 20 | **Civil Construction photo** in "Engineering Excellence in Action" (stock photo from the old site) | `src/content/data/site.json` → `excellence.cards` | Self-hosted Unsplash photo |
| 21 | **Better photography**: real job photos (several current images look stock or AI-generated), plus individual product photos | `public/images/` | Old-site images |
| 22 | **Email sending**: Resend API key and verified sender | `.env.local` → `RESEND_API_KEY`, `MAIL_FROM` | Form submissions are logged to the server console |

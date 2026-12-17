# Sample data to replace before launch

All placeholders on the site have been filled with **SAMPLE (dummy) data** so the pages look complete during review.
Every sample value is marked `// SAMPLE` in the code. **Replace or remove each item before the site goes live.**
Several are business claims (registration, memberships, statistics, client logos, testimonials), and publishing them unverified would mislead customers.

Review tip: set `NEXT_PUBLIC_SHOW_PLACEHOLDERS=true` in `.env.local` to show orange **"Sample"** badges on the sample testimonials.

## ⚠ Must replace (business claims)

| # | Item | Where to edit | Sample value now on the site |
|---|------|---------------|------------------------------|
| 1 | **Testimonials** (3): real, approved quotes with the client's permission. Set `sample: false` | `content/testimonials.ts` → `testimonials` | 3 quotes from "Client Name" |
| 2 | **Key statistics** | `content/testimonials.ts` → `stats` | 120+ projects · 5+ years · 15+ districts · 25+ team |
| 3 | **Client / partner logos** (with permission) | `content/testimonials.ts` → `clientLogos`, files in `public/images/clients/` | 4 generic "CLIENT ONE…FOUR" logos |
| 4 | **Company registration no.** (URSB) | `content/site.ts` → `registrationNumber` and `about.credentials` | 80020001234567 (footer and About page) |
| 5 | **Credentials**: registration, TIN, memberships, insurance | `content/site.ts` → `about.credentials` | Generic sample text on the About page |
| 6 | **Project details**: client, location and year for each of the 8 projects | `content/projects.ts` | "Private client", sample towns, 2025/2026 |
| 7 | **Director bios** (2–3 sentences each, confirmed by each director) | `content/team.ts` → `bio` | Generic role descriptions |
| 8 | **Vision & values** wording | `content/site.ts` → `about.vision`, `about.values` | Sample vision and 5 values |

## Replace when available

| # | Item | Where to edit | Current value |
|---|------|---------------|---------------|
| 9 | **Street address / plot** | `content/contact.ts` → `location.street` | "Plot 12, Kira Road, Bweyogerere" (sample) |
| 10 | **Office GPS coordinates** (for Google rich results) | `content/contact.ts` → `location.geo` | Approximate Bweyogerere centre |
| 11 | **Product catalogue PDF** | Replace `public/downloads/nevada-product-catalogue.pdf` (or change `content/site.ts` → `catalogueUrl`) | Auto-generated text listing of all products. Rebuild with `python scripts/build-catalogue.py` |
| 12 | **News article dates** | `content/news.ts` → `date` | Sample dates (Nov–Dec 2026) |
| 13 | **Wider team roles** (optional: real names and photos) | `content/site.ts` → `about.widerTeam` | 4 generic technician roles |
| 14 | **Correct domain** | `content/site.ts` → `correctDomain` (or env `NEXT_PUBLIC_SITE_URL`) | Falls back to `nevadaengeeringservices.com` |
| 15 | **Professional email** `info@…` and **quotes inbox** | `content/contact.ts` → `email`, `quotesEmail` | Uses `nevadaengineeringservices@gmail.com` |
| 16 | **WhatsApp number**: confirm | `content/contact.ts` → `whatsapp` | `256787827893` (first office line) |
| 17 | **Social media profile URLs** | `content/social.ts` | Empty. Icons appear automatically once real URLs are added. Deliberately **not** filled with dummy links, because fake profile URLs send visitors to pages that don't exist |
| 18 | **24/7 emergency call-outs?** | `content/site.ts` → `about.highlights` | "Fast Response — call or WhatsApp during working hours" |
| 19 | **Bisaso Michael photo**: confirm which is correct | `content/team.ts` | About/Team-page photo |
| 20 | **Civil Construction photo** in "Engineering Excellence in Action" (stock photo from the old site) | `content/site.ts` → `excellence.cards` | Self-hosted Unsplash photo |
| 21 | **Better photography**: real job photos (several current images look stock or AI-generated), plus individual product photos | `public/images/` | Old-site images |
| 22 | **Email sending**: Resend API key and verified sender | `.env.local` → `RESEND_API_KEY`, `MAIL_FROM` | Form submissions are logged to the server console |

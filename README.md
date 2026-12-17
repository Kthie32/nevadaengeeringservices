# Nevada Engineering Services and Supplies Ltd — website

Marketing website for Nevada Engineering Services and Supplies Ltd (Bweyogerere, Kira – Wakiso, Uganda).
**Smart Engineering • Reliable Solutions.**

Built with Next.js 14 (App Router), TypeScript and Tailwind CSS. There is no CMS: all text lives in `/content/*.ts`.

## Quick start

```bash
npm install
cp .env.example .env.local   # optional: site URL, email sending, placeholder visibility
npm run dev                  # http://localhost:3000
```

Production:

```bash
npm run build
npm run check:content        # acceptance checks against the built HTML
npm start
```

> **Windows note:** run commands from the folder's real path casing (for example `C:\Users\USER\Desktop\Jacobo\website`). A mismatched case such as `jacobo` loads React twice and breaks the build.

## Editing content (no coding needed)

| To change… | Edit |
|---|---|
| Company name, tagline, hero, About text, Why Choose Nevada, process steps | `content/site.ts` |
| Phones, WhatsApp, email, address, hours | `content/contact.ts` |
| The 10 services: card text, page copy, FAQs, SEO | `content/services.ts` |
| Products and categories | `content/products.ts` |
| Projects and case studies | `content/projects.ts` |
| Team | `content/team.ts` |
| News posts | `content/news.ts` |
| Testimonials, client logos, statistics | `content/testimonials.ts` |
| Social media links | `content/social.ts` (leave empty to hide an icon) |
| Menu and footer links | `content/navigation.ts` |

Images live in `public/images/`. Use descriptive kebab-case filenames, WebP format, and keep files under 200 KB where possible.

Anything still missing is listed in **[PLACEHOLDERS.md](./PLACEHOLDERS.md)**. The audit fixes are mapped in **[CHANGES.md](./CHANGES.md)**.

## Forms

The `/quote` form (with photo and drawing upload, up to 10 MB) and the `/contact` form submit through server actions in `app/actions.ts`. They validate on both the client and the server.
- If `RESEND_API_KEY` and `MAIL_FROM` are set, submissions are emailed through [Resend](https://resend.com).
- Otherwise they are logged to the server console.

## Deployment

The site needs a Node.js host because of the form server actions. Vercel is recommended (free tier is fine): import the GitHub repo and set the environment variables from `.env.example`. See CHANGES.md → *Domain* for the redirect from the misspelled domain.

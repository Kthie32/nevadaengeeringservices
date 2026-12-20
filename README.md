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

## Admin dashboard (`/admin`)

Edit the website in your browser at **`/admin`** (for example `http://localhost:3000/admin`) — no coding needed.

- **Log in** with the email in `ADMIN_EMAIL` and the password in `ADMIN_PASSWORD` (8+ characters). Locally they live in `.env.local` (never committed). On the live host, set them under the host's environment variables (Vercel → Project → Settings → Environment Variables). The dashboard stays locked until the password is set. Sessions last 12 hours; **Log out** is in the sidebar.
- **Content:** Services, Products, Projects, News & Updates, Team, Testimonials & Stats, Contact Details, Social Media and Site Text.
- **Appearance → Menus:** the header menu and the footer's Company links. Rename, reorder, add or remove links; tick *Show the Services dropdown* on the item that should open the services list. Link fields suggest every page on the site.
- **Media Library:** every image under `public/images`, showing where each is used. Search, filter by folder, upload several images at once (they go to `public/images/uploads`), copy an image's address, and delete images that nothing uses (images in use are protected). In any image field, **Choose from library** reuses an existing image instead of uploading it again.
- **Editing:** open an item to edit it; use ↑ ↓ to reorder, ⧉ to duplicate, ✕ to delete and **Add new** to add. Images have **Choose from library** and **Upload new image** buttons (JPG/PNG/WebP, max 5 MB — under 500 KB is best). SEO fields show a live character count. Nothing changes until you press **Save changes**; **Discard** undoes everything since the last save.
- **Safety checks on save:** every slug (web address) must be unique and written like `steel-gate-fabrication`; every link must be a site page (`/about`) or a full `https://` address; the overall structure of each section cannot be broken.
- **New uploads show immediately**, even before the next rebuild (served by `app/images/uploads/[...path]/route.ts`).

**Where saves go**

| Running… | A save… | The website shows it… |
|---|---|---|
| `npm run dev` on your computer | writes `content/data/*.json` | immediately (refresh the page) |
| `npm run build` + `npm start` on your computer/server | writes `content/data/*.json` | after the next `npm run build` |
| Live on Vercel, with `GITHUB_TOKEN` + `GITHUB_REPO` set | commits the change to GitHub | after Vercel's automatic rebuild (≈1–2 min) |
| Live on Vercel, without GitHub settings | is blocked with an explanation (Vercel's disk is read-only) | — |

**Turning on live editing (Vercel):** create a GitHub *fine-grained personal access token* with **Contents: Read and write** on this repository only (GitHub → Settings → Developer settings → Personal access tokens), then add to Vercel's environment variables: `ADMIN_PASSWORD`, `GITHUB_TOKEN`, `GITHUB_REPO` (e.g. `Kthie32/nevadaengeeringservices`) and `GITHUB_BRANCH` (the branch Vercel deploys, e.g. `main`). Redeploy once. See `.env.example`.

### CMS (Firebase) — how the website is managed

With `FIREBASE_SERVICE_ACCOUNT` set, **all content is stored in Firestore and changes go live within seconds — no rebuild.** The JSON files in `content/data/` are the seed/backup copy (run `npm run firebase:import` once to copy them into Firestore; it never overwrites data that is already there).

| Area | Where | What it does |
|---|---|---|
| **Pages** | Website structure → Pages | Built-in pages (Home, About, Services…) **and** your own pages. Every page = sections you can add, edit, restyle, reorder, hide or remove. Built-in pages keep their hand-built blocks (shown as “built-in”), which can be hidden, moved and restyled; their text is edited in the matching content screen. Statuses: Draft · Published · Unpublished · Archived. **Save draft** never affects visitors; **Publish** makes it live; **Preview** shows the draft as visitors would see it (admins only); **History** restores an earlier version into the draft. Parent pages set the address (e.g. `/about/our-history`) and breadcrumbs — **menus are separate**. |
| **Section design** | Page editor → select a section → Design | Typography (font, size, weight, style, case, spacing, line height, alignment), colours (headings, text, links, borders, cards), background (solid, gradient, image with position/size/parallax, video, overlay), layout (height, width, spacing, alignment, columns, image side, corners), buttons (colours, hover, border, shape, size, position), animation (fade/slide/zoom/reveal, duration, delay, stagger, hover effect), responsive (hide per device, phone alignment). Only approved presets and validated HEX colours — no free CSS/HTML. Reduced-motion users see no animations. |
| **Template library** | Website structure → Template library | 22 page templates (landing, about, mission & vision, history, services listing/detail, projects listing/case study, news, article, team, team profile, gallery, contact, quote/enquiry, info, FAQ, testimonials, legal/policy, careers), 16 styled section templates, 9 form templates. Save any page or section as your own template from the editor. |
| **Menus & navigation** | Website structure → Menus & navigation | Header (with dropdowns up to 3 levels and the action button), mobile, footer, footer-bottom, top-bar and custom menus. Drag to reorder, indent to nest, hide items, open in new tab, add pages or external links. Removing an item never deletes a page. |
| **Forms** | Website structure → Forms | Fields, labels, required rules, “one of these required”, options, button text, success message, notification email. The Contact page form and any **Form** section use these settings; the server re-validates every submission. Submissions → Messages. |
| **Media Library** | Website structure → Media Library | Images, documents (PDF/Word/Excel/PowerPoint) and videos (MP4/WebM); folders, search, alt text, title, replace-in-place, usage, delete-when-unused. File type + content checks, SVG script blocking, duplicate detection. Uses **Firebase Storage** automatically once it is enabled (Firebase console → Storage → Get started, Blaze plan); until then files are stored on the site server. |
| **Branding & identity** | Design → Branding & identity | Logo, footer logo, favicon, home-screen icon, name, tagline, 15 brand colours (design tokens used across the whole site), heading/body fonts, live preview, undo/redo, reset. |
| **Content** | Content → … | Products, Projects (each now has its own page `/projects/<slug>`), Services, News, Testimonials & Stats, Team (profiles at `/team/<slug>`), FAQs (`/faq`), Gallery (`/gallery`), Announcement bar. Every save is versioned — **History** in the save bar restores an earlier version. |

**Security:** the existing login and roles are kept. Every admin screen and every save checks the signed-in person's role on the server (hiding sidebar links is only a convenience). Firestore and Storage are used only by the server (`firebase-admin`); `firestore.rules` / `storage.rules` deny all direct browser access (the live project already has the deny-all Firestore rule).

## Editing content by hand (optional)

All content the dashboard edits is stored as JSON in **`content/data/`**; the matching `content/*.ts` files hold only the types and helpers. You can edit the JSON directly if you prefer:

| To change… | Edit |
|---|---|
| Company name, tagline, hero, About text, Why Choose Nevada, process steps | `content/data/site.json` |
| Phones, WhatsApp, email, address, hours | `content/data/contact.json` |
| Services: card text, page copy, offerings, FAQs, SEO | `content/data/services.json` |
| Products and categories | `content/data/products.json` |
| Projects and case studies | `content/data/projects.json` |
| Team | `content/data/team.json` |
| News posts | `content/data/news.json` |
| Testimonials, client logos, statistics | `content/data/testimonials.json` |
| Social media links | `content/data/social.json` (leave empty to hide an icon) |
| Menu and footer links | `content/navigation.ts` (code, not in the dashboard) |

Images live in `public/images/`. Use descriptive kebab-case filenames, WebP format, and keep files under 200 KB where possible.

Anything still missing is listed in **[PLACEHOLDERS.md](./PLACEHOLDERS.md)**. The audit fixes are mapped in **[CHANGES.md](./CHANGES.md)**.

## Forms

The `/quote` form (with photo and drawing upload, up to 10 MB) and the `/contact` form submit through server actions in `app/actions.ts`. They validate on both the client and the server.
- If `RESEND_API_KEY` and `MAIL_FROM` are set, submissions are emailed through [Resend](https://resend.com).
- Otherwise they are logged to the server console.

## Deployment

The site needs a Node.js host because of the form server actions. Vercel is recommended (free tier is fine): import the GitHub repo and set the environment variables from `.env.example`. See CHANGES.md → *Domain* for the redirect from the misspelled domain.

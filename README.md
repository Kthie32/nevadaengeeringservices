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

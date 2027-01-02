# Nevada Engineering Services and Supplies Ltd — website

Website and content dashboard for Nevada Engineering Services and Supplies Ltd (Bweyogerere, Kira – Wakiso, Uganda).
**Smart Engineering • Reliable Solutions.**

One Next.js 14 app (App Router, TypeScript, Tailwind CSS) holds three parts:

- **the public website**;
- **an admin CMS at `/admin`**: pages, sections, menus, forms, media, branding, users and roles, with version history;
- **the backend**: server actions and route handlers, using Firebase (Firestore and Storage) through `firebase-admin`.

It deploys to **Vercel as a single project**.

## Quick start

```bash
npm ci
cp .env.example .env.local   # set ADMIN_PASSWORD at least; Firebase is optional locally
npm run dev                  # http://localhost:3000   ·   admin: http://localhost:3000/admin
```

Without Firebase, admin edits are saved to `src/content/data/*.json` on your computer.

> **Windows note:** run commands from the folder's real path casing. A mismatch (e.g. `desktop` vs `Desktop`) loads React twice and breaks the build.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / serve it |
| `npm run verify` | Typecheck + lint + build + content acceptance checks |
| `npm run check:content` | Acceptance checks on the built HTML (SEO, links, typos, headings…) |
| `npm run firebase:import` | Copies `src/content/data` (and local private data) into Firestore, never overwriting existing data |
| `npm run firebase:storage-setup` | One-time Firebase Storage setup: CORS for direct uploads, cleanup of `tmp/` |

## Documentation

- **[docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md)**: Vercel and Firebase setup, environment variables, checklist, troubleshooting
- **[docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)**: folder map, how content flows, storage modes, uploads, security
- **[docs/PLACEHOLDERS.md](./docs/PLACEHOLDERS.md)**: sample data to replace before launch
- **[docs/CHANGES.md](./docs/CHANGES.md)**: fixes from the old WordPress site audit, and the domain plan

## Project layout (short)

```
src/app/(site)      public pages             src/server/actions   all server actions
src/app/admin       CMS dashboard            src/server/…         server-only backend (Firebase, auth, media)
src/components      UI components            src/lib              client-safe shared code
src/content         typed content + seed JSON
firebase/           Firestore/Storage rules  scripts/             maintenance scripts
```

## Using the admin

- **Log in** at `/admin` with `ADMIN_EMAIL` / `ADMIN_PASSWORD`, or with an account created under *Teams → Users*. Sessions last 12 hours.
- **Content:** Services, Products, Projects, News, Team, Testimonials & Stats, FAQs, Gallery and the Announcement bar. Every save is versioned; **History** restores an earlier version.
- **Website structure:** Pages (draft, publish, preview), Template library, Menus & navigation, Forms, Media Library and Redirects.
- **Settings:** General, Branding & identity (logo, favicon, colours, fonts), Business details, Social links, and more.
- **Safety checks on save:** slugs must be unique kebab-case, links must be real (`/about` or `https://…`), and the structure can't be broken. Every action checks the user's role on the server.

## Forms

The `/quote` form, the `/contact` form and any form built in the admin submit through server actions in `src/server/actions/public-forms.ts`. They validate in the browser and again on the server. Submissions are saved to *Messages* / *Quote requests* and emailed through [Resend](https://resend.com) when `RESEND_API_KEY` and `MAIL_FROM` are set. Attachments are limited to **4 MB in total** (Vercel's request limit).

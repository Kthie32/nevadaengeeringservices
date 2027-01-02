# Architecture

The website, the admin CMS and the backend are **one Next.js 14 app** (App Router, TypeScript, Tailwind CSS). The backend consists of server actions and route handlers inside the app, so everything deploys as **one Vercel project**: one domain and one set of environment variables, with no CORS between frontend and API.

## Folder map

```
src/
├─ app/                      Routes only. URLs come from folder names; (groups) don't appear in URLs.
│  ├─ layout.tsx             Document shell: <html>/<body>, brand design tokens, fonts, metadata
│  ├─ (site)/                The public website
│  │  ├─ layout.tsx          Announcement bar, top bar, header, <main>, footer, floating contact button
│  │  ├─ not-found.tsx       Styled 404 page
│  │  ├─ page.tsx, about/, services/, products/, projects/, news/, team/, faq/, gallery/, contact/, quote/
│  │  └─ [...path]/          Pages built in Admin → Pages (and live admin redirects for unknown URLs)
│  ├─ admin/                 The CMS dashboard (/admin), with its own dark layout
│  ├─ api/preview/           Draft-mode preview on/off (admins only)
│  ├─ images/uploads/, files/uploads/   Serve uploads made after the last deploy
│  └─ robots.ts, sitemap.ts
├─ components/               React components, grouped by area (admin, cms, forms, home, layout, shared…)
├─ content/                  Typed content accessors (site.ts, services.ts…) and data/*.json, the seed copy
├─ lib/                      Client-safe shared code: config, seo, theme, uploads (limits), admin/ catalogues, cms/ page builder
├─ server/                   SERVER-ONLY backend (every module starts with `import "server-only"`)
│  ├─ actions/               Every "use server" entry point (forms, auth, content, media, cms, data, people, branding)
│  ├─ auth/                  Sessions (edge-safe, also used by middleware), guards, users/roles/permissions, activity log
│  ├─ content/               Content repository (store.ts), Firestore datasets + versions, live loading, redirects
│  ├─ firebase/              firebase-admin app, Storage bucket resolution, private lists + counters
│  ├─ media/                 Media Library: site files, Firebase Storage, direct uploads, serving uploads
│  ├─ github.ts              GitHub contents API client (fallback storage)
│  └─ email.ts               Resend email sending
└─ middleware.ts             Admin login gate + admin-managed redirects (edge)
firebase/                    Firestore/Storage security rules, indexes, Storage CORS template (deployed via firebase.json)
scripts/                     check-content, firebase-import, firebase-storage-setup, vercel-ignore-build
docs/                        This file, DEPLOYMENT.md, CHANGES.md (audit fixes), PLACEHOLDERS.md (sample data)
public/                      Static files (images, catalogue PDF)
```

**Rules that keep it clean:**

- `src/server/**` must never be imported by a client component. The two allowed exceptions are server actions (`src/server/actions/*`, which Next.js turns into RPC calls) and `import type`.
- Every server action checks the session (`requireAdmin`) **and** the role's permission (`requirePermission`) on the server. Hiding a button in the UI is only a convenience.
- Every admin page calls `requireView(...)` before it loads any data.
- Anything the browser also needs (upload limits, roles catalogue, page-builder types) lives in `src/lib/`.

## How content flows

**Reading (public site).** `ensureContent()` (`server/content/live.ts`) runs first in the root layout, the site layout, `generateMetadata`, the sitemap and the form actions. With Firebase configured, it loads every published dataset from Firestore (`site_content/{name}`) through `unstable_cache` with the tag `content`. It then calls `setContent()`, which updates the exported `let` bindings in `src/content/*.ts`, so pages keep plain imports such as `import { services } from "@/content/services"`. Without Firebase, the bundled JSON in `src/content/data` is used.

**Saving (admin).** An admin action calls `writeContent(name, data)` (`server/content/store.ts`). In Firebase mode, this writes the dataset plus a version document (the last 40 versions are kept, for History and Restore) and calls `revalidateTag("content")`. The next page view then shows the change, with no rebuild.

### Storage modes

| Mode | When | Content saves go to | Shown on the live site |
|---|---|---|---|
| `firebase` | `FIREBASE_SERVICE_ACCOUNT` is set | Firestore | within seconds |
| `github` | no Firebase; `GITHUB_TOKEN` + `GITHUB_REPO` are set | a commit to `src/content/data/*.json` | after Vercel's rebuild (≈1–2 min) |
| `local` | your own computer or server | the JSON files on disk | immediately with `npm run dev`; after a rebuild with `npm start` |
| `readonly` | Vercel/Netlify with neither | saving is disabled with a clear message | — |

When a dataset can't be found where its mode looks, `readContent` falls back to the copy bundled at build time (`src/content/data/index.ts`). Static imports are always inside the serverless bundle, so the site never depends on files being readable from disk on Vercel.

**Private data** (messages, quote requests, users, activity) is personal data. It is stored in Firestore, or locally in git-ignored JSON files, and is **never** committed or bundled. Every record is one Firestore document, so a form submission or an activity entry is a single write. Quote references (`NES-0001`…) come from an atomic counter (`counters/quotes`), so a number is never reused.

### Firestore collections

| Collection | Contents |
|---|---|
| `site_content/{dataset}` | `{ json, version, updatedAt, updatedBy }`, plus a `versions/{n}` sub-collection |
| `messages`, `quotes`, `users`, `activity` | one document per record; `_pos` keeps the list order |
| `counters/{key}` | `{ value }`, the next quote reference |

All queries order by a single field, which Firestore indexes automatically, so `firebase/firestore.indexes.json` is empty. The security rules deny all browser access: only the server (firebase-admin) reads and writes.

## Media Library and uploads

Vercel rejects request bodies over **4.5 MB**, so large files never pass through the server:

```
browser ──beginUpload()──▶ server: checks login, permission, type, size → signed PUT URL for tmp/<id> (10 min)
browser ──PUT file───────▶ Firebase Storage (bucket CORS allows it; size range enforced)
browser ──finishUpload()─▶ server: checks real size, type and magic bytes (and scripts in SVGs), removes duplicates,
                           copies to public/uploads/<name> with a download token, deletes tmp/, saves details
```

- If Firebase Storage isn't enabled, `beginUpload` answers `mode: "server"`. The browser then sends the file to `uploadMedia`/`uploadImage`, which is limited to 4 MB on Vercel, and the file is saved to GitHub or to disk. The client side of this is `src/components/admin/uploadClient.ts`.
- Built-in site images (`public/images`, outside `uploads/`) are listed as *in use* and can't be deleted. Uploaded files can be deleted only when no content uses them.
- The quote and contact forms send attachments through the server, so they are capped at **4 MB in total**.

## Security

- `middleware.ts` sends every `/admin` request without a valid signed session cookie to `/admin/login`. Admin responses are `noindex` and `no-store`.
- Sessions are HMAC-signed tokens (`server/auth/session.ts`, Web Crypto, edge-safe). Users' passwords are hashed with PBKDF2-SHA256.
- `next.config.mjs` adds `nosniff`, `Referrer-Policy`, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy` and HSTS to every response.
- Forms re-validate every field on the server and use a honeypot field against bots.

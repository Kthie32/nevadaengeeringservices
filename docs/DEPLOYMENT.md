# Deploying to Vercel (with Firebase)

The whole app (the website, the `/admin` CMS and its backend) is **one Vercel project**. Firebase provides the database (Firestore) and, optionally, file storage. Do steps 1–5 once. After that, every push to `main` deploys automatically.

You need Node.js 20.9 or later, the repository cloned, and `npm ci` run.

## 1. Firebase project and database

1. Open the [Firebase console](https://console.firebase.google.com) and create a project, or open the existing one.
2. Go to **Build → Firestore Database → Create database**, choose **Native mode** and a location near your visitors. You can't change the location later.
3. Go to **Project settings → Service accounts → Generate new private key**. A JSON file downloads. Treat it like a password: never commit it, never email it.
4. Turn that file into one line for the environment variable:
   ```bash
   node -e "console.log(JSON.stringify(require('./path/to/key.json')))"
   ```

## 2. Local `.env.local`

```bash
cp .env.example .env.local
```

Fill in at least `FIREBASE_SERVICE_ACCOUNT` (the one-line JSON), `ADMIN_PASSWORD`, `ADMIN_SECRET` and `NEXT_PUBLIC_SITE_URL`. `.env.example` explains every variable.

Copy the current content into Firestore. This runs once and never overwrites data that is already there:

```bash
npm run firebase:import
```

## 3. Security rules

The rules in `firebase/` deny all direct browser access, because only the server talks to Firebase. Deploy them:

```bash
npx firebase-tools login
npx firebase-tools deploy --only firestore --project <your-project-id>
```

You can also paste `firebase/firestore.rules` into **Firestore Database → Rules** in the console.

## 4. Firebase Storage (recommended, for uploads over 4 MB)

Without Storage, Media Library uploads are stored on the website, and Vercel limits them to **4 MB each**. With Storage, uploads go straight from the browser to Storage, up to 5 MB for images, 15 MB for documents and 40 MB for videos.

1. Go to **Build → Storage → Get started**. This needs the pay-as-you-go **Blaze** plan, which has a free allowance. Since February 2026, projects on the free Spark plan can't use Storage at all. Without Blaze, keep Storage off and use the GitHub fallback (step 5).
2. Deploy the Storage rules:
   ```bash
   npx firebase-tools deploy --only storage --project <your-project-id>
   ```
3. Allow browser uploads (CORS) and set up automatic clean-up of abandoned uploads. Run this with `NEXT_PUBLIC_SITE_URL` set in `.env.local`:
   ```bash
   npm run firebase:storage-setup
   # Extra origins, e.g. a preview URL:
   npm run firebase:storage-setup -- --origin https://your-project.vercel.app
   ```
   The script prints the bucket it found. If it can't find one, set `FIREBASE_STORAGE_BUCKET` to the name shown in the Storage page, for example `my-project.appspot.com`.

## 5. Vercel project

1. Go to [vercel.com/new](https://vercel.com/new) and import the GitHub repository. The framework is detected as **Next.js**. Leave Root Directory as the repository root.
2. Under **Settings → Environment Variables**, add the following for **Production**, and for **Preview** if you use preview deployments:

   | Variable | Required | Notes |
   |---|---|---|
   | `NEXT_PUBLIC_SITE_URL` | yes | e.g. `https://www.example.com`, no trailing slash |
   | `ADMIN_EMAIL` | recommended | Owner login email |
   | `ADMIN_PASSWORD` | yes | 8+ characters; the admin stays locked without it |
   | `ADMIN_SECRET` | yes | long random string (`openssl rand -hex 32`) |
   | `FIREBASE_SERVICE_ACCOUNT` | yes | the one-line JSON from step 1 |
   | `FIREBASE_STORAGE_BUCKET` | no | only if auto-detection fails |
   | `RESEND_API_KEY`, `MAIL_FROM` | recommended | email notifications for form submissions |
   | `GITHUB_TOKEN`, `GITHUB_REPO`, `GITHUB_BRANCH` | no | fallback: stores uploads in the repo while Storage is off |

3. Under **Settings → Functions → Function Region**, choose the region closest to your Firestore location. Every page view talks to Firestore, so this saves time on each request.
4. Deploy, or redeploy after you change variables, because variables apply to new deployments only.

`vercel.json` pins the install and build commands. It also skips rebuilds for commits that only **add** Media Library uploads to the repository (GitHub fallback mode), because those files are served from GitHub until the next deploy.

## 6. Check the live site

- [ ] `/admin` shows the login page and you can sign in.
- [ ] The green banner says **"Live editing is on (Firebase)"**.
- [ ] **Overview → Connections** shows the Firebase project you expect, and Firestore says **Connected**.
- [ ] Edit something small and save. It appears on the website within seconds.
- [ ] Media Library: upload an image. With Storage, the note under the button says "uploaded straight to Firebase Storage".
- [ ] Submit the quote form. It appears in **Quote requests**, with an email if Resend is set.
- [ ] `/sitemap.xml` and `/robots.txt` use your real domain.

## Domain

Add the domain under **Vercel → Settings → Domains**. For the plan to move from the misspelled `nevadaengeeringservices.com` to the correct domain, with 301 redirects of every path and Search Console's Change of Address, see [CHANGES.md → Domain](./CHANGES.md#domain-engeering-misspelling).

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| Admin banner: "Saving is turned off on this server" | `FIREBASE_SERVICE_ACCOUNT` is missing or wasn't applied. Add it and **redeploy**. |
| Vercel logs: `FIREBASE_SERVICE_ACCOUNT is not valid JSON` | The value was pasted across several lines or with extra quotes. Use the one-line command in step 1. |
| Media Library says Firebase Storage is not enabled, though it is | The bucket has a non-default name. Set `FIREBASE_STORAGE_BUCKET`. |
| Upload fails with "couldn't reach Firebase Storage" | Bucket CORS doesn't allow this site's address. Re-run `npm run firebase:storage-setup` (add `--origin` for extra domains). |
| "Files can be up to 4 MB on this server" | Storage isn't enabled (step 4). Smaller files still upload. |
| Quote form: "Attachments must be 4 MB or less" | Expected. Vercel limits requests to 4.5 MB. Customers can send larger files by WhatsApp or email. |
| Not sure which Firebase project the site uses | Sign in and open **Overview → Connections**: it shows the project ID, the service account and whether Firestore answers. Or, in Vercel → Settings → Environment Variables, look for `project_id` in `FIREBASE_SERVICE_ACCOUNT`. |
| Login works locally but not on Vercel | `ADMIN_PASSWORD` is not set for that environment (Production or Preview), or the deployment predates it. |

import Link from "next/link";

/**
 * Last-resort 404 (outside the website chrome). Visitors normally see (site)/not-found.tsx instead: the
 * (site)/[...path] catch-all handles every unknown address and also applies admin-managed redirects.
 */
export const metadata = { title: { absolute: "Page Not Found | Nevada Engineering" }, robots: { index: false } };

export default function RootNotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="heading-eyebrow">Error 404</p>
      <h1 className="heading-page text-royal-ink">Page not found</h1>
      <Link href="/" className="rounded-full bg-accent px-6 py-3 font-semibold text-on-accent">
        Go to Home
      </Link>
    </main>
  );
}

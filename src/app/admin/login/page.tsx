import Image from "next/image";
import { LoginForm } from "@/components/admin/LoginForm";
import { adminConfigured, adminEmailRequired } from "@/server/auth/session";
import { site } from "@/content/site";

export default function LoginPage({ searchParams }: { searchParams: { next?: string } }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-ad-bg px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Image src={site.logo.src} alt="" width={56} height={56} className="h-14 w-14 rounded-xl bg-white/90 p-1" />
        </div>
        <div className="rounded-2xl border border-ad-border bg-ad-panel p-8 shadow-2xl sm:p-10">
          <h1 className="text-center font-heading text-2xl font-bold text-white">Welcome back</h1>
          <p className="mt-1 text-center text-sm text-ad-muted">Sign in to manage the website</p>
          {adminConfigured() ? (
            <LoginForm next={searchParams.next ?? "/admin"} askEmail={adminEmailRequired()} />
          ) : (
            <div className="mt-6 rounded-xl bg-amber-500/10 p-4 text-sm text-amber-300 ring-1 ring-amber-500/30">
              <p className="font-semibold">The admin password has not been set up.</p>
              <p className="mt-1">
                Add <code className="font-mono">ADMIN_PASSWORD</code> (at least 8 characters) to the environment variables — in <code className="font-mono">.env.local</code> on your
                computer, or in your host&apos;s settings (e.g. Vercel → Settings → Environment Variables) — then restart the site.
              </p>
            </div>
          )}
        </div>
        <p className="mt-6 text-center text-sm text-ad-muted">For authorised Nevada Engineering staff only.</p>
      </div>
    </main>
  );
}

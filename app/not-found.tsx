import { headers } from "next/headers";
import { permanentRedirect, redirect } from "next/navigation";
import { ButtonPrimary, ButtonSecondary, Section } from "@/components/ui";
import { matchRedirect } from "@/lib/redirects";
import { ensureContent } from "@/lib/liveContent";

export const metadata = { title: { absolute: "Page Not Found | Nevada Engineering" }, robots: { index: false } };

export default async function NotFound() {
  await ensureContent();
  // Apply any admin-managed redirect for this path (read live, so new ones work without a rebuild).
  const pathname = headers().get("x-pathname") ?? "";
  const hit = await matchRedirect(pathname);
  if (hit) {
    if (hit.permanent) permanentRedirect(hit.to);
    redirect(hit.to);
  }

  return (
    <Section>
      <div className="mx-auto max-w-prose py-10 text-center">
        <p className="heading-eyebrow">Error 404</p>
        <h1 className="heading-page mt-3 text-royal-ink">Page not found</h1>
        <p className="mt-4 text-lg text-ink-muted">The page you are looking for may have moved. Try one of these instead:</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <ButtonPrimary href="/">Go to Home</ButtonPrimary>
          <ButtonSecondary href="/services">Our Services</ButtonSecondary>
          <ButtonSecondary href="/contact">Contact Us</ButtonSecondary>
        </div>
      </div>
    </Section>
  );
}

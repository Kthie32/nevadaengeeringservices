import { ButtonPrimary, ButtonSecondary, Section } from "@/components/shared/ui";

export const metadata = { title: { absolute: "Page Not Found | Nevada Engineering" }, robots: { index: false } };

/**
 * The website's 404 page (inside the header and footer). Keep it free of request-time APIs such as
 * headers() or cookies(): Next.js renders it alongside the layout, so they would make every page
 * dynamic. Live admin redirects for unknown addresses are applied by the pages themselves
 * (server/content/redirects.ts → notFoundOrRedirect).
 */
export default function NotFound() {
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

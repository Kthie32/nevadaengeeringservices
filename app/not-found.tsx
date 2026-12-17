import { ButtonPrimary, ButtonSecondary, Section } from "@/components/ui";

export const metadata = { title: { absolute: "Page Not Found | Nevada Engineering" }, robots: { index: false } };

export default function NotFound() {
  return (
    <Section>
      <div className="mx-auto max-w-prose py-16 text-center">
        <p className="font-heading text-eyebrow font-semibold uppercase text-accent">Error 404</p>
        <h1 className="mt-3 font-heading text-h1-mobile font-bold uppercase text-navy lg:text-h1">Page not found</h1>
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

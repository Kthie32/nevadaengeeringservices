import { ContactDetails } from "@/components/ContactDetails";
import { QuoteForm } from "@/components/forms/QuoteForm";
import { PageHero } from "@/components/sections";
import { Section } from "@/components/ui";
import { getProduct, products } from "@/content/products";
import { getService, services } from "@/content/services";
import { pageMetadata } from "@/lib/seo";
import { ensureContent } from "@/lib/liveContent";
import { SystemPage } from "@/components/cms/SystemPage";

export const metadata = pageMetadata({
  title: "Request a Free Quote | Nevada Engineering Uganda",
  description:
    "Request a free quote from Nevada Engineering for fabrication, solar, HVAC, installation, maintenance, industrial spares or PPE. Upload photos or drawings too.",
  path: "/quote",
});

type Props = { searchParams: { service?: string; product?: string } };

export default async function QuotePage({ searchParams }: Props) {
  await ensureContent();
  return <SystemPage pageKey="quote" blocks={{ body: <Body searchParams={searchParams} /> }} />;
}

/** The built-in page content (one block in the admin page layout). */
function Body({ searchParams }: Props) {
  const service = searchParams.service ? getService(searchParams.service) : undefined;
  const product = searchParams.product ? getProduct(searchParams.product) : undefined;
  const defaultSubject = service ? `service:${service.slug}` : product ? `product:${product.slug}` : "";
  const subjectName = service?.title ?? product?.name;

  return (
    <>
      <PageHero
        crumbs={[{ name: "Request a Quote", path: "/quote" }]}
        eyebrow="Free Quotation"
        title="Request a Quote"
        intro={
          subjectName
            ? `Tell us about your ${subjectName} requirements and our team will prepare a quotation.`
            : "Tell us what you need and our team will prepare a quotation. Fields marked * are required."
        }
      />
      <Section labelledBy="quote-form-heading">
        <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:gap-10">
          <div>
            <h2 id="quote-form-heading" className="mb-8 font-heading text-4xl md:text-5xl xl:text-6xl font-bold text-navy leading-[1.1]">
              Project Details
            </h2>
            <QuoteForm
              defaultSubject={defaultSubject}
              serviceOptions={services.map((s) => ({ value: `service:${s.slug}`, label: s.title }))}
              productOptions={products.map((p) => ({ value: `product:${p.slug}`, label: p.name }))}
            />
          </div>
          <aside aria-labelledby="quote-contact-heading" className="h-fit rounded-[24px] bg-surface p-7 ring-1 ring-royal/10 lg:sticky lg:top-24">
            <h2 id="quote-contact-heading" className="mb-6 font-heading text-3xl md:text-4xl font-bold text-royal-ink leading-[1.1]">
              Prefer to talk?
            </h2>
            <ContactDetails showHours={false} waMessage={subjectName ? `Hello Nevada Engineering, I would like a quote for: ${subjectName}.` : undefined} />
          </aside>
        </div>
      </Section>
    </>
  );
}

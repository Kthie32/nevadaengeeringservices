import { SystemPage } from "@/components/cms/SystemPage";
import { JsonLd } from "@/components/shared/JsonLd";
import { CtaBand, Faq, PageHero } from "@/components/shared/sections";
import { faqIntro, faqs } from "@/content/faq";
import { ensureContent } from "@/server/content/live";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  await ensureContent();
  return pageMetadata({
    title: "FAQs | Nevada Engineering Uganda",
    description: "Answers to common questions about Nevada Engineering's engineering services, industrial supplies, PPE, solar, HVAC and maintenance work across Uganda.",
    path: "/faq",
  });
}

export default async function FaqPage() {
  await ensureContent();
  return <SystemPage pageKey="faq" blocks={{ body: <Body /> }} />;
}

/** The built-in FAQ list (one block in the admin page layout). */
function Body() {
  const cats = Array.from(new Set(faqs.map((f) => f.category || "General")));
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <>
      <JsonLd data={ld} />
      <PageHero crumbs={[{ name: "FAQs", path: "/faq" }]} eyebrow="Help centre" title="Frequently asked questions" intro={faqIntro} />
      <section className="bg-surface py-16 lg:py-20">
        <div className="container max-w-4xl space-y-10">
          {cats.map((c) => (
            <div key={c}>
              {cats.length > 1 ? <h2 className="heading-sub mb-4 text-royal-ink">{c}</h2> : null}
              <Faq items={faqs.filter((f) => (f.category || "General") === c)} />
            </div>
          ))}
          {!faqs.length ? <p className="text-ink-muted">No questions have been added yet.</p> : null}
        </div>
      </section>
      <CtaBand />
    </>
  );
}

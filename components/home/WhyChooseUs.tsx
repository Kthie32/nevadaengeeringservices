import Link from "next/link";
import { Icon } from "@/components/Icon";
import { services } from "@/content/services";
import { site } from "@/content/site";

/**
 * "WHY CHOOSE US?" — infographic layout (from the DRC Infotech inspiration image), in the home
 * page's navy + orange palette. Original-site content: the six "Why Choose Nevada?" reasons.
 *
 * Layout: big heading → 3 reasons left / question-mark visual centre / 3 reasons right, joined by
 * dotted connectors → closing line → navy pill band of services.
 * (Contact row intentionally omitted — contact details live in the top bar, footer and WhatsApp button.)
 */

type Item = (typeof site.whyChoose.items)[number];

/** Title with the last word highlighted, e.g. "Practical Problem-*Solving*". */
function SplitTitle({ title }: { title: string }) {
  const words = title.split(" ");
  const last = words.pop();
  return (
    <>
      {words.join(" ")} <span className="text-accent-text">{last}</span>
    </>
  );
}

function Reason({ item, side }: { item: Item; side: "left" | "right" }) {
  const connector = (
    <span aria-hidden="true" className={`hidden flex-1 items-center lg:flex ${side === "left" ? "" : "flex-row-reverse"}`}>
      <span className="h-0 flex-1 border-t-2 border-dotted border-navy/35" />
      <span className="h-2 w-2 shrink-0 rounded-full bg-navy" />
    </span>
  );
  return (
    <li className="flex items-center gap-4">
      {side === "right" ? connector : null}
      <div className="flex items-center gap-4">
        <span className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white text-navy shadow-[0_8px_24px_rgba(18,49,95,0.14)] ring-1 ring-navy/5">
          <Icon name={item.icon} size={28} />
        </span>
        <div className="max-w-[210px]">
          <h3 className="font-heading text-[19px] font-bold uppercase leading-tight text-navy-dark">
            <SplitTitle title={item.title} />
          </h3>
          <p className="mt-1 text-sm text-ink-muted">{item.short}</p>
        </div>
      </div>
      {side === "left" ? connector : null}
    </li>
  );
}

function QuestionVisual() {
  return (
    <div aria-hidden="true" className="relative mx-auto aspect-square w-full max-w-[300px] sm:max-w-[360px]">
      {/* soft glow disc */}
      <div className="absolute inset-[6%] rounded-full bg-[radial-gradient(circle_at_50%_40%,#ffffff_0%,#E8EFF8_60%,#dfe8f5_100%)] shadow-[inset_0_0_40px_rgba(18,49,95,0.08)]" />
      {/* platform rings */}
      <div className="absolute bottom-[4%] left-1/2 h-[12%] w-[78%] -translate-x-1/2 rounded-[50%] border border-navy/15 bg-white/60" />
      <div className="absolute bottom-[7%] left-1/2 h-[7%] w-[54%] -translate-x-1/2 rounded-[50%] bg-navy/10 blur-[2px]" />
      {/* question mark */}
      <span className="absolute inset-0 flex items-center justify-center pb-[8%] font-heading text-[230px] font-bold leading-none sm:text-[280px]">
        <span className="bg-gradient-to-b from-navy via-navy to-navy-dark bg-clip-text text-transparent drop-shadow-[0_14px_18px_rgba(11,31,61,0.35)]">?</span>
      </span>
      {/* engineering cue: orange gear + wrench on the platform */}
      <span className="absolute bottom-[12%] left-[20%] inline-flex h-14 w-14 items-center justify-center rounded-full bg-accent text-white shadow-card">
        <Icon name="gear" size={30} />
      </span>
      <span className="absolute bottom-[14%] right-[20%] inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-navy shadow-card ring-1 ring-navy/10">
        <Icon name="wrench" size={22} />
      </span>
    </div>
  );
}

export function WhyChooseUs() {
  const items = site.whyChoose.items;
  const left = items.slice(0, 3);
  const right = items.slice(3);
  const dots = { backgroundImage: "radial-gradient(#12315F 1.2px, transparent 1.2px)", backgroundSize: "12px 12px" };

  return (
    <section aria-labelledby="why-heading" className="relative isolate overflow-hidden border-y border-line bg-gradient-to-b from-[#F7F9FD] via-white to-[#F7F9FD] py-16 lg:py-24">
      {/* soft corner glows + dot grids */}
      <div aria-hidden="true" className="absolute -left-40 -top-40 -z-10 h-96 w-96 rounded-full bg-mist blur-3xl" />
      <div aria-hidden="true" className="absolute -bottom-40 -right-40 -z-10 h-96 w-96 rounded-full bg-mist blur-3xl" />
      <div aria-hidden="true" className="absolute left-8 top-10 -z-10 hidden h-16 w-24 opacity-30 lg:block" style={dots} />
      <div aria-hidden="true" className="absolute bottom-10 right-8 -z-10 hidden h-16 w-24 opacity-30 lg:block" style={dots} />

      <div className="container">
        {/* Heading */}
        <div className="text-center">
          <h2 id="why-heading" className="font-heading text-[40px] font-bold uppercase leading-none tracking-tight text-navy-dark sm:text-[56px]">
            Why <span className="text-accent-text">Choose</span> Us?
          </h2>
          <span aria-hidden="true" className="mx-auto mt-5 block h-1.5 w-20 rounded-full bg-accent" />
        </div>

        {/* Reasons around the visual */}
        <div className="mt-12 grid items-center gap-10 lg:mt-16 lg:grid-cols-[1fr_360px_1fr] lg:gap-0">
          <div className="lg:order-2">
            <QuestionVisual />
          </div>
          <ul className="grid gap-8 sm:grid-cols-2 lg:order-1 lg:grid-cols-1 lg:gap-14">
            {left.map((item) => (
              <Reason key={item.title} item={item} side="left" />
            ))}
          </ul>
          <ul className="grid gap-8 sm:grid-cols-2 lg:order-3 lg:grid-cols-1 lg:gap-14">
            {right.map((item) => (
              <Reason key={item.title} item={item} side="right" />
            ))}
          </ul>
        </div>

        {/* Closing line */}
        <div className="mt-12 text-center">
          <p className="text-xl text-ink sm:text-2xl">{site.whyChoose.closing.lead}</p>
          <p className="mt-1 font-heading text-[28px] font-bold leading-tight text-navy-dark sm:text-[34px]">
            {site.whyChoose.closing.strong} <span className="text-accent-text">{site.whyChoose.closing.highlight}</span>
          </p>
          <span aria-hidden="true" className="mx-auto mt-4 block h-1 w-12 rounded-full bg-accent" />
        </div>

        {/* Services pill band */}
        <nav aria-label="Our services" className="mt-12 rounded-[32px] bg-gradient-to-r from-navy-dark via-navy to-navy-dark px-4 py-5 shadow-header sm:px-6">
          <ul className="grid grid-cols-2 gap-y-2 sm:grid-cols-3 lg:grid-cols-5">
            {services.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/services/${s.slug}`}
                  className="flex h-full items-center gap-3 rounded-2xl px-3 py-2 text-sm leading-tight text-white/90 hover:bg-white/10 hover:text-white"
                >
                  <Icon name={s.icon} size={24} className="shrink-0 text-royal-sky" />
                  {s.shortTitle}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}

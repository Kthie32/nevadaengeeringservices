import Image from "next/image";
import { Icon } from "@/components/Icon";
import { Placeholder } from "@/components/Placeholder";
import { Reveal } from "@/components/Reveal";
import { clientLogos, stats, testimonials, type Testimonial } from "@/content/testimonials";
import { isPlaceholder, SHOW_PLACEHOLDERS } from "@/lib/config";

/**
 * "WHAT OUR CLIENTS SAY" — royal-blue testimonial showcase: three cards (centre card featured in a
 * blue gradient), star rating, big quote disc, initials avatar, service tag; client-logo + key-figure
 * strip underneath. Data lives in content/testimonials.ts (currently SAMPLE data, badged as such).
 */

function Stars({ n, onDark }: { n: number; onDark: boolean }) {
  return (
    <span className="flex gap-0.5" role="img" aria-label={`Rated ${n} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 20" className={`h-4 w-4 ${i < n ? (onDark ? "text-[#FFD166]" : "text-[#F5B301]") : onDark ? "text-white/25" : "text-royal/15"}`} aria-hidden="true">
          <path fill="currentColor" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z" />
        </svg>
      ))}
    </span>
  );
}

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

function Card({ t, featured, index }: { t: Testimonial; featured: boolean; index: number }) {
  return (
    <figure
      data-anim
      className={`relative flex h-full animate-fade-up flex-col rounded-[24px] p-7 transition-transform duration-300 hover:-translate-y-1 ${
        featured
          ? "bg-gradient-to-br from-royal-bright via-royal to-royal-deep text-white shadow-[0_24px_50px_rgba(31,69,196,0.45)] lg:-translate-y-5 lg:hover:-translate-y-6"
          : "border border-royal/10 bg-white text-ink shadow-[0_14px_36px_rgba(10,31,107,0.10)]"
      }`}
      style={{ animationDelay: `${0.1 + index * 0.12}s` }}
    >
      {t.sample && SHOW_PLACEHOLDERS ? (
        <span className="absolute right-5 top-5 rounded-full border border-dashed border-[#F7931E] bg-[#F7931E]/10 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-[#F7931E]">
          Sample
        </span>
      ) : null}

      <div className="flex items-center gap-4">
        <span
          className={`inline-flex h-14 w-14 items-center justify-center rounded-full ${
            featured ? "bg-white/15 ring-1 ring-white/30" : "bg-gradient-to-br from-royal-light via-royal-bright to-royal-dark text-white shadow-[0_10px_22px_rgba(37,99,235,0.4)]"
          }`}
        >
          <Icon name="quote" size={26} />
        </span>
        <Stars n={t.rating} onDark={featured} />
      </div>

      <blockquote className={`mt-6 flex-1 text-[17px] leading-relaxed ${featured ? "text-white/95" : "text-ink"}`}>&ldquo;{t.quote}&rdquo;</blockquote>

      <figcaption className={`mt-7 flex items-center gap-4 border-t pt-5 ${featured ? "border-white/20" : "border-royal/10"}`}>
        <span
          aria-hidden="true"
          className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-heading text-lg font-bold ${
            featured ? "bg-white text-royal" : "bg-royal-tint text-royal ring-2 ring-white"
          }`}
        >
          {initials(t.name)}
        </span>
        <span className="min-w-0 flex-1">
          <span className={`block font-heading text-lg font-bold leading-tight ${featured ? "text-white" : "text-royal-ink"}`}>{t.name}</span>
          <span className={`block text-sm ${featured ? "text-white/80" : "text-ink-muted"}`}>
            {t.role}, {t.company}
          </span>
        </span>
      </figcaption>
      <span
        className={`mt-4 inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
          featured ? "bg-white/15 text-white" : "bg-royal-tint text-royal"
        }`}
      >
        <Icon name="check" size={14} /> {t.service}
      </span>
    </figure>
  );
}

export function TestimonialsShowcase() {
  const showTrust = SHOW_PLACEHOLDERS || clientLogos.length > 0 || stats.some((s) => !isPlaceholder(s.value));
  if (testimonials.length === 0 && !showTrust) return null;

  return (
    <section aria-labelledby="trust-heading" className="relative isolate overflow-hidden bg-gradient-to-b from-[#EEF3FD] via-[#F4F7FE] to-white py-10 lg:py-14">
      {/* decor */}
      <Icon name="quote" size={360} aria-hidden="true" className="absolute -left-16 -top-10 -z-10 text-royal/[0.05]" />
      <div aria-hidden="true" className="absolute -right-32 top-1/3 -z-10 h-80 w-80 rounded-full bg-royal-bright/10 blur-3xl" />

      <Reveal className="container">
        <div className="mx-auto max-w-2xl text-center">
          <p data-anim className="flex animate-fade-up items-center justify-center gap-3 font-heading text-eyebrow font-semibold uppercase text-royal-bright">
            <span aria-hidden="true" className="h-px w-10 bg-royal-bright" /> Testimonials <span aria-hidden="true" className="h-px w-10 bg-royal-bright" />
          </p>
          <h2 id="trust-heading" data-anim className="mt-3 animate-fade-up font-heading text-4xl md:text-5xl xl:text-6xl font-bold leading-tight text-royal-ink" style={{ animationDelay: "0.05s" }}>
            What Our <span className="text-royal-bright">Clients</span> Say
          </h2>
          <p data-anim className="mt-3 animate-fade-up text-lg text-ink-muted" style={{ animationDelay: "0.1s" }}>
            Feedback from the businesses, institutions and development partners we work with across Uganda.
          </p>
        </div>

        {testimonials.length > 0 ? (
          <div className="mt-8 grid items-stretch gap-6 md:grid-cols-3">
            {testimonials.slice(0, 3).map((t, i) => (
              <Card key={i} t={t} featured={i === 1} index={i} />
            ))}
          </div>
        ) : null}

        {showTrust ? (
          <div data-anim className="mt-8 grid animate-fade-up gap-8 rounded-[24px] border border-royal/10 bg-white/80 p-6 shadow-[0_12px_30px_rgba(10,31,107,0.06)] backdrop-blur lg:grid-cols-[1fr_1.2fr] lg:items-center lg:p-8" style={{ animationDelay: "0.3s" }}>
            <div>
              <p className="mb-3 font-heading text-sm font-bold uppercase tracking-wider text-royal-ink">Trusted by</p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {clientLogos.length > 0
                  ? clientLogos.map((l) => (
                      <div key={l.name} className="relative h-12">
                        <Image src={l.src} alt={`${l.name} logo`} fill sizes="160px" className="object-contain grayscale transition hover:grayscale-0" />
                      </div>
                    ))
                  : [1, 2, 3, 4].map((n) => <Placeholder key={n} label="CLIENT LOGO" className="min-h-14 text-xs" />)}
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:border-l lg:border-royal/10 lg:pl-8">
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col-reverse text-center">
                  <dt className="mt-1 text-xs uppercase tracking-wide text-ink-muted">{s.label}</dt>
                  <dd className="font-heading text-3xl font-bold text-royal">
                    {isPlaceholder(s.value) ? <Placeholder inline label="NUMBER" className="px-2 py-0 text-xs" /> : s.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}
      </Reveal>
    </section>
  );
}

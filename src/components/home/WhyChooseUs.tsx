import Link from "next/link";
import { Icon } from "@/components/shared/Icon";
import { contact } from "@/content/contact";
import { services } from "@/content/services";
import { site } from "@/content/site";
import { PUBLIC_EMAIL } from "@/lib/config";

/**
 * "WHY CHOOSE US?" — built to the DRC-style infographic, in Nevada's navy + gold:
 * big two-tone heading with underline bar → 3 reasons left / 3 right (round icon, two-tone caps
 * title, short line, dashed connector with dot) around a 3-D question mark with a thinking figure on
 * a glowing disc → two-line closing → rounded navy services band with dividers → email | phone row.
 */

type Item = (typeof site.whyChoose.items)[number];

/** "Practical Problem-Solving" → navy "PRACTICAL" + gold "PROBLEM-SOLVING" (last word coloured). */
function TwoTone({ title }: { title: string }) {
  const words = title.split(" ");
  const last = words.pop();
  return (
    <>
      {words.length ? <span className="block">{words.join(" ")}</span> : null}
      <span className="block text-accent-hover">{last}</span>
    </>
  );
}

/** Dashed connector with a dot at the reason's end, angled toward the centre. */
function Connector({ side, row }: { side: "left" | "right"; row: number }) {
  // y at the reason end (a) and at the centre end (b): top row slopes down, bottom row slopes up.
  const [a, b] = row === 0 ? [6, 34] : row === 2 ? [34, 6] : [20, 20];
  const [x1, x2] = side === "left" ? [4, 84] : [84, 4];
  return (
    <svg aria-hidden="true" viewBox="0 0 88 40" className="hidden h-10 w-[88px] shrink-0 lg:block">
      <line x1={x1} y1={a} x2={x2} y2={b} style={{ stroke: "rgb(var(--c-royal))" }} strokeOpacity=".55" strokeWidth="1.5" strokeDasharray="3 4" />
      <circle cx={x1} cy={a} r="3.5" style={{ fill: "rgb(var(--c-royal))" }} />
    </svg>
  );
}

function Reason({ item, side, row }: { item: Item; side: "left" | "right"; row: number }) {
  return (
    <li className={`group flex items-center gap-3 ${side === "left" ? "lg:justify-end" : ""}`}>
      {side === "right" ? <Connector side="right" row={row} /> : null}
      <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-royal shadow-[0_10px_26px_rgba(12,37,88,0.14)] ring-1 ring-royal/5 transition-colors group-hover:bg-royal group-hover:text-white">
        <Icon name={item.icon} size={20} />
      </span>
      <div className="max-w-[200px]">
        <h3 className="font-heading text-[15px] font-extrabold uppercase leading-tight tracking-wide text-royal-ink">
          <TwoTone title={item.title} />
        </h3>
        <p className="mt-1 text-[13px] leading-snug text-ink-muted">{item.short}</p>
      </div>
      {side === "left" ? <Connector side="left" row={row} /> : null}
    </li>
  );
}

/** 3-D question mark with a white "thinking" figure leaning on it, on a glowing disc and platform. */
function QuestionVisual() {
  return (
    <div aria-hidden="true" className="relative mx-auto aspect-[10/11] w-full max-w-[280px] lg:max-w-[340px]">
      {/* glowing disc */}
      <div className="absolute inset-x-[4%] top-[4%] aspect-square rounded-full bg-[radial-gradient(circle_at_50%_45%,#ffffff_0%,rgb(var(--c-mist))_62%,rgb(var(--c-royal-tint))_100%)] shadow-[inset_0_0_50px_rgba(12,37,88,0.06)]" />
      {/* platform rings */}
      <div className="absolute bottom-[2%] left-1/2 h-[13%] w-[92%] -translate-x-1/2 rounded-[50%] border border-royal/10 bg-white/50" />
      <div className="absolute bottom-[5%] left-1/2 h-[8%] w-[66%] -translate-x-1/2 rounded-[50%] border border-royal/10 bg-white/70 shadow-[0_8px_20px_rgba(12,37,88,0.10)]" />

      <svg viewBox="0 0 340 374" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="qm" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style={{ stopColor: "rgb(var(--c-royal-light))" }} />
            <stop offset=".5" style={{ stopColor: "rgb(var(--c-royal))" }} />
            <stop offset="1" style={{ stopColor: "rgb(var(--c-royal-deep))" }} />
          </linearGradient>
          <radialGradient id="skin" cx=".35" cy=".3" r=".9">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset=".6" stopColor="#ECEFF5" />
            <stop offset="1" stopColor="#C9D0DE" />
          </radialGradient>
          <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="10" stdDeviation="9" floodColor="#0C2558" floodOpacity=".28" />
          </filter>
        </defs>

        {/* question mark: darker extrusion + gradient face */}
        <g filter="url(#soft)">
          <g transform="translate(9 7)" style={{ fill: "rgb(var(--c-royal-deep))" }}>
            <path d="M150 112c0-44 34-72 80-72 48 0 82 28 82 70 0 34-20 52-44 68-20 13-28 22-28 44v12h-58v-16c0-36 14-52 40-70 18-12 26-22 26-38 0-18-12-30-32-30-22 0-34 14-36 36Z" />
            <circle cx="211" cy="292" r="30" />
          </g>
          <g fill="url(#qm)">
            <path d="M150 112c0-44 34-72 80-72 48 0 82 28 82 70 0 34-20 52-44 68-20 13-28 22-28 44v12h-58v-16c0-36 14-52 40-70 18-12 26-22 26-38 0-18-12-30-32-30-22 0-34 14-36 36Z" />
            <circle cx="211" cy="292" r="30" />
          </g>
          <path d="M166 104c4-30 28-50 62-50" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="6" strokeLinecap="round" />
        </g>

        {/* thinking figure (mannequin), leaning on the question mark */}
        <g filter="url(#soft)" strokeLinecap="round" strokeLinejoin="round" fill="none">
          {/* legs (crossed) — outline then fill */}
          <path d="M104 236 L120 296 L100 352" stroke="#C9D0DE" strokeWidth="27" />
          <path d="M126 236 L100 296 L124 352" stroke="#C9D0DE" strokeWidth="27" />
          <path d="M104 236 L120 296 L100 352" stroke="url(#skin)" strokeWidth="24" />
          <path d="M126 236 L100 296 L124 352" stroke="url(#skin)" strokeWidth="24" />
          <ellipse cx="96" cy="356" rx="17" ry="7" fill="url(#skin)" />
          <ellipse cx="130" cy="356" rx="17" ry="7" fill="url(#skin)" />
          {/* torso */}
          <path d="M88 128c0-10 8-16 27-16s29 6 29 16l-6 70c-1 22-6 40-23 40s-24-18-25-40Z" fill="url(#skin)" stroke="#C9D0DE" strokeWidth="1.5" />
          {/* supporting arm across the chest */}
          <path d="M92 134 L98 182 L136 176" stroke="#C9D0DE" strokeWidth="18" />
          <path d="M92 134 L98 182 L136 176" stroke="url(#skin)" strokeWidth="15" />
          {/* thinking arm: elbow on the other hand, fist at the chin */}
          <path d="M140 134 L140 178 L124 104" stroke="#C9D0DE" strokeWidth="18" />
          <path d="M140 134 L140 178 L124 104" stroke="url(#skin)" strokeWidth="15" />
          {/* neck + head */}
          <path d="M116 112v-12" stroke="url(#skin)" strokeWidth="14" />
          <ellipse cx="114" cy="72" rx="28" ry="32" fill="url(#skin)" stroke="#C9D0DE" strokeWidth="1.5" />
          <circle cx="124" cy="104" r="9" fill="url(#skin)" stroke="#C9D0DE" strokeWidth="1.2" />
        </g>
      </svg>
    </div>
  );
}

export function WhyChooseUs() {
  const items = site.whyChoose.items;
  const left = items.slice(0, 3);
  const right = items.slice(3, 6);
  const dots = { backgroundImage: "radial-gradient(rgb(var(--c-royal-light) / 0.55) 1.6px, transparent 1.8px)", backgroundSize: "14px 14px" };
  const phone = contact.phones[0];
  const { closing } = site.whyChoose;

  return (
    <section aria-labelledby="why-heading" className="relative isolate overflow-hidden bg-gradient-to-b from-mist via-white to-mist py-16 lg:py-20">
      {/* soft corner glows + dot grids */}
      <div aria-hidden="true" className="absolute -left-32 -top-32 -z-10 h-80 w-80 rounded-full bg-royal-light/25 blur-3xl" />
      <div aria-hidden="true" className="absolute -right-32 -top-24 -z-10 h-72 w-72 rounded-full bg-royal-tint blur-3xl" />
      <div aria-hidden="true" className="absolute -bottom-32 -left-24 -z-10 h-72 w-72 rounded-full bg-royal-tint blur-3xl" />
      <div aria-hidden="true" className="absolute -bottom-32 -right-32 -z-10 h-80 w-80 rounded-full bg-royal-light/25 blur-3xl" />
      <div aria-hidden="true" className="absolute left-8 top-10 -z-10 hidden h-14 w-20 lg:block" style={dots} />
      <div aria-hidden="true" className="absolute bottom-10 right-8 -z-10 hidden h-14 w-20 lg:block" style={dots} />

      <div className="container">
        {/* Heading */}
        <div className="text-center">
          <p className="heading-eyebrow">{site.whyChoose.eyebrow}</p>
          <h2 id="why-heading" className="heading-section text-royal-ink">Why Choose Us?</h2>
        </div>

        {/* Reasons around the visual */}
        <div className="mt-8 grid items-center gap-8 lg:grid-cols-[1fr_340px_1fr] lg:gap-2">
          <div className="lg:order-2">
            <QuestionVisual />
          </div>
          <ul className="grid gap-6 sm:grid-cols-2 lg:order-1 lg:grid-cols-1 lg:gap-9">
            {left.map((item, i) => (
              <Reason key={item.title} item={item} side="left" row={i} />
            ))}
          </ul>
          <ul className="grid gap-6 sm:grid-cols-2 lg:order-3 lg:grid-cols-1 lg:gap-9">
            {right.map((item, i) => (
              <Reason key={item.title} item={item} side="right" row={i} />
            ))}
          </ul>
        </div>

        {/* Closing */}
        <div className="mt-8 text-center">
          <p className="text-body-lg text-ink sm:text-[20px]">{closing.lead}</p>
          <p className="mt-1 font-heading text-[24px] font-extrabold leading-tight text-royal-ink sm:text-[30px]">
            {closing.strong} <span className="text-accent-hover">{closing.highlight}</span>
          </p>
        </div>

        {/* Services band */}
        <nav aria-label="Our services" className="mt-8 rounded-[28px] bg-gradient-to-r from-royal-deep via-royal to-royal-deep px-3 py-3 shadow-[0_16px_36px_rgba(12,37,88,0.28)] sm:px-5 lg:rounded-full">
          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
            {services.map((s) => (
              <li key={s.slug} className="lg:border-l lg:border-white/20 lg:[&:nth-child(5n+1)]:border-l-0">
                <Link href={`/services/${s.slug}`} className="flex h-full items-center gap-2.5 rounded-xl px-3 py-2 text-[12px] leading-tight text-white/90 transition-colors hover:bg-white/10 hover:text-white">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/40">
                    <Icon name={s.icon} size={16} />
                  </span>
                  {s.shortTitle}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Contact row */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-body-md text-ink">
          <a href={`mailto:${PUBLIC_EMAIL}`} className="inline-flex items-center gap-2.5 hover:text-royal hover:underline">
            <Icon name="mail" size={20} className="text-royal-ink" /> {PUBLIC_EMAIL}
          </a>
          <span aria-hidden="true" className="hidden h-6 w-px bg-ink/30 sm:block" />
          {phone ? (
            <a href={`tel:${phone.tel}`} className="inline-flex items-center gap-2.5 hover:text-royal hover:underline">
              <Icon name="phone" size={20} className="text-royal-ink" /> {phone.display}
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}

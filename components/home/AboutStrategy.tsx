import Link from "next/link";
import { Icon } from "@/components/Icon";
import { site } from "@/content/site";

/**
 * "ENGINEERING SOLUTIONS THAT KEEP YOUR BUSINESS MOVING" — layout from the Sysinn "Strategy isn't just
 * the plan." inspiration image: light blue-white canvas; left = a large royal-blue gear (in place of the
 * chess king) standing on stacked white cubes with blue icons, a glow disc and a dashed arrow path;
 * right = three-weight headline, line-with-dot divider, blue pill callout, two-tone icon list.
 */

/** Solid gear outline (10 teeth) as an SVG polygon, centred at 100,100. */
function gearPoints(teeth = 10, outer = 96, inner = 78) {
  const pts: string[] = [];
  const step = 360 / teeth;
  for (let k = 0; k < teeth; k++) {
    const a = k * step;
    [
      [a - step * 0.3, inner],
      [a - step * 0.17, outer],
      [a + step * 0.17, outer],
      [a + step * 0.3, inner],
    ].forEach(([deg, r]) => {
      const rad = ((deg - 90) * Math.PI) / 180;
      pts.push(`${(100 + r * Math.cos(rad)).toFixed(1)},${(100 + r * Math.sin(rad)).toFixed(1)}`);
    });
  }
  return pts.join(" ");
}

function Cube({ icon, className, blue = false }: { icon?: string; className: string; blue?: boolean }) {
  return (
    <div
      className={`absolute flex items-center justify-center rounded-lg ${
        blue
          ? "bg-gradient-to-br from-royal-light via-royal-bright to-royal-dark shadow-[10px_14px_28px_rgba(10,31,107,0.30)]"
          : "border border-white bg-gradient-to-br from-white via-[#F6F8FC] to-[#DFE6F2] shadow-[10px_14px_28px_rgba(10,31,107,0.16)]"
      } ${className}`}
    >
      {/* top face highlight */}
      <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-[14%] rounded-t-lg ${blue ? "bg-white/15" : "bg-white"}`} />
      {icon ? <Icon name={icon} size={48} className="relative h-[46%] w-[46%] text-royal-bright" strokeWidth={2.2} /> : null}
    </div>
  );
}

function Visual() {
  return (
    <div aria-hidden="true" className="relative mx-auto aspect-[10/10] w-full max-w-[440px]">
      {/* glow disc + rings */}
      <div className="absolute left-[-8%] top-[22%] aspect-square w-[78%] rounded-full bg-[radial-gradient(circle,#DCE8FC_0%,#C9DBF8_55%,#E8F0FD_100%)]" />
      <div className="absolute left-[-14%] top-[16%] aspect-square w-[90%] rounded-full border-[18px] border-[#E3ECFC]" />

      {/* dashed path with arrow */}
      <svg viewBox="0 0 520 572" className="absolute inset-0 h-full w-full">
        <defs>
          <marker id="arrowhead" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 10 5 0 10 3 5Z" fill="#2563EB" />
          </marker>
        </defs>
        <path d="M60 420 C10 330 30 250 120 230 S300 260 340 200 400 120 420 100" fill="none" stroke="#2563EB" strokeWidth="2" strokeDasharray="6 7" markerEnd="url(#arrowhead)" opacity=".8" />
        <circle cx="45" cy="318" r="5" fill="#2563EB" />
        <circle cx="300" cy="248" r="4" fill="#2563EB" />
      </svg>

      {/* stacked cubes */}
      <Cube blue className="left-[6%] top-[60%] h-[17%] w-[20%]" />
      <Cube icon="users" className="left-[2%] top-[72%] h-[24%] w-[30%]" />
      <Cube icon="wrench" className="left-[20%] top-[44%] h-[24%] w-[30%]" />
      <Cube icon="factory" className="left-[50%] top-[52%] h-[22%] w-[26%]" />
      <Cube icon="consult" className="left-[30%] top-[66%] h-[30%] w-[28%]" />
      <Cube icon="box" className="left-[58%] top-[72%] h-[24%] w-[30%]" />

      {/* the "king": a large royal-blue gear standing on the top cube */}
      <svg viewBox="0 0 200 230" className="absolute left-[14%] top-[2%] w-[42%] drop-shadow-[0_18px_22px_rgba(10,31,107,0.35)]">
        <defs>
          <linearGradient id="gearGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3A6BF0" />
            <stop offset=".55" stopColor="#1F45C4" />
            <stop offset="1" stopColor="#0E2A8C" />
          </linearGradient>
        </defs>
        {/* stem + base so the gear "stands" like the chess piece */}
        <path d="M80 170h40l8 34H72Z" fill="url(#gearGrad)" />
        <rect x="58" y="200" width="84" height="22" rx="8" fill="url(#gearGrad)" />
        <polygon points={gearPoints()} fill="url(#gearGrad)" />
        <circle cx="100" cy="100" r="44" fill="#ffffff" opacity=".14" />
        <circle cx="100" cy="100" r="30" fill="#F4F7FE" />
        <circle cx="100" cy="100" r="30" fill="none" stroke="#0E2A8C" strokeOpacity=".25" strokeWidth="4" />
      </svg>
    </div>
  );
}

export function AboutStrategy() {
  const a = site.aboutIntro;
  const dots = { backgroundImage: "radial-gradient(#BFD3F6 3px, transparent 3.2px)", backgroundSize: "18px 18px" };

  return (
    <section aria-labelledby="about-heading" className="relative isolate overflow-hidden bg-gradient-to-br from-[#F8FAFF] via-[#F1F6FE] to-[#E4EEFC] py-10 lg:py-14">
      {/* decorative dots (top-left) + faint hex lines (bottom-right) */}
      <div aria-hidden="true" className="absolute left-0 top-10 -z-10 h-56 w-28 opacity-70 [mask-image:linear-gradient(to_right,black,transparent)]" style={dots} />
      <svg aria-hidden="true" viewBox="0 0 300 300" className="absolute -bottom-10 -right-10 -z-10 hidden w-80 text-royal/10 lg:block">
        <g fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M150 20l104 60v120l-104 60L46 200V80Z" />
          <path d="M150 80l52 30v60l-52 30-52-30v-60Z" />
          <path d="M150 20v60M254 80l-52 30M254 200l-52-30M150 260v-60M46 200l52-30M46 80l52 30" />
        </g>
      </svg>

      <div className="container grid items-center gap-8 lg:grid-cols-2 lg:gap-10">
        {/* Visual */}
        <div className="order-2 lg:order-1">
          <Visual />
          <Link
            href="/about"
            className="mt-3 inline-flex h-12 items-center gap-2 rounded-xl border-[1.5px] border-royal/40 bg-white/70 px-5 font-semibold text-royal-ink backdrop-blur hover:border-royal-bright hover:text-royal-bright"
          >
            <Icon name="arrowRight" size={18} className="text-royal-bright" /> About Nevada Engineering
          </Link>
        </div>

        {/* Text */}
        <div className="order-1 lg:order-2">
          <p className="mb-4 font-heading text-eyebrow font-semibold uppercase text-royal-bright">{a.eyebrow}</p>
          <h2 id="about-heading" className="font-body font-bold tracking-tight text-[#2B2F38]">
            <span className="block text-[44px] leading-[1.05] sm:text-[56px]">Engineering</span>
            <span className="mt-1 block text-[26px] font-semibold leading-tight sm:text-[34px]">solutions that keep</span>
            <span className="mt-1 block text-[38px] leading-[1.05] text-royal-bright sm:text-[48px]">your business moving.</span>
          </h2>

          {/* line with dot */}
          <span aria-hidden="true" className="mt-4 flex w-56 items-center">
            <span className="h-[3px] flex-1 rounded-full bg-royal-bright" />
            <span className="mx-1 h-2.5 w-2.5 rounded-full bg-royal-bright" />
            <span className="h-[2px] flex-1 rounded-full bg-royal-bright/40" />
          </span>

          <p className="mt-4 max-w-lg text-ink-muted">{a.copy}</p>

          {/* pill callout */}
          <div className="mt-5 flex max-w-lg items-center rounded-full bg-white shadow-[0_14px_32px_rgba(10,31,107,0.12)] ring-1 ring-royal/10">
            <span className="inline-flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-royal-light via-royal-bright to-royal-dark text-white shadow-[0_10px_24px_rgba(37,99,235,0.45)] sm:h-24 sm:w-24">
              <Icon name="gear" size={48} />
            </span>
            <p className="px-6 py-3 text-lg leading-snug sm:text-[22px]">
              <span className="block font-medium text-royal-bright">Minimise downtime,</span>
              <span className="block font-semibold text-[#2B2F38]">maximise your efficiency.</span>
            </p>
          </div>

          {/* two-tone icon list */}
          <ul className="mt-5 max-w-md divide-y divide-royal/15 sm:ml-12">
            {a.points.map((p) => (
              <li key={p.title} className="flex items-center gap-5 py-3 first:pt-0 last:pb-0">
                <span className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-white to-[#E6EEFB] text-royal-bright shadow-[0_10px_24px_rgba(10,31,107,0.12)]">
                  <Icon name={p.icon} size={34} />
                </span>
                <p className="text-lg leading-snug">
                  <span className="block font-semibold tracking-wide text-[#2B2F38]">{p.title}</span>
                  <span className="block font-medium text-royal-bright">{p.short}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

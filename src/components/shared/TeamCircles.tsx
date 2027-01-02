import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/shared/Icon";
import { SocialLinks } from "@/components/shared/SocialLinks";
import { teamSocial } from "@/content/social";
import { site } from "@/content/site";
import { team } from "@/content/team";

/**
 * TEAM — circle-portrait layout (from the "Better Money Management" inspiration):
 * two-tone heading · five stars · short rule · round photos framed by an offset coloured ring
 * (one tone per person, from the royal palette) · coloured uppercase name · title · short text ·
 * framed intro box with a corner chevron badge.
 * Used on /team (full), the home page and /about (compact).
 */

const tones = [
  { ring: "border-royal-bright", text: "text-royal-bright" },
  { ring: "border-royal-sky", text: "text-royal-light" },
  { ring: "border-royal", text: "text-royal" },
  { ring: "border-royal-ink", text: "text-royal-ink" },
];

function Stars() {
  return (
    <span aria-hidden="true" className="mt-4 flex justify-center gap-3">
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 20" className="h-5 w-5 text-royal-sky">
          <path fill="currentColor" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z" />
        </svg>
      ))}
    </span>
  );
}

export function TeamCircles({
  headingId = "team-heading",
  as = "h2",
  title = ["Our Expert", "Team"],
  showBio = true,
  showIntroBox = true,
  cta = false,
}: {
  headingId?: string;
  as?: "h1" | "h2";
  title?: [string, string];
  showBio?: boolean;
  showIntroBox?: boolean;
  cta?: boolean;
}) {
  const H = as;
  return (
    <div>
      <div className="text-center">
        <H id={headingId} className="heading-section text-royal-ink">
          {title[0]} {title[1]}
        </H>
        <Stars />
        <span aria-hidden="true" className="mx-auto mt-4 flex w-24 items-center justify-center"><span className="h-1 w-10 rounded-full bg-royal" /><span className="mx-1 h-1 w-3 rounded-full bg-accent" /><span className="h-1 w-1.5 rounded-full bg-accent/60" /></span>
      </div>

      <ul className="mx-auto mt-8 grid max-w-5xl gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {team.map((m, i) => {
          const tone = tones[i % tones.length];
          return (
            <li key={m.slug} className="group text-center">
              <div className="relative mx-auto h-52 w-52 sm:h-56 sm:w-56">
                {/* offset ring */}
                <span aria-hidden="true" className={`absolute inset-0 translate-x-2 translate-y-1 rounded-full border-[7px] ${tone.ring} transition-transform duration-500 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:rotate-12`} />
                <span className="absolute inset-2 overflow-hidden rounded-full bg-royal-tint shadow-[0_16px_32px_rgba(10,31,107,0.18)]">
                  <Image src={m.photo.src} alt={m.photo.alt} fill sizes="224px" className="object-cover object-top transition-transform duration-500 group-hover:scale-105" />
                </span>
              </div>
              <h3 className={`mt-6 font-heading text-2xl font-bold uppercase tracking-wide ${tone.text}`}>{m.name}</h3>
              <p className="mt-1 font-semibold text-royal-ink">{m.title}</p>
              {showBio ? <p className="mx-auto mt-3 max-w-xs text-[15px] leading-relaxed text-ink-muted">{m.bio}</p> : null}
              <SocialLinks links={teamSocial[m.slug] ?? {}} owner={m.name} className="mt-3 justify-center" itemClassName="bg-royal-tint text-royal hover:bg-royal-bright hover:text-white" />
            </li>
          );
        })}
      </ul>

      {showIntroBox ? (
        <div className="relative mx-auto mt-8 max-w-4xl border border-royal/15 bg-white/70 px-6 py-6 text-center shadow-[0_10px_26px_rgba(10,31,107,0.06)] sm:px-12">
          <p className="text-[17px] leading-relaxed text-ink-muted">{site.teamIntro}</p>
          <span aria-hidden="true" className="absolute -bottom-5 -right-3 inline-flex h-12 w-12 items-center justify-center rounded-b-full rounded-tl-full bg-gradient-to-br from-royal-light to-royal-bright text-white shadow-[0_8px_18px_rgb(var(--c-royal-bright)/0.4)]">
            <Icon name="chevronDown" size={18} />
          </span>
        </div>
      ) : null}

      {cta ? (
        <div className="mt-8 text-center">
          <Link href="/team" className="inline-flex h-12 items-center gap-2 rounded-full border-[1.5px] border-royal px-6 font-heading font-semibold text-royal hover:bg-royal hover:text-white">
            Meet the Team <Icon name="arrowRight" size={18} />
          </Link>
        </div>
      ) : null}
    </div>
  );
}

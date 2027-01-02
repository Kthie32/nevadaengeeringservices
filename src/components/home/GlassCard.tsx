import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/shared/Icon";

/**
 * Frosted-glass card (from the "Protect Your Digital Assets" inspiration): photo on top, blue
 * gradient icon disc overlapping the photo edge, bold title beside it, short centred description.
 * The whole card links to `href`. Used by "Engineering Excellence in Action" and "Recent Projects".
 */
export function GlassCard({
  href,
  linkLabel,
  image,
  icon,
  title,
  text,
  sizes = "(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw",
}: {
  href: string;
  linkLabel: string;
  image: { src: string; alt: string };
  icon: string;
  title: string;
  text: string;
  sizes?: string;
}) {
  return (
    <article className="group relative flex w-full flex-col overflow-hidden rounded-[22px] border border-white bg-white/70 shadow-[0_12px_32px_rgb(var(--c-royal)/0.14)] ring-1 ring-royal/10 backdrop-blur transition-shadow hover:shadow-[0_18px_40px_rgb(var(--c-royal)/0.24)]">
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image src={image.src} alt={image.alt} fill sizes={sizes} className="object-cover transition-transform duration-500 group-hover:scale-105" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-white/70 to-transparent" />
      </div>
      <div className="flex flex-1 flex-col px-6 pb-6">
        <div className="relative z-[1] -mt-9 flex items-end gap-4">
          <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-royal-light via-royal-bright to-royal-dark text-white shadow-[0_10px_24px_rgb(var(--c-royal-bright)/0.45)] ring-4 ring-white">
            <Icon name={icon} size={20} />
          </span>
          <h3 className="pb-1 font-heading text-2xl font-bold leading-[1.05] text-royal-ink group-hover:text-royal-bright">{title}</h3>
        </div>
        <p className="mt-4 text-center text-[15px] leading-relaxed text-ink">{text}</p>
      </div>
      {/* whole-card link */}
      <Link href={href} aria-label={linkLabel} className="absolute inset-0 z-[2] rounded-[22px] focus-visible:outline-offset-4" />
    </article>
  );
}

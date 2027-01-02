import { Icon } from "@/components/shared/Icon";
import { SocialLinks } from "@/components/shared/SocialLinks";
import { contact } from "@/content/contact";
import { social } from "@/content/social";
import { topbarLinks } from "@/content/navigation";
import { PUBLIC_EMAIL } from "@/lib/config";

export function TopBar() {
  const phone = contact.phones[0];
  return (
    <div className="hidden border-b border-white/10 bg-navy-dark text-sm text-white/85 md:block">
      <div className="container flex h-10 items-center justify-between gap-6">
        <a
          href={contact.location.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 hover:text-white"
        >
          <Icon name="pin" size={16} className="text-royal-sky" />
          <span>
            <span className="sr-only">Office location: </span>
            {contact.location.short}
          </span>
          <span className="sr-only"> (opens Google Maps in a new tab)</span>
        </a>
        <div className="flex items-center gap-6">
          {topbarLinks.map((l) => (
            <a key={l.href + l.label} href={l.href} className="hover:text-white hover:underline" {...(l.newTab || /^https?:/.test(l.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              {l.label}
            </a>
          ))}
          <a href={`tel:${phone.tel}`} className="inline-flex items-center gap-2 hover:text-white">
            <Icon name="phone" size={16} className="text-royal-sky" />
            {phone.display}
          </a>
          <a href={`mailto:${PUBLIC_EMAIL}`} className="inline-flex items-center gap-2 hover:text-white">
            <Icon name="mail" size={16} className="text-royal-sky" />
            {PUBLIC_EMAIL}
          </a>
          <SocialLinks links={social} size={14} itemClassName="h-8 w-8 hover:text-royal-sky" />
        </div>
      </div>
    </div>
  );
}

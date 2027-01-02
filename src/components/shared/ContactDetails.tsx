import { Icon } from "@/components/shared/Icon";
import { contact } from "@/content/contact";
import { PUBLIC_EMAIL, isPlaceholder, whatsappLink } from "@/lib/config";

/**
 * Contact details list (Kassapay-inspired): large blue icon discs with a bold title and detail lines.
 * Used on /contact ("Get in touch" panel) and in the /quote sidebar.
 */

function Item({ icon, title, compact, children }: { icon: string; title: string; compact?: boolean; children: React.ReactNode }) {
  return (
    <li className={`flex ${compact ? "gap-3.5" : "gap-4"}`}>
      <span className={`inline-flex ${compact ? "h-11 w-11" : "h-14 w-14"} shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-royal-light via-royal-bright to-royal-dark text-white shadow-[0_10px_22px_rgb(var(--c-royal-bright)/0.35)]`}>
        <Icon name={icon} size={compact ? 20 : 24} />
      </span>
      <div className={`min-w-0 ${compact ? "pt-0" : "pt-1"}`}>
        <h3 className={`font-heading ${compact ? "text-lg leading-tight" : "text-xl"} font-bold text-royal-ink`}>{title}</h3>
        <div className={`${compact ? "mt-0.5" : "mt-1"} space-y-0.5 text-[15px] text-ink-muted`}>{children}</div>
      </div>
    </li>
  );
}

/** `compact` = smaller icons and tighter spacing (the /contact card, so it fits on one screen). */
export function ContactDetails({ waMessage, showHours = true, showWhatsapp = true, compact = false }: { waMessage?: string; showHours?: boolean; showWhatsapp?: boolean; compact?: boolean }) {
  return (
    <ul className={compact ? "space-y-4" : "space-y-6"}>
      <Item compact={compact} icon="pin" title="Head Office">
        {!isPlaceholder(contact.location.street) ? <p>{contact.location.street}</p> : null}
        <p>
          {contact.location.municipality}, {contact.location.district} – {contact.location.country}
        </p>
        <a href={contact.location.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-royal-bright hover:underline">
          Get directions <Icon name="arrowRight" size={14} />
          <span className="sr-only"> (opens Google Maps in a new tab)</span>
        </a>
      </Item>

      <Item compact={compact} icon="mail" title="Email Us">
        <a href={`mailto:${PUBLIC_EMAIL}`} className="block [overflow-wrap:anywhere] hover:text-royal-bright hover:underline">
          {PUBLIC_EMAIL}
        </a>
      </Item>

      <Item compact={compact} icon="phone" title="Call Us">
        {/* All numbers on one line (wraps only on narrow screens); each number never breaks. */}
        <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          {contact.phones.map((p, i) => (
            <span key={p.tel} className="inline-flex items-center gap-2 whitespace-nowrap">
              {i > 0 ? (
                <span aria-hidden="true" className="text-royal/30">
                  |
                </span>
              ) : null}
              <a href={`tel:${p.tel}`} className="hover:text-royal-bright hover:underline">
                {p.display}
              </a>
            </span>
          ))}
        </p>
      </Item>

      {showWhatsapp ? (
      <Item compact={compact} icon="whatsapp" title="WhatsApp">
        <a href={whatsappLink(waMessage)} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#128C4B] hover:underline">
          Chat with us on WhatsApp<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </Item>
      ) : null}

      {showHours ? (
        <Item compact={compact} icon="clock" title="Working Hours">
          <dl className="grid grid-cols-[auto_1fr] gap-x-4">
            {contact.hours.map((h) => (
              <div key={h.days} className="contents">
                <dt className="font-medium text-royal-ink">{h.days}</dt>
                <dd>{h.time}</dd>
              </div>
            ))}
          </dl>
        </Item>
      ) : null}
    </ul>
  );
}

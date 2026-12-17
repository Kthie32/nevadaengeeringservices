import { Icon } from "@/components/Icon";
import { contact } from "@/content/contact";
import { PUBLIC_EMAIL, isPlaceholder, whatsappLink } from "@/lib/config";

/**
 * Contact details list (Kassapay-inspired): large blue icon discs with a bold title and detail lines.
 * Used on /contact ("Get in touch" panel) and in the /quote sidebar.
 */

function Item({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-royal-light via-royal-bright to-royal-dark text-white shadow-[0_10px_22px_rgba(37,99,235,0.35)]">
        <Icon name={icon} size={24} />
      </span>
      <div className="min-w-0 pt-1">
        <h3 className="font-heading text-lg font-bold text-royal-ink">{title}</h3>
        <div className="mt-1 space-y-0.5 text-[15px] text-ink-muted">{children}</div>
      </div>
    </li>
  );
}

export function ContactDetails({ waMessage, showHours = true }: { waMessage?: string; showHours?: boolean }) {
  return (
    <ul className="space-y-6">
      <Item icon="pin" title="Head Office">
        {!isPlaceholder(contact.location.street) ? <p>{contact.location.street}</p> : null}
        <p>
          {contact.location.municipality}, {contact.location.district} – {contact.location.country}
        </p>
        <a href={contact.location.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-royal-bright hover:underline">
          Get directions <Icon name="arrowRight" size={14} />
          <span className="sr-only"> (opens Google Maps in a new tab)</span>
        </a>
      </Item>

      <Item icon="mail" title="Email Us">
        <a href={`mailto:${PUBLIC_EMAIL}`} className="block [overflow-wrap:anywhere] hover:text-royal-bright hover:underline">
          {PUBLIC_EMAIL}
        </a>
      </Item>

      <Item icon="phone" title="Call Us">
        {contact.phones.map((p) => (
          <a key={p.tel} href={`tel:${p.tel}`} className="block hover:text-royal-bright hover:underline">
            {p.display}
          </a>
        ))}
      </Item>

      <Item icon="whatsapp" title="WhatsApp">
        <a href={whatsappLink(waMessage)} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#128C4B] hover:underline">
          Chat with us on WhatsApp<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </Item>

      {showHours ? (
        <Item icon="clock" title="Working Hours">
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

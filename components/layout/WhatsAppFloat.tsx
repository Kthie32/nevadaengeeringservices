import { Icon } from "@/components/Icon";
import { whatsappLink } from "@/lib/config";

/** Floating WhatsApp button — 56px, 24px from bottom-right, on every page. */
export function WhatsAppFloat() {
  return (
    <a
      href={whatsappLink("Hello Nevada Engineering, I found you on your website and would like to make an enquiry.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Nevada Engineering on WhatsApp (opens in a new tab)"
      className="fixed bottom-6 right-6 z-30 inline-flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-header transition-transform hover:scale-105"
    >
      <Icon name="whatsapp" size={30} />
    </a>
  );
}

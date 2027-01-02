import { CmsForm } from "@/components/cms/CmsForm";
import { getForm } from "@/content/forms";

/**
 * The Contact page form. Its fields, labels, required rules, button text and success message come
 * from Admin → Website → Forms → "Contact" (so admins can change them without code).
 */
export function ContactForm() {
  const form = getForm("contact");
  if (!form || !form.active) {
    return <p className="rounded-xl bg-surface p-4 text-ink-muted">The message form is closed right now — please call, WhatsApp or email us instead.</p>;
  }
  return <CmsForm form={form} compact />;
}

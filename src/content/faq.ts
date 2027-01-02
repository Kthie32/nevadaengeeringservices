import { onContent } from "./live";

export type Faq = { q: string; a: string; category?: string };
export let faqs: Faq[] = [];
export let faqIntro = "";
onContent((b) => {
  faqs = b.faq.faqs as Faq[];
  faqIntro = b.faq.faqIntro;
});

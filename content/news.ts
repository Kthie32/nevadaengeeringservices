/**
 * NEWS & UPDATES — the three articles published on the original site, preserved word-for-word
 * (spelling unchanged; they were already correct). Add new posts to the top of the array.
 * If the array is ever empty, /news shows "Updates coming soon".
 */

export type NewsPost = {
  slug: string;
  title: string;
  /** SEO title, ≤ 60 characters. */
  metaTitle: string;
  /** SEO description, 150–160 characters. */
  metaDescription: string;
  /** ISO date (YYYY-MM-DD). Leave "" if unknown — the date is then not displayed. */
  date: string;
  excerpt: string;
  image: { src: string; alt: string };
  /** Body as blocks; "list" renders a bullet list. */
  body: ({ type: "p"; text: string } | { type: "list"; items: string[] })[];
  relatedProductCategory?: string;
};

export const news: NewsPost[] = [
  {
    slug: "essential-safety-equipment-every-construction-site-needs",
    title: "Essential Safety Equipment Every Construction Site Needs",
    metaTitle: "Essential Construction Site Safety Equipment | Nevada",
    metaDescription: "The safety equipment every construction site needs: helmets, hi-vis vests, gloves, safety boots, goggles, face shields, fall-arrest harnesses, ear protection.",
    date: "2026-12-05", // SAMPLE date — replace with the real publish date
    excerpt: "Construction sites expose workers to a variety of occupational hazards, making personal protective equipment an important part of daily operations.",
    image: { src: "/images/services/general-civil-works.webp", alt: "Construction workers in hard hats and high-visibility vests on a building site" },
    body: [
      { type: "p", text: "Construction sites expose workers to a variety of occupational hazards, making personal protective equipment an important part of daily operations." },
      { type: "p", text: "Every construction company should assess workplace risks and provide appropriate safety equipment to its employees." },
      { type: "p", text: "Essential construction safety equipment includes:" },
      {
        type: "list",
        items: [
          "Safety helmets and hard hats",
          "High-visibility reflective vests",
          "Protective work gloves",
          "Steel-toe safety boots",
          "Safety goggles and face shields",
          "Fall protection harnesses",
          "Hearing protection equipment",
        ],
      },
      { type: "p", text: "Regular inspections, employee training and timely replacement of damaged equipment are essential for maintaining a safe working environment." },
      { type: "p", text: "Prioritising safety demonstrates professionalism and a commitment to employee welfare." },
      { type: "p", text: "Equip your construction team with reliable safety products. Contact us today for individual and bulk orders." },
    ],
    relatedProductCategory: "ppe",
  },
  {
    slug: "how-to-choose-the-right-safety-boots-for-your-workplace",
    title: "How to Choose the Right Safety Boots for Your Workplace",
    metaTitle: "How to Choose the Right Safety Boots | Nevada Engineering",
    metaDescription: "Choosing safety boots for construction, factory and warehouse work: toe protection, slip resistance, durability, comfort and the right fit for the job.",
    date: "2026-11-28", // SAMPLE date — replace with the real publish date
    excerpt: "Choosing the right safety boots is essential for professionals working in construction, manufacturing, warehouses and industrial environments.",
    image: { src: "/images/products/ppe/safety-boots.webp", alt: "Black leather lace-up safety boot with a thick slip-resistant sole" },
    body: [
      { type: "p", text: "Choosing the right safety boots is essential for professionals working in construction, manufacturing, warehouses and industrial environments." },
      { type: "p", text: "Quality safety boots can help protect workers from falling objects, sharp materials, slippery surfaces and other workplace hazards." },
      { type: "p", text: "When selecting safety footwear, consider toe protection, slip resistance, durability, comfort and the specific requirements of your working environment." },
      { type: "p", text: "Properly fitted safety boots can also improve comfort and reduce fatigue during long working hours." },
      { type: "p", text: "Always select footwear that meets the applicable safety requirements for your occupation." },
      { type: "p", text: "Explore our range of safety boots and find suitable footwear for your workplace." },
    ],
    relatedProductCategory: "ppe",
  },
  {
    slug: "the-importance-of-personal-protective-equipment-in-the-workplace",
    title: "The Importance of Personal Protective Equipment in the Workplace",
    metaTitle: "Why PPE Matters in the Workplace | Nevada Engineering",
    metaDescription: "Why personal protective equipment matters at work: how helmets, gloves, safety boots, goggles and hi-vis vests reduce injuries, plus employer training duties.",
    date: "2026-11-20", // SAMPLE date — replace with the real publish date
    excerpt: "Personal Protective Equipment (PPE) plays an essential role in protecting employees from workplace hazards.",
    image: { src: "/images/services/ppe-safety-supplies.webp", alt: "Assorted PPE and safety supplies including a hi-vis jacket, helmet, boots, respirator, gloves and fire extinguisher" },
    body: [
      { type: "p", text: "Personal Protective Equipment (PPE) plays an essential role in protecting employees from workplace hazards. Whether working in construction, manufacturing, laboratories or industrial environments, using appropriate protective equipment helps reduce injuries and improve workplace safety." },
      { type: "p", text: "Safety helmets, protective gloves, safety boots, goggles and high-visibility vests provide protection against common occupational hazards when correctly selected and used." },
      { type: "p", text: "Employers should ensure workers receive suitable protective equipment and proper training in its use and maintenance. PPE should complement other workplace hazard control measures." },
      { type: "p", text: "Investing in workplace safety helps protect employees, improve productivity and promote a responsible working environment." },
      { type: "p", text: "Contact us today for your personal protective equipment and workplace safety supplies." },
    ],
    relatedProductCategory: "ppe",
  },
];

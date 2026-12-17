/**
 * CONTACT DETAILS — single source of truth for phones, email, WhatsApp, location and hours.
 * Values marked `// SAMPLE` are dummy data to be replaced by the client (see PLACEHOLDERS.md).
 * Values in [SQUARE BRACKETS] are unfilled placeholders.
 */

export const contact = {
  phones: [
    { display: "+256 787 827 893", tel: "+256787827893" },
    { display: "+256 700 169 783", tel: "+256700169783" },
    { display: "+256 778 622 445", tel: "+256778622445" },
  ],

  /**
   * WhatsApp number in international format, digits only (no +, spaces or leading 0).
   * PLACEHOLDER TO CONFIRM: currently set to the first office line. Change if WhatsApp runs on another number.
   */
  whatsapp: "256787827893",
  whatsappConfirmed: false,

  /** Professional email on the correct domain. Placeholder until supplied. */
  email: "[info@CORRECT_DOMAIN]",
  /** Address that receives quote requests. Placeholder until supplied. */
  quotesEmail: "[quotes@CORRECT_DOMAIN]",
  /** Fallback (the existing Gmail inbox). Used automatically while the addresses above are placeholders. */
  emailFallback: "nevadaengineeringservices@gmail.com",

  location: {
    area: "Bweyogerere",
    municipality: "Kira Municipality",
    district: "Wakiso",
    country: "Uganda",
    short: "Bweyogerere, Kira – Wakiso",
    street: "Plot 12, Kira Road, Bweyogerere", // SAMPLE — replace with the real plot/street address
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Bweyogerere%2C+Kira%2C+Wakiso%2C+Uganda",
    mapsEmbed: "https://www.google.com/maps?q=Bweyogerere,+Kira,+Wakiso,+Uganda&output=embed",
    /** Latitude/longitude of the office for LocalBusiness schema. Placeholder until supplied. */
    geo: { latitude: "0.3544", longitude: "32.6687" }, // SAMPLE — approximate Bweyogerere centre; replace with the office pin
  },

  hours: [
    { days: "Mon – Fri", time: "9:00 AM – 9:00 PM", schema: { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "21:00" } },
    { days: "Saturday", time: "9:00 AM – 7:00 PM", schema: { days: ["Saturday"], opens: "09:00", closes: "19:00" } },
    { days: "Sunday", time: "Closed", schema: null },
  ],
} as const;

/**
 * SOCIAL MEDIA PROFILES
 *
 * Paste the FULL profile URL (e.g. "https://www.facebook.com/YourPageName").
 * Leave an entry as "" and its icon is not rendered anywhere on the site.
 * Never use a bare domain like "https://facebook.com" — the check below rejects it.
 */

export type SocialNetwork = "facebook" | "linkedin" | "instagram" | "x" | "youtube" | "tiktok";

export const social: Record<SocialNetwork, string> = {
  facebook: "",
  linkedin: "",
  instagram: "",
  x: "",
  youtube: "",
  tiktok: "",
};

/** Per-person profiles for team cards. Same rule: empty string = no icon. */
export const teamSocial: Record<string, Partial<Record<SocialNetwork, string>>> = {
  "bazira-jacob": { linkedin: "" },
  "kyaterekera-moses": { linkedin: "" },
  "bisaso-michael": { linkedin: "" },
};

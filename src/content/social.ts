/**
 * SOCIAL MEDIA PROFILES — paste the FULL profile URL; leave "" to hide an icon.
 *
 * The data lives in src/content/data/social.json and is edited from the admin dashboard (/admin).
 * You can also edit that JSON file by hand. Types and helpers stay here.
 */

import { onContent } from "./live";

export type SocialNetwork = "facebook" | "linkedin" | "instagram" | "x" | "youtube" | "tiktok";

export let social = {} as Record<SocialNetwork, string>;
export let teamSocial: Record<string, Partial<Record<SocialNetwork, string>>> = {};
onContent((b) => {
  social = b.social.social as Record<SocialNetwork, string>;
  teamSocial = b.social.teamSocial as Record<string, Partial<Record<SocialNetwork, string>>>;
});

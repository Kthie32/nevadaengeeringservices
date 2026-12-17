/**
 * SOCIAL MEDIA PROFILES — paste the FULL profile URL; leave "" to hide an icon.
 *
 * The data lives in content/data/social.json and is edited from the admin dashboard (/admin).
 * You can also edit that JSON file by hand. Types and helpers stay here.
 */

import data from "./data/social.json";

export type SocialNetwork = "facebook" | "linkedin" | "instagram" | "x" | "youtube" | "tiktok";

export const social = data.social as Record<SocialNetwork, string>;
export const teamSocial = data.teamSocial as Record<string, Partial<Record<SocialNetwork, string>>>;

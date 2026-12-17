/**
 * TEAM — directors shown on /team, /about and the home page.
 *
 * The data lives in content/data/team.json and is edited from the admin dashboard (/admin).
 * You can also edit that JSON file by hand. Types and helpers stay here.
 */

import data from "./data/team.json";

export type TeamMember = {
  slug: string;
  name: string;
  title: string;
  photo: { src: string; alt: string };
  bio: string;
};

export const team = data.team as TeamMember[];

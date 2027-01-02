/**
 * TEAM — directors shown on /team, /about and the home page.
 *
 * The data lives in src/content/data/team.json and is edited from the admin dashboard (/admin).
 * You can also edit that JSON file by hand. Types and helpers stay here.
 */

import { onContent } from "./live";

export type TeamMember = {
  slug: string;
  name: string;
  title: string;
  photo: { src: string; alt: string };
  bio: string;
};

export let team: TeamMember[] = [];
onContent((b) => {
  team = b.team.team as TeamMember[];
});

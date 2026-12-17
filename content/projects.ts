/**
 * PROJECTS — portfolio entries shown on /projects and the home page.
 *
 * The data lives in content/data/projects.json and is edited from the admin dashboard (/admin).
 * You can also edit that JSON file by hand. Types and helpers stay here.
 */

import data from "./data/projects.json";

export type Project = {
  slug: string;
  title: string;
  client: string;
  location: string;
  scope: string;
  year: string;
  service: string;
  featured?: boolean;
  images: { src: string; alt: string; caption: string }[];
};

export const projects = data.projects as Project[];

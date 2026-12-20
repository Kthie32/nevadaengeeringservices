import { onContent } from "./live";

export type Announcement = { enabled: boolean; text: string; linkLabel: string; linkHref: string; style: "brand" | "accent" | "warning" | "dark"; dismissible: boolean };
export let announcement: Announcement = { enabled: false, text: "", linkLabel: "", linkHref: "", style: "brand", dismissible: true };
onContent((b) => {
  announcement = b.announcements.announcement as Announcement;
});

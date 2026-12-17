/** TEAM — names and titles as published on the original site. */

export type TeamMember = {
  slug: string;
  name: string;
  title: string;
  photo: { src: string; alt: string };
  /** Short bio. ⚠ SAMPLE text — confirm/replace with each director. */
  bio: string;
};

export const team: TeamMember[] = [
  {
    slug: "bazira-jacob",
    name: "Bazira Jacob",
    title: "Managing Director",
    photo: { src: "/images/team/bazira-jacob-managing-director.webp", alt: "Bazira Jacob, Managing Director of Nevada Engineering, wearing a suit and tie" },
    bio: "Bazira Jacob leads Nevada Engineering's strategy, client relationships and business development, making sure every project is delivered safely, on time and to specification." /* SAMPLE — confirm with the director */,
  },
  {
    slug: "kyaterekera-moses",
    name: "Kyaterekera Moses",
    title: "Operations Director",
    photo: { src: "/images/team/kyaterekera-moses-operations-director.webp", alt: "Kyaterekera Moses, Operations Director, wearing a blue hard hat and reflective workwear" },
    bio: "Kyaterekera Moses oversees day-to-day operations — scheduling site teams, coordinating supplies and keeping installation and maintenance work running smoothly." /* SAMPLE — confirm with the director */,
  },
  {
    slug: "bisaso-michael",
    name: "Bisaso Michael",
    title: "Technical Director",
    // CONFIRM: the old site used two different photos for this person. This is the About/Team page photo.
    photo: { src: "/images/team/bisaso-michael-technical-director.webp", alt: "Bisaso Michael, Technical Director, in blue and orange workwear inside an industrial plant" },
    bio: "Bisaso Michael heads the technical team, guiding design, fabrication, installation and commissioning work and setting the standard for quality workmanship." /* SAMPLE — confirm with the director */,
  },
];

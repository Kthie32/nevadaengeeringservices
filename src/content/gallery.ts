import { onContent } from "./live";

export type GalleryImage = { src: string; alt: string; caption?: string };
export type Album = { slug: string; title: string; description?: string; cover?: GalleryImage; images: GalleryImage[] };
export let albums: Album[] = [];
export let galleryIntro = "";
onContent((b) => {
  albums = b.gallery.albums as Album[];
  galleryIntro = b.gallery.galleryIntro;
});

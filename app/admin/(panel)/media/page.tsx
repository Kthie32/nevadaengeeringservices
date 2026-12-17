import { MediaBrowser } from "@/components/admin/MediaBrowser";

export default function MediaPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-heading text-3xl font-bold text-white">Media Library</h1>
      <p className="mt-2 max-w-2xl text-ad-muted">
        Every image on the website. Upload new images here, copy an image&apos;s address, or delete images that are no longer used. To use an image, open any image field
        and click <strong>Choose from library</strong>.
      </p>
      <div className="mt-6">
        <MediaBrowser />
      </div>
    </div>
  );
}

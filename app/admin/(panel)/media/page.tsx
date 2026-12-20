import { MediaBrowser } from "@/components/admin/MediaBrowser";
import { requireView } from "@/lib/admin/guardPage";

export default async function MediaPage() {
  await requireView("media.view");
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-heading text-3xl font-bold text-white">Media Library</h1>
      <p className="mt-2 max-w-2xl text-ad-muted">
        Every image, document and video on the website. Upload into folders, add alt text, replace a file everywhere at once, copy its address, or delete files that are no
        longer used. To use an image, open any image field and click <strong>Choose from library</strong>.
      </p>
      <div className="mt-6">
        <MediaBrowser />
      </div>
    </div>
  );
}

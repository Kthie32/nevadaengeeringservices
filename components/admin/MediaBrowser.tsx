"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { getMedia, removeMedia, replaceMedia, saveMediaMeta, uploadMedia } from "@/app/admin/actions";
import { Icon } from "@/components/Icon";
import type { LibraryItem, MediaKind } from "@/lib/admin/mediaStore";

const CTRL = "rounded-full border border-ad-border bg-ad-panel px-4 text-sm text-ad-text placeholder:text-ad-muted focus:border-ad-accent focus:outline-none";
const ACCEPT_ALL = "image/jpeg,image/png,image/webp,image/avif,image/gif,image/svg+xml,application/pdf,.docx,.xlsx,.pptx,video/mp4,video/webm";
const KIND_ICON: Record<MediaKind, string> = { image: "design", document: "file", video: "play" };

/**
 * Media library (dark admin theme). Page mode: search, filter by type and folder, upload into a
 * folder (images, documents, videos), edit alt text/title/folder, replace a file in place, copy its
 * address, delete unused files. Picker mode (`onPick`): click an image to use it.
 */
export function MediaBrowser({ onPick, current, accept = onPick ? "image" : "all" }: { onPick?: (src: string) => void; current?: string; accept?: MediaKind | "all" }) {
  const [items, setItems] = useState<LibraryItem[] | null>(null);
  const [fbStorage, setFbStorage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; message: string } | null>(null);
  const [query, setQuery] = useState("");
  const [folder, setFolder] = useState("all");
  const [kind, setKind] = useState<MediaKind | "all">(accept);
  const [target, setTarget] = useState("uploads");
  const [selected, setSelected] = useState<string | null>(null);
  const [edit, setEdit] = useState({ alt: "", title: "", folder: "" });
  const [busy, start] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);
  const replaceRef = useRef<HTMLInputElement>(null);

  const reload = useCallback(async () => {
    const res = await getMedia();
    if (res.ok) {
      setItems(res.items);
      setFbStorage(!!res.firebaseStorage);
      setError(null);
    } else setError(res.message ?? "Could not load the media library.");
  }, []);
  useEffect(() => {
    start(reload);
  }, [reload]);

  const folders = useMemo(() => Array.from(new Set((items ?? []).map((i) => i.folder))).sort(), [items]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (items ?? []).filter((i) => (kind === "all" || i.kind === kind) && (folder === "all" || i.folder === folder) && (!q || [i.name, i.title, i.alt, i.src].some((x) => x?.toLowerCase().includes(q))));
  }, [items, folder, kind, query]);
  const sel = items?.find((i) => i.src === selected) ?? null;
  useEffect(() => {
    if (sel) setEdit({ alt: sel.alt, title: sel.title, folder: sel.folder });
  }, [sel?.src]); // eslint-disable-line react-hooks/exhaustive-deps

  const upload = (files: FileList) =>
    start(async () => {
      const done: string[] = [];
      const notes: string[] = [];
      for (const f of Array.from(files)) {
        const fd = new FormData();
        fd.set("file", f);
        fd.set("folder", target);
        const res = await uploadMedia(fd);
        if (!res.ok) {
          setNotice({ ok: false, message: res.message });
          break;
        }
        if (res.duplicate) notes.push(res.message);
        if (res.src) done.push(res.src);
      }
      if (done.length) {
        setNotice({ ok: true, message: `${done.length} file${done.length > 1 ? "s" : ""} added.${notes.length ? " " + notes.join(" ") : ""}` });
        setSelected(done[0]);
      }
      await reload();
    });

  const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-0 flex-1 basis-56">
          <span className="sr-only">Search media</span>
          <Icon name="search" size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ad-muted" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, title or alt text…" className={`h-11 w-full pl-10 ${CTRL}`} />
        </label>
        {accept === "all" ? (
          <select aria-label="File type" value={kind} onChange={(e) => setKind(e.target.value as MediaKind | "all")} className={`h-11 ${CTRL}`}>
            <option value="all">All types</option>
            <option value="image">Images</option>
            <option value="document">Documents</option>
            <option value="video">Videos</option>
          </select>
        ) : null}
        <select aria-label="Folder" value={folder} onChange={(e) => setFolder(e.target.value)} className={`h-11 ${CTRL}`}>
          <option value="all">All folders</option>
          {folders.map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
        {!onPick ? (
          <>
            <input aria-label="Upload into folder" list="media-folders" value={target} onChange={(e) => setTarget(e.target.value)} placeholder="Folder" className={`h-11 w-36 ${CTRL}`} />
            <datalist id="media-folders">
              {folders.map((f) => (
                <option key={f} value={f} />
              ))}
            </datalist>
          </>
        ) : null}
        <input
          ref={fileRef}
          type="file"
          multiple
          accept={accept === "image" ? "image/jpeg,image/png,image/webp,image/avif,image/gif,image/svg+xml" : ACCEPT_ALL}
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) upload(e.target.files);
            e.target.value = "";
          }}
        />
        <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className="inline-flex h-11 items-center gap-2 rounded-full bg-ad-bright px-5 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60">
          <Icon name="upload" size={16} /> {busy ? "Working…" : "Upload"}
        </button>
      </div>
      <p className="mt-2 text-xs text-ad-muted">
        Images (JPG, PNG, WebP, AVIF, GIF, SVG) up to 5 MB · documents (PDF, Word, Excel, PowerPoint) up to 15 MB · videos (MP4, WebM) up to 40 MB. Identical files are detected and not stored twice.{" "}
        {fbStorage ? "Files are stored in Firebase Storage." : "Files are stored on the website server (Firebase Storage is not enabled yet)."}
      </p>
      {notice ? (
        <p className={`mt-2 text-sm ${notice.ok ? "text-emerald-400" : "text-red-400"}`} role="status">
          {notice.message}
        </p>
      ) : null}
      {error ? <p className="mt-6 rounded-2xl bg-amber-500/10 p-4 text-sm text-amber-300 ring-1 ring-amber-500/30">{error}</p> : null}
      {!items && !error ? <p className="mt-6 text-ad-muted">Loading…</p> : null}

      <div className={`mt-5 grid gap-5 ${onPick ? "" : "lg:grid-cols-[1fr_320px]"}`}>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
          {shown.map((m) => (
            <li key={m.src}>
              <button
                type="button"
                onClick={() => (onPick ? onPick(m.src) : setSelected(m.src))}
                aria-pressed={selected === m.src || current === m.src}
                className={`group block w-full overflow-hidden rounded-2xl border bg-ad-panel text-left transition-colors hover:border-ad-accent/40 ${selected === m.src || current === m.src ? "border-ad-accent ring-1 ring-ad-accent" : "border-ad-border"}`}
              >
                <span className="relative flex aspect-[4/3] items-center justify-center bg-ad-panel2">
                  {m.kind === "image" ? (
                    // eslint-disable-next-line @next/next/no-img-element -- admin thumbnails of arbitrary files
                    <img src={m.src} alt="" loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <span className="flex flex-col items-center gap-1 text-ad-muted">
                      <Icon name={KIND_ICON[m.kind]} size={30} />
                      <span className="text-[11px] uppercase">{m.name.split(".").pop()}</span>
                    </span>
                  )}
                  {m.usedIn.length === 0 ? <span className="absolute left-2 top-2 rounded-full bg-amber-500/20 px-2 py-0.5 text-[11px] font-semibold text-amber-200">Unused</span> : null}
                  {m.kind === "image" && !m.alt && !onPick ? <span className="absolute right-2 top-2 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-semibold text-white">No alt</span> : null}
                </span>
                <span className="block truncate px-3 pt-2 text-xs font-semibold text-white">{m.title || m.name}</span>
                <span className="block truncate px-3 pb-2 text-[11px] text-ad-muted">
                  {m.folder} · {kb(m.size)}
                </span>
              </button>
            </li>
          ))}
          {items && !shown.length ? <li className="col-span-full text-ad-muted">Nothing matches.</li> : null}
        </ul>

        {!onPick ? (
          <aside className="h-fit rounded-2xl border border-ad-border bg-ad-panel p-5 lg:sticky lg:top-6">
            {sel ? (
              <>
                {sel.kind === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element -- admin preview
                  <img src={sel.src} alt={sel.alt} className="max-h-60 w-full rounded-xl bg-ad-panel2 object-contain" />
                ) : sel.kind === "video" ? (
                  <video src={sel.src} controls preload="metadata" className="w-full rounded-xl bg-black" />
                ) : (
                  <a href={sel.src} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl bg-ad-panel2 p-4 text-sm font-semibold text-ad-accent hover:underline">
                    <Icon name="file" size={28} /> Open document
                  </a>
                )}
                <p className="mt-3 break-all text-sm font-semibold text-white">{sel.name}</p>
                <p className="text-xs text-ad-muted">
                  {sel.kind} · {kb(sel.size)} · {sel.storage === "firebase" ? "Firebase Storage" : "website server"}
                  {sel.uploadedAt ? ` · ${new Date(sel.uploadedAt).toLocaleDateString("en-GB")}` : ""}
                </p>
                <form
                  className="mt-4 grid gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    start(async () => {
                      const r = await saveMediaMeta(sel.src, edit);
                      setNotice(r);
                      await reload();
                    });
                  }}
                >
                  {sel.kind === "image" ? (
                    <label className="text-xs font-semibold text-white">
                      Alt text (describes the image for blind visitors and Google)
                      <textarea value={edit.alt} onChange={(e) => setEdit({ ...edit, alt: e.target.value })} rows={2} maxLength={250} className="mt-1 w-full rounded-lg border border-ad-border bg-ad-panel2 px-2 py-1.5 text-xs font-normal text-ad-text" />
                    </label>
                  ) : null}
                  <label className="text-xs font-semibold text-white">
                    Title
                    <input value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} maxLength={120} className="mt-1 w-full rounded-lg border border-ad-border bg-ad-panel2 px-2 py-1.5 text-xs font-normal text-ad-text" />
                  </label>
                  <label className="text-xs font-semibold text-white">
                    Folder
                    <input value={edit.folder} onChange={(e) => setEdit({ ...edit, folder: e.target.value })} list="media-folders" maxLength={40} className="mt-1 w-full rounded-lg border border-ad-border bg-ad-panel2 px-2 py-1.5 text-xs font-normal text-ad-text" />
                  </label>
                  <button type="submit" disabled={busy} className="rounded-full bg-ad-bright px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-50">
                    Save details
                  </button>
                </form>
                <label className="mt-4 block text-xs font-semibold text-white">
                  Address (paste into any image, video or link field)
                  <span className="mt-1 flex gap-2">
                    <input readOnly value={sel.src} onFocus={(e) => e.target.select()} className="min-w-0 flex-1 rounded-lg border border-ad-border bg-ad-panel2 px-2 py-1.5 font-mono text-xs font-normal text-ad-text" />
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard?.writeText(sel.src);
                        setNotice({ ok: true, message: "Address copied." });
                      }}
                      className="rounded-lg bg-ad-panel2 px-3 text-xs font-semibold text-ad-accent ring-1 ring-ad-border hover:bg-ad-bright hover:text-white"
                    >
                      Copy
                    </button>
                  </span>
                </label>
                <p className="mt-4 text-xs font-semibold text-white">Used in</p>
                {sel.usedIn.length ? (
                  <ul className="mt-1 flex flex-wrap gap-1.5">
                    {sel.usedIn.map((u) => (
                      <li key={u} className="rounded-full bg-ad-panel2 px-2.5 py-0.5 text-xs font-semibold text-ad-accent ring-1 ring-ad-border">
                        {u}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-xs text-ad-muted">Not used anywhere on the site.</p>
                )}
                <input
                  ref={replaceRef}
                  type="file"
                  accept={ACCEPT_ALL}
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (!f || !confirm(`Replace ${sel.name} with ${f.name}? Every page using it will show the new file.`)) return;
                    const fd = new FormData();
                    fd.set("file", f);
                    fd.set("src", sel.src);
                    start(async () => {
                      setNotice(await replaceMedia(fd));
                      await reload();
                    });
                  }}
                />
                <div className="mt-5 grid gap-2">
                  <button type="button" disabled={busy} onClick={() => replaceRef.current?.click()} className="w-full rounded-full px-4 py-2 text-sm font-semibold text-ad-text ring-1 ring-ad-border hover:bg-ad-panel2 disabled:opacity-40">
                    Replace file…
                  </button>
                  <button
                    type="button"
                    disabled={busy || sel.usedIn.length > 0}
                    onClick={() =>
                      confirm("Delete this file permanently?") &&
                      start(async () => {
                        const r = await removeMedia(sel.src);
                        setNotice(r);
                        if (r.ok) setSelected(null);
                        await reload();
                      })
                    }
                    title={sel.usedIn.length ? "Replace or remove it where it is used before deleting." : undefined}
                    className="w-full rounded-full px-4 py-2 text-sm font-semibold text-red-300 ring-1 ring-red-500/30 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Delete file
                  </button>
                </div>
                {sel.usedIn.length ? <p className="mt-2 text-[11px] text-ad-muted">Files in use can&apos;t be deleted.</p> : null}
              </>
            ) : (
              <p className="text-sm text-ad-muted">Select a file to see its details, edit its alt text, replace it, copy its address or delete it.</p>
            )}
          </aside>
        ) : null}
      </div>
    </div>
  );
}

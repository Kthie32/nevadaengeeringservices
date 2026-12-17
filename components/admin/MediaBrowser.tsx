"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { getMedia, removeMedia, uploadImage } from "@/app/admin/actions";
import { Icon } from "@/components/Icon";
import type { MediaItem } from "@/lib/admin/media";

const CTRL = "rounded-full border border-ad-border bg-ad-panel px-5 text-[15px] text-ad-text placeholder:text-ad-muted focus:border-ad-accent focus:outline-none";

/**
 * Media library grid (dark admin theme). As a page (`onPick` omitted): search, filter by folder,
 * upload several images, copy an image's address, delete unused images. As a picker (`onPick` given):
 * click an image to use it.
 */
export function MediaBrowser({ onPick, current }: { onPick?: (src: string) => void; current?: string }) {
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; message: string } | null>(null);
  const [query, setQuery] = useState("");
  const [folder, setFolder] = useState("all");
  const [selected, setSelected] = useState<string | null>(null);
  const [busy, start] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(() => {
    start(async () => {
      const res = await getMedia();
      if (res.ok) {
        setItems(res.items);
        setError(null);
      } else setError(res.message ?? "Could not load images.");
    });
  }, []);
  useEffect(load, [load]);

  const folders = useMemo(() => ["all", ...Array.from(new Set((items ?? []).map((i) => i.folder)))], [items]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (items ?? []).filter((i) => (folder === "all" || i.folder === folder) && (!q || i.src.toLowerCase().includes(q)));
  }, [items, folder, query]);
  const sel = items?.find((i) => i.src === selected) ?? null;

  const upload = (files: FileList) => {
    start(async () => {
      const done: string[] = [];
      for (const f of Array.from(files)) {
        const fd = new FormData();
        fd.set("file", f);
        const res = await uploadImage(fd);
        if (!res.ok) {
          setNotice({ ok: false, message: `${f.name}: ${res.message}` });
          break;
        }
        if (res.src) done.push(res.src);
      }
      if (done.length) {
        setNotice({ ok: true, message: `${done.length} image${done.length > 1 ? "s" : ""} uploaded.` });
        setFolder("all");
        setSelected(done[0]);
      }
      const res = await getMedia();
      if (res.ok) setItems(res.items);
    });
  };

  const remove = (src: string) => {
    if (!window.confirm("Delete this image permanently?")) return;
    start(async () => {
      const res = await removeMedia(src);
      setNotice(res);
      if (res.ok) {
        setSelected(null);
        const r = await getMedia();
        if (r.ok) setItems(r.items);
      }
    });
  };

  const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-0 flex-1 basis-56">
          <span className="sr-only">Search images</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by file name…" className={`h-11 w-full ${CTRL}`} />
        </label>
        <label>
          <span className="sr-only">Folder</span>
          <select value={folder} onChange={(e) => setFolder(e.target.value)} className={`h-11 ${CTRL}`}>
            {folders.map((f) => (
              <option key={f} value={f}>
                {f === "all" ? "All folders" : f}
              </option>
            ))}
          </select>
        </label>
        <input
          ref={fileRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) upload(e.target.files);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-ad-bright px-5 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60"
        >
          <Icon name="upload" size={16} /> {busy ? "Working…" : "Upload images"}
        </button>
      </div>
      <p className="mt-2 text-xs text-ad-muted">JPG, PNG or WebP, max 5 MB each (under 500 KB is ideal). New uploads go to the “uploads” folder.</p>
      {notice ? <p className={`mt-2 text-sm ${notice.ok ? "text-emerald-400" : "text-red-400"}`} role="status">{notice.message}</p> : null}

      {error ? <p className="mt-6 rounded-2xl bg-amber-500/10 p-4 text-sm text-amber-300 ring-1 ring-amber-500/30">{error}</p> : null}
      {!items && !error ? <p className="mt-6 text-ad-muted">Loading images…</p> : null}

      <div className={`mt-5 grid gap-5 ${onPick ? "" : "lg:grid-cols-[1fr_300px]"}`}>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
          {shown.map((m) => (
            <li key={m.src}>
              <button
                type="button"
                onClick={() => (onPick ? onPick(m.src) : setSelected(m.src))}
                aria-pressed={selected === m.src || current === m.src}
                className={`group block w-full overflow-hidden rounded-2xl border bg-ad-panel text-left transition-colors hover:border-ad-accent/40 ${
                  selected === m.src || current === m.src ? "border-ad-accent ring-1 ring-ad-accent" : "border-ad-border"
                }`}
              >
                <span className="relative block aspect-[4/3] bg-ad-panel2">
                  {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnails of arbitrary files */}
                  <img src={m.src} alt="" loading="lazy" className="h-full w-full object-cover" />
                  {m.usedIn.length === 0 ? <span className="absolute left-2 top-2 rounded-full bg-amber-500/20 px-2 py-0.5 text-[11px] font-semibold text-amber-200">Unused</span> : null}
                </span>
                <span className="block truncate px-3 pt-2 text-xs font-semibold text-white">{m.name}</span>
                <span className="block truncate px-3 pb-2 text-[11px] text-ad-muted">
                  {m.folder} · {kb(m.size)}
                </span>
              </button>
            </li>
          ))}
          {items && !shown.length ? <li className="col-span-full text-ad-muted">No images match.</li> : null}
        </ul>

        {/* Details panel (page mode) */}
        {!onPick ? (
          <aside className="h-fit rounded-2xl border border-ad-border bg-ad-panel p-5 lg:sticky lg:top-6">
            {sel ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
                <img src={sel.src} alt="" className="w-full rounded-xl bg-ad-panel2 object-contain" />
                <p className="mt-3 break-all text-sm font-semibold text-white">{sel.name}</p>
                <p className="text-xs text-ad-muted">
                  {sel.folder} · {kb(sel.size)}
                </p>
                <label className="mt-4 block text-xs font-semibold text-white">
                  Image address (paste into any image field)
                  <span className="mt-1 flex gap-2">
                    <input readOnly value={sel.src} onFocus={(e) => e.target.select()} className="min-w-0 flex-1 rounded-lg border border-ad-border bg-ad-panel2 px-2 py-1.5 font-mono text-xs font-normal text-ad-text" />
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard?.writeText(sel.src);
                        setNotice({ ok: true, message: "Image address copied." });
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
                <button
                  type="button"
                  disabled={busy || sel.usedIn.length > 0}
                  onClick={() => remove(sel.src)}
                  title={sel.usedIn.length ? "Replace this image where it is used before deleting it." : undefined}
                  className="mt-5 w-full rounded-full px-4 py-2 text-sm font-semibold text-red-300 ring-1 ring-red-500/30 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Delete image
                </button>
                {sel.usedIn.length ? <p className="mt-2 text-[11px] text-ad-muted">Images in use can&apos;t be deleted.</p> : null}
              </>
            ) : (
              <p className="text-sm text-ad-muted">Select an image to see its details, copy its address or delete it.</p>
            )}
          </aside>
        ) : null}
      </div>
    </div>
  );
}

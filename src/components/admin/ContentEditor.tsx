"use client";

import { VersionHistory } from "@/components/admin/VersionHistory";
import { useSearchParams } from "next/navigation";
import { createContext, useContext, useEffect, useId, useMemo, useRef, useState, useTransition } from "react";
import { saveContent } from "@/server/actions/content";
import { uploadFile } from "@/components/admin/uploadClient";
import { MediaBrowser } from "@/components/admin/MediaBrowser";
import { Icon } from "@/components/shared/Icon";

/** Site pages offered as suggestions in link ("href") fields. */
const LinksCtx = createContext<{ href: string; label: string }[]>([]);

/**
 * Schema-free content editor (dark admin theme): builds a form from the shape of the JSON.
 *   string → text box (multi-line when long) · number · true/false
 *   list of text → editable rows · list of groups → collapsible cards (add / duplicate / move / delete)
 *   group → fieldset · "src" next to "alt" → image picker with upload · "icon" → icon dropdown
 */

export type Json = string | number | boolean | null | Json[] | { [k: string]: Json };
export type Obj = { [k: string]: Json };
type Path = (string | number)[];

const INPUT =
  "w-full rounded-xl border border-ad-border bg-ad-panel px-3 py-2 text-[15px] text-ad-text placeholder:text-ad-muted focus:border-ad-accent focus:outline-none focus:ring-2 focus:ring-ad-accent/25";

const LONG_KEYS = /^(text|intro|summary|description|excerpt|bio|quote|a|metaDescription|whatWeDo|mission|vision|footerAbout|caption|scope|line)$/;
const LIMITS: Record<string, [number, number]> = { metaTitle: [30, 60], metaDescription: [150, 160] };
const HINTS: Record<string, string> = {
  slug: "Unique ID: lowercase words joined by dashes. For services, products, projects and news it is also the web address, so changing it changes the URL.",
  metaTitle: "Shown in Google results and the browser tab. 30–60 characters.",
  metaDescription: "Shown under the title in Google results. 150–160 characters.",
  alt: "Describe the image for people who can't see it (and for Google).",
  date: "Format: YYYY-MM-DD, e.g. 2026-12-05. Leave empty to hide the date.",
  icon: "Pick the icon shown with this item.",
  service: "The slug of the related service (see Services).",
  category: "The slug of the product category (see Products → Product categories).",
  relatedProductCategory: "Slug of a product category to link to (optional).",
  href: "Where the link goes. Start typing to pick a page, or paste a full address starting with https://.",
  label: "The text people see.",
};

/** Friendlier names for some fields and lists. */
const LABELS: Record<string, string> = {
  mainNav: "Header menu",
  footerCompanyLinks: "Footer — Company links",
  href: "Link",
  label: "Text",
  mega: "Show the Services dropdown under this menu item",
};

const humanize = (k: string | number) =>
  typeof k === "number"
    ? `Item ${k + 1}`
    : LABELS[k] ??
      k
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/^./, (c) => c.toUpperCase())
        .replace(/\bSrc\b/, "Image")
        .replace(/\bQ\b/, "Question")
        .replace(/^A$/, "Answer");

const titleOf = (v: Json, i: number): string => {
  if (v && typeof v === "object" && !Array.isArray(v)) {
    for (const k of ["name", "title", "label", "q", "days", "slug", "quote", "text"]) {
      const s = (v as Obj)[k];
      if (typeof s === "string" && s.trim()) return s.length > 80 ? `${s.slice(0, 80)}…` : s;
    }
  }
  return `Item ${i + 1}`;
};

/** An empty copy with the same shape — used for "Add new". */
function blank(v: Json): Json {
  if (typeof v === "string") return "";
  if (typeof v === "number") return 0;
  if (typeof v === "boolean") return false;
  if (v === null) return null;
  if (Array.isArray(v)) return v.length ? [blank(v[0])] : []; // one empty row to fill in
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === "type" ? x : blank(x)]));
}

function setIn(root: Json, path: Path, value: Json): Json {
  if (!path.length) return value;
  const [h, ...rest] = path;
  if (Array.isArray(root)) {
    const copy = root.slice();
    copy[h as number] = setIn(root[h as number], rest, value);
    return copy;
  }
  const o = root as Obj;
  return { ...o, [h]: setIn(o[h as string], rest, value) };
}

const isObjectList = (v: Json): v is Obj[] => Array.isArray(v) && v.length > 0 && v.every((x) => x && typeof x === "object" && !Array.isArray(x));

/* ───────────────────────── field widgets ───────────────────────── */

function Counter({ value, k }: { value: string; k: string }) {
  const lim = LIMITS[k];
  if (!lim) return null;
  const n = value.length;
  const ok = n >= lim[0] && n <= lim[1];
  return <span className={`ml-2 text-xs font-semibold ${ok ? "text-emerald-400" : "text-amber-400"}`}>{n} chars {ok ? "✓" : `(aim for ${lim[0]}–${lim[1]})`}</span>;
}

function TextField({ k, value, onChange }: { k: string; value: string; onChange: (v: string) => void }) {
  const id = useId();
  const links = useContext(LinksCtx);
  const long = k !== "href" && (LONG_KEYS.test(k) || value.length > 90);
  return (
    <div>
      <label htmlFor={id} className="mb-1 flex flex-wrap items-baseline text-sm font-semibold text-ad-text">
        {humanize(k)}
        <Counter value={value} k={k} />
      </label>
      {long ? (
        <textarea id={id} value={value} rows={Math.min(8, Math.max(2, Math.ceil(value.length / 85)))} onChange={(e) => onChange(e.target.value)} className={INPUT} />
      ) : (
        <input id={id} type="text" value={value} onChange={(e) => onChange(e.target.value)} className={INPUT} list={k === "href" && links.length ? `${id}-pages` : undefined} />
      )}
      {k === "href" && links.length ? (
        <datalist id={`${id}-pages`}>
          {links.map((l) => (
            <option key={l.href} value={l.href}>
              {l.label}
            </option>
          ))}
        </datalist>
      ) : null}
      {HINTS[k] ? <p className="mt-1 text-xs text-ad-muted">{HINTS[k]}</p> : null}
    </div>
  );
}

function IconField({ value, onChange, iconNames }: { value: string; onChange: (v: string) => void; iconNames: string[] }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold text-ad-text">
        Icon
      </label>
      <div className="flex items-center gap-3">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ad-panel2 text-ad-accent ring-1 ring-ad-border">
          <Icon name={value} size={20} />
        </span>
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={`h-10 ${INPUT}`}>
          {value && !iconNames.includes(value) ? <option value={value}>{value}</option> : null}
          {iconNames.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export function ImageField({ k, value, onChange, hint }: { k: string; value: string; onChange: (v: string) => void; hint?: string }) {
  const id = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [busy, startUpload] = useTransition();
  const [picking, setPicking] = useState(false);

  useEffect(() => {
    if (!picking) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPicking(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [picking]);

  const upload = (file: File) => {
    setPreview(URL.createObjectURL(file));
    startUpload(async () => {
      const res = await uploadFile(file, { imagesOnly: true });
      setStatus(res);
      if (res.ok && res.src) onChange(res.src);
      else setPreview(null);
    });
  };

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold text-ad-text">
        {humanize(k)}
      </label>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="relative h-24 w-36 shrink-0 overflow-hidden rounded-xl bg-ad-panel2 ring-1 ring-ad-border">
          {/* eslint-disable-next-line @next/next/no-img-element -- admin preview of arbitrary uploaded paths */}
          {preview || value ? <img src={preview ?? value} alt="" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center text-xs text-ad-muted">No image</span>}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <input id={id} type="text" value={value} onChange={(e) => onChange(e.target.value)} className={`${INPUT} font-mono text-sm`} />
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) upload(f);
              e.target.value = "";
            }}
          />
          <span className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setPicking(true)} className="inline-flex items-center gap-2 rounded-full bg-ad-bright px-4 py-2 text-sm font-semibold text-white hover:brightness-110">
              <Icon name="layers" size={16} /> Choose from library
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-full bg-ad-panel2 px-4 py-2 text-sm font-semibold text-ad-accent ring-1 ring-ad-border hover:bg-ad-bright hover:text-white disabled:opacity-60"
            >
              <Icon name="upload" size={16} /> {busy ? "Uploading…" : "Upload new image"}
            </button>
          </span>
          {status ? <p className={`text-xs ${status.ok ? "text-emerald-400" : "text-red-400"}`}>{status.message}</p> : null}
          <p className="text-xs text-ad-muted">{hint ?? "JPG, PNG or WebP, under 500 KB is ideal (max 5 MB). Landscape photos work best."}</p>
        </div>
      </div>

      {picking ? (
        <div role="dialog" aria-modal="true" aria-label="Choose an image" className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 sm:p-8" onClick={() => setPicking(false)}>
          <div className="w-full max-w-5xl rounded-[20px] border border-ad-border bg-ad-bg p-5 shadow-2xl sm:p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="font-heading text-xl font-bold text-white">Choose an image</h2>
              <button type="button" onClick={() => setPicking(false)} aria-label="Close" className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ad-text hover:bg-ad-panel2">
                <Icon name="close" size={20} />
              </button>
            </div>
            <MediaBrowser
              current={value}
              onPick={(src) => {
                onChange(src);
                setPreview(null);
                setStatus({ ok: true, message: "Image chosen from the library." });
                setPicking(false);
              }}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function StringList({ k, value, onChange }: { k: string | number; value: string[]; onChange: (v: Json) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-ad-text">{humanize(k)}</legend>
      <ul className="space-y-2">
        {value.map((s, i) => (
          <li key={i} className="flex items-start gap-2">
            <textarea
              aria-label={`${humanize(k)} ${i + 1}`}
              value={s}
              rows={s.length > 90 ? 2 : 1}
              onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))}
              className={`min-h-10 resize-y ${INPUT}`}
            />
            <RowButtons
              index={i}
              length={value.length}
              onMove={(to) => {
                const c = value.slice();
                [c[i], c[to]] = [c[to], c[i]];
                onChange(c);
              }}
              onRemove={() => onChange(value.filter((_, j) => j !== i))}
            />
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => onChange([...value, ""])} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-ad-accent hover:underline">
        <Icon name="plus" size={16} /> Add line
      </button>
    </fieldset>
  );
}

function RowButtons({ index, length, onMove, onRemove, onDuplicate }: { index: number; length: number; onMove: (to: number) => void; onRemove: () => void; onDuplicate?: () => void }) {
  const b = "inline-flex h-9 w-9 items-center justify-center rounded-lg text-ad-muted hover:bg-ad-panel2 hover:text-ad-accent disabled:opacity-30";
  return (
    <span className="flex shrink-0 items-center">
      <button type="button" title="Move up" aria-label="Move up" disabled={index === 0} onClick={() => onMove(index - 1)} className={b}>
        ↑
      </button>
      <button type="button" title="Move down" aria-label="Move down" disabled={index === length - 1} onClick={() => onMove(index + 1)} className={b}>
        ↓
      </button>
      {onDuplicate ? (
        <button type="button" title="Duplicate" aria-label="Duplicate" onClick={onDuplicate} className={b}>
          ⧉
        </button>
      ) : null}
      <button
        type="button"
        title="Delete"
        aria-label="Delete"
        onClick={() => {
          if (window.confirm("Delete this item? You can still undo by leaving without saving.")) onRemove();
        }}
        className={`${b} hover:!bg-red-500/15 hover:!text-red-300`}
      >
        <Icon name="close" size={16} />
      </button>
    </span>
  );
}

function ObjectList({ k, value, onChange, iconNames, openSignal }: { k: string | number; value: Obj[]; onChange: (v: Json) => void; iconNames: string[]; openSignal?: number }) {
  const [open, setOpen] = useState<Set<number>>(new Set());
  const toggle = (i: number) => setOpen((s) => (s.has(i) ? new Set([...s].filter((x) => x !== i)) : new Set([...s, i])));
  const move = (i: number, to: number) => {
    const c = value.slice();
    [c[i], c[to]] = [c[to], c[i]];
    onChange(c);
  };
  // Quick-create: open the last (newly added) item when the signal fires.
  useEffect(() => {
    if (openSignal) setOpen(new Set([value.length - 1]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openSignal]);
  const add = (item: Obj) => {
    onChange([...value, item]);
    setOpen(new Set([value.length]));
  };
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-ad-text">
        {humanize(k)} <span className="font-normal text-ad-muted">({value.length})</span>
      </legend>
      <ul className="space-y-2">
        {value.map((item, i) => (
          <li key={i} className="rounded-2xl border border-ad-border bg-ad-panel">
            <div className="flex items-center gap-2 pl-4 pr-2">
              <button type="button" onClick={() => toggle(i)} aria-expanded={open.has(i)} className="flex min-w-0 flex-1 items-center gap-2 py-3 text-left">
                <Icon name="chevronDown" size={16} className={`shrink-0 text-ad-muted transition-transform ${open.has(i) ? "rotate-180" : ""}`} />
                <span className="truncate font-semibold text-white">{titleOf(item, i)}</span>
              </button>
              <RowButtons
                index={i}
                length={value.length}
                onMove={(to) => move(i, to)}
                onRemove={() => onChange(value.filter((_, j) => j !== i))}
                onDuplicate={() => {
                  const copy = structuredClone(item);
                  if (typeof copy.slug === "string") copy.slug = `${copy.slug}-copy`;
                  onChange([...value.slice(0, i + 1), copy, ...value.slice(i + 1)]);
                }}
              />
            </div>
            {open.has(i) ? (
              <div className="border-t border-ad-border p-4">
                <ObjectFields value={item} onChange={(v) => onChange(value.map((x, j) => (j === i ? (v as Obj) : x)))} iconNames={iconNames} />
              </div>
            ) : null}
          </li>
        ))}
      </ul>
      {value.length ? (
        <button type="button" onClick={() => add(blank(value[0]) as Obj)} className="mt-3 inline-flex items-center gap-1 rounded-full bg-ad-bright px-4 py-2 text-sm font-semibold text-white hover:brightness-110">
          <Icon name="plus" size={16} /> Add new
        </button>
      ) : (
        <p className="mt-2 text-sm text-ad-muted">This list is empty. To add the first item, edit src/content/data on the computer.</p>
      )}
    </fieldset>
  );
}

function ObjectFields({ value, onChange, iconNames }: { value: Obj; onChange: (v: Json) => void; iconNames: string[] }) {
  return (
    <div className="grid gap-4">
      {Object.entries(value).map(([k, v]) => (
        <Field key={k} k={k} value={v} parent={value} onChange={(nv) => onChange({ ...value, [k]: nv })} iconNames={iconNames} />
      ))}
    </div>
  );
}

function Field({ k, value, parent, onChange, iconNames }: { k: string; value: Json; parent?: Obj; onChange: (v: Json) => void; iconNames: string[] }) {
  if (k === "type" && typeof value === "string") {
    return (
      <p className="text-xs font-semibold uppercase tracking-wide text-ad-muted">
        Block type: {value === "p" ? "Paragraph" : value === "list" ? "Bullet list" : value}
      </p>
    );
  }
  if (typeof value === "string") {
    if (k === "src" || (k.toLowerCase().endsWith("src") && parent && "alt" in parent)) return <ImageField k={k} value={value} onChange={onChange} />;
    if (k === "icon") return <IconField value={value} onChange={onChange} iconNames={iconNames} />;
    return <TextField k={k} value={value} onChange={onChange} />;
  }
  if (typeof value === "number") {
    return (
      <label className="block text-sm font-semibold text-ad-text">
        {humanize(k)}
        <input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} className={`mt-1 block h-10 w-40 ${INPUT} font-normal`} />
      </label>
    );
  }
  if (typeof value === "boolean") {
    return (
      <label className="flex items-center gap-2 text-sm font-semibold text-ad-text">
        <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-ad-bright" />
        {humanize(k)}
      </label>
    );
  }
  if (value === null) return null;
  if (Array.isArray(value)) {
    if (value.every((x) => typeof x === "string")) return <StringList k={k} value={value as string[]} onChange={onChange} />;
    if (isObjectList(value)) return <ObjectList k={k} value={value} onChange={onChange} iconNames={iconNames} />;
    return <p className="text-sm text-ad-muted">{humanize(k)}: this list can only be edited in the content file.</p>;
  }
  const isImage = "src" in value && "alt" in value;
  return (
    <fieldset className={`rounded-2xl border border-ad-border p-4 ${isImage ? "bg-ad-panel2" : "bg-ad-panel"}`}>
      <legend className="px-1 text-sm font-semibold text-ad-text">{humanize(k)}</legend>
      <ObjectFields value={value} onChange={onChange} iconNames={iconNames} />
    </fieldset>
  );
}

/** Standalone schema-free field editor for one object (used by the page builder's inspector). */
export function SchemaFields({
  value,
  onChange,
  iconNames,
  links = [],
}: {
  value: Obj;
  onChange: (v: Obj) => void;
  iconNames: string[];
  links?: { href: string; label: string }[];
}) {
  return (
    <LinksCtx.Provider value={links}>
      <ObjectFields value={value} onChange={(v) => onChange(v as Obj)} iconNames={iconNames} />
    </LinksCtx.Provider>
  );
}

/* ───────────────────────── editor shell ───────────────────────── */

export function ContentEditor({
  name,
  initial,
  iconNames,
  links = [],
  only,
}: {
  name: string;
  initial: Obj;
  iconNames: string[];
  links?: { href: string; label: string }[];
  /** Show only this top-level key (hides the tab bar); still saves the whole object. */
  only?: string;
}) {
  const params = useSearchParams();
  const [value, setValue] = useState<Obj>(initial);
  const [saved, setSaved] = useState<string>(() => JSON.stringify(initial));
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [saving, startSave] = useTransition();
  const [openSignal, setOpenSignal] = useState(0);
  const [historyOpen, setHistoryOpen] = useState(false);
  const keys = only ? [only] : Object.keys(initial);
  const [tab, setTab] = useState(keys[0]);
  const dirty = useMemo(() => JSON.stringify(value) !== saved, [value, saved]);

  // Quick-create (?new=1): jump to the first list, add a blank item and open it.
  useEffect(() => {
    if (!params?.get("new")) return;
    const key = only ?? Object.keys(initial).find((k) => isObjectList(initial[k]));
    if (!key || !isObjectList(value[key])) return;
    setTab(key);
    setValue((s) => setIn(s, [key], [...(s[key] as Obj[]), blank((s[key] as Obj[])[0])]) as Obj);
    setOpenSignal((n) => n + 1);
    if (typeof window !== "undefined") window.history.replaceState(null, "", window.location.pathname);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = () =>
    startSave(async () => {
      const json = JSON.stringify(value);
      const res = await saveContent(name, json);
      setStatus(res);
      if (res.ok) setSaved(json);
    });

  const hideTabs = keys.length === 1;
  const current = value[tab];
  const topList = isObjectList(current);

  return (
    <LinksCtx.Provider value={links}>
      {/* Fieldsets and grid items default to "never narrower than their content"; allow them to shrink on phones. */}
      <div className="mt-6 pb-28 [&_.grid>*]:min-w-0 [&_fieldset]:min-w-0">
        {!hideTabs ? (
          <div role="tablist" className="mb-5 flex flex-wrap gap-2">
            {keys.map((k) => (
              <button
                key={k}
                role="tab"
                aria-selected={tab === k}
                onClick={() => setTab(k)}
                className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === k ? "bg-ad-bright text-white" : "bg-ad-panel text-ad-text ring-1 ring-ad-border hover:bg-ad-panel2"}`}
              >
                {humanize(k)}
              </button>
            ))}
          </div>
        ) : null}

        <div className="rounded-[20px] border border-ad-border bg-ad-panel/40 p-4 sm:p-6">
          {topList ? (
            <ObjectList k={tab} value={current as Obj[]} onChange={(v) => setValue((s) => setIn(s, [tab], v) as Obj)} iconNames={iconNames} openSignal={openSignal} />
          ) : current && typeof current === "object" && !Array.isArray(current) ? (
            <ObjectFields value={current as Obj} onChange={(v) => setValue((s) => setIn(s, [tab], v) as Obj)} iconNames={iconNames} />
          ) : (
            <Field k={tab} value={current} onChange={(v) => setValue((s) => setIn(s, [tab], v) as Obj)} iconNames={iconNames} />
          )}
        </div>

        {/* Sticky save bar */}
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ad-border bg-ad-sidebar/95 backdrop-blur lg:left-[248px]">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
            <span className={`text-sm ${status && !status.ok ? "text-red-400" : status?.ok && !dirty ? "text-emerald-400" : "text-ad-muted"}`} role="status">
              {saving ? "Saving…" : status && (!dirty || !status.ok) ? status.message : dirty ? "You have unsaved changes." : "All changes saved."}
            </span>
            <span className="ml-auto flex gap-2">
              <button type="button" onClick={() => setHistoryOpen(true)} className="inline-flex h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-ad-text ring-1 ring-ad-border hover:bg-ad-panel2" title="Earlier versions">
                <Icon name="history" size={16} /> History
              </button>
              <button
                type="button"
                disabled={!dirty || saving}
                onClick={() => {
                  if (window.confirm("Discard all unsaved changes on this page?")) {
                    setValue(JSON.parse(saved));
                    setStatus(null);
                  }
                }}
                className="h-11 rounded-full px-5 text-sm font-semibold text-ad-muted ring-1 ring-ad-border hover:bg-ad-panel2 disabled:opacity-40"
              >
                Discard
              </button>
              <button type="button" disabled={!dirty || saving} onClick={save} className="h-11 rounded-full bg-ad-bright px-6 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-40">
                {saving ? "Saving…" : "Save changes"}
              </button>
            </span>
          </div>
        </div>
      </div>
      {historyOpen ? <VersionHistory name={name} onClose={() => setHistoryOpen(false)} /> : null}
    </LinksCtx.Provider>
  );
}

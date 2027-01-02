"use client";

import { useEffect, useMemo, useState, useTransition, type CSSProperties } from "react";
import { saveBranding, type BrandingPayload } from "@/server/actions/branding";
import { ImageField } from "@/components/admin/ContentEditor";
import { Icon } from "@/components/shared/Icon";
import { DEFAULT_BODY_FONT, DEFAULT_HEADING_FONT, FONTS, HEX_RE, TOKENS, type TokenKey } from "@/lib/theme";

/**
 * Settings → Branding & identity. Edits the logo/favicon/name (site.json) and the design tokens
 * (settings.json → theme): colours + fonts. Live preview on the right; undo/redo; reset to defaults.
 * Saving publishes immediately (Firebase) — every save is kept in version history.
 */

const INPUT = "w-full rounded-xl border border-ad-border bg-ad-panel px-3 py-2 text-sm text-ad-text placeholder:text-ad-muted focus:border-ad-accent focus:outline-none";
const GROUPS = ["Brand", "Buttons & links", "Text", "Backgrounds"] as const;
const defaults = Object.fromEntries(TOKENS.map((t) => [t.key, t.default])) as Record<TokenKey, string>;

function useHistory<T>(initial: T) {
  const [stack, setStack] = useState<{ list: T[]; i: number }>({ list: [initial], i: 0 });
  const value = stack.list[stack.i];
  const set = (next: T) => setStack((s) => ({ list: [...s.list.slice(0, s.i + 1), next].slice(-100), i: Math.min(s.i + 1, 99) }));
  const undo = () => setStack((s) => ({ ...s, i: Math.max(0, s.i - 1) }));
  const redo = () => setStack((s) => ({ ...s, i: Math.min(s.list.length - 1, s.i + 1) }));
  return { value, set, undo, redo, canUndo: stack.i > 0, canRedo: stack.i < stack.list.length - 1, dirty: stack.i > 0 };
}

function ColorRow({ k, label, help, value, onChange }: { k: TokenKey; label: string; help: string; value: string; onChange: (v: string) => void }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const valid = HEX_RE.test(text);
  const changed = value.toLowerCase() !== defaults[k].toLowerCase();
  return (
    <div className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-white/[0.03]">
      <label className="relative h-10 w-10 shrink-0 cursor-pointer overflow-hidden rounded-lg ring-1 ring-ad-border" style={{ background: value }}>
        <span className="sr-only">Pick {label}</span>
        <input type="color" value={value.length === 4 ? `#${value.slice(1).split("").map((c) => c + c).join("")}` : value} onChange={(e) => onChange(e.target.value.toUpperCase())} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
      </label>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-ad-text">{label}</p>
        <p className="truncate text-xs text-ad-muted">{help}</p>
      </div>
      <input
        aria-label={`${label} HEX`}
        value={text}
        onChange={(e) => {
          const v = e.target.value.trim();
          setText(v);
          if (HEX_RE.test(v)) onChange(v.toUpperCase());
        }}
        className={`w-[92px] rounded-lg border bg-ad-panel px-2 py-1.5 font-mono text-xs uppercase text-ad-text focus:outline-none ${valid ? "border-ad-border focus:border-ad-accent" : "border-red-500"}`}
      />
      <button type="button" disabled={!changed} onClick={() => onChange(defaults[k])} title="Reset to default" className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ad-muted hover:bg-ad-panel2 hover:text-white disabled:invisible">
        <Icon name="refresh" size={14} />
        <span className="sr-only">Reset {label}</span>
      </button>
    </div>
  );
}

/** Mini mock of the public site using the edited tokens — updates as you type. */
function Preview({ b, device }: { b: BrandingPayload; device: "desktop" | "tablet" | "mobile" }) {
  const t = { ...defaults, ...b.theme.tokens } as Record<TokenKey, string>;
  const hf = FONTS.find((f) => f.id === b.theme.headingFont)?.stack ?? FONTS[0].stack;
  const bf = FONTS.find((f) => f.id === b.theme.bodyFont)?.stack ?? FONTS[0].stack;
  const width = device === "desktop" ? "100%" : device === "tablet" ? 520 : 330;
  const h: CSSProperties = { fontFamily: hf };
  return (
    <div className="mx-auto overflow-hidden rounded-xl bg-white shadow-xl ring-1 ring-ad-border transition-all" style={{ width, maxWidth: "100%", fontFamily: bf, color: t.ink }}>
      <div className="flex items-center justify-between gap-2 px-3 py-2.5" style={{ background: t.royalDark }}>
        <span className="flex min-w-0 items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={b.identity.logo.src} alt="" className="h-7 w-7 shrink-0 rounded bg-white object-contain p-0.5" />
          <span className="truncate text-xs font-bold uppercase text-white" style={h}>{b.identity.shortName || b.identity.name}</span>
        </span>
        <span className="shrink-0 rounded-full px-3 py-1 text-[10px] font-semibold" style={{ background: t.accent, color: t.onAccent }}>Get a Quote</span>
      </div>
      <div className="px-4 py-6" style={{ background: `linear-gradient(135deg, ${t.royalDeep}, ${t.royal})` }}>
        <p className="text-[9px] font-semibold uppercase tracking-widest" style={{ color: t.royalSky }}>{b.identity.tagline || "Your tagline"}</p>
        <p className="mt-2 text-xl font-bold leading-tight text-white" style={h}>
          Smart Engineering. <span style={{ color: t.royalSky }}>Reliable Solutions.</span>
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="rounded-full px-3 py-1.5 text-[10px] font-semibold" style={{ background: t.accent, color: t.onAccent }}>Primary button</span>
          <span className="rounded-full border border-white px-3 py-1.5 text-[10px] font-semibold text-white">Secondary</span>
        </div>
      </div>
      <div className="grid gap-2 p-4 sm:grid-cols-2" style={{ background: t.mist }}>
        {["Welding & fabrication", "Solar & electrical"].map((x) => (
          <div key={x} className="rounded-lg bg-white p-3" style={{ border: `1px solid ${t.line}` }}>
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full text-white" style={{ background: `linear-gradient(135deg, ${t.royalLight}, ${t.royalBright})` }}>
              <Icon name="gear" size={14} />
            </span>
            <p className="mt-2 text-sm font-bold" style={{ ...h, color: t.royalInk }}>{x}</p>
            <p className="text-[11px]" style={{ color: t.inkMuted }}>Body text in the muted colour for captions.</p>
            <p className="mt-1 text-[11px] font-semibold" style={{ color: t.accentHover }}>Learn more →</p>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 px-4 py-3" style={{ background: t.royalDeep }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={b.identity.footerLogo || b.identity.logo.src} alt="" className="h-6 w-6 rounded bg-white object-contain p-0.5" />
        <span className="text-[10px] text-white/80">© {b.identity.name}</span>
      </div>
    </div>
  );
}

export function BrandingEditor({ initial }: { initial: BrandingPayload }) {
  const hist = useHistory<BrandingPayload>(initial);
  const b = hist.value;
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [saving, startSave] = useTransition();
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const dirty = JSON.stringify(b) !== saved;

  const tokens = useMemo(() => ({ ...defaults, ...b.theme.tokens }) as Record<TokenKey, string>, [b.theme.tokens]);
  const setIdentity = (patch: Partial<BrandingPayload["identity"]>) => hist.set({ ...b, identity: { ...b.identity, ...patch } });
  const setTheme = (patch: Partial<BrandingPayload["theme"]>) => hist.set({ ...b, theme: { ...b.theme, ...patch } });
  const setToken = (k: TokenKey, v: string) => setTheme({ tokens: { ...b.theme.tokens, [k]: v } });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || (e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.key.toLowerCase() === "z" && !e.shiftKey) (e.preventDefault(), hist.undo());
      if (e.key.toLowerCase() === "y" || (e.key.toLowerCase() === "z" && e.shiftKey)) (e.preventDefault(), hist.redo());
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = () =>
    startSave(async () => {
      const res = await saveBranding(JSON.stringify(b));
      setStatus(res);
      if (res.ok) setSaved(JSON.stringify(b));
    });

  const resetColours = () => {
    if (confirm("Reset all colours and fonts to the Nevada brand defaults (navy & gold)? (You can still undo, and nothing is published until you save.)"))
      setTheme({ tokens: {}, headingFont: DEFAULT_HEADING_FONT, bodyFont: DEFAULT_BODY_FONT });
  };

  return (
    <div className="mt-5">
      {/* Toolbar */}
      <div className="sticky top-0 z-20 -mx-1 mb-5 flex flex-wrap items-center gap-2 rounded-2xl border border-ad-border bg-ad-bg/95 p-2 backdrop-blur">
        <button type="button" onClick={hist.undo} disabled={!hist.canUndo} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-ad-text hover:bg-ad-panel2 disabled:opacity-40" title="Undo (Ctrl+Z)">
          <Icon name="undo" size={16} /> Undo
        </button>
        <button type="button" onClick={hist.redo} disabled={!hist.canRedo} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-ad-text hover:bg-ad-panel2 disabled:opacity-40" title="Redo (Ctrl+Y)">
          <Icon name="redo" size={16} /> Redo
        </button>
        <button type="button" onClick={resetColours} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-ad-text hover:bg-ad-panel2">
          <Icon name="refresh" size={16} /> Reset to default
        </button>
        <span className="ml-auto text-xs text-ad-muted">{dirty ? "Unsaved changes" : "All changes published"}</span>
        <a href="/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-ad-accent hover:bg-ad-panel2">
          <Icon name="external" size={16} /> View website
        </a>
        <button type="button" onClick={save} disabled={saving || !dirty} className="inline-flex items-center gap-2 rounded-full bg-ad-bright px-5 py-2 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-50">
          <Icon name="check" size={16} /> {saving ? "Publishing…" : "Save & publish"}
        </button>
      </div>
      {status ? (
        <p role="status" className={`mb-4 rounded-xl border p-3 text-sm ${status.ok ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300" : "border-red-500/30 bg-red-500/10 text-red-300"}`}>
          {status.message}
        </p>
      ) : null}

      <div className="grid gap-6 2xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="min-w-0 space-y-6">
          {/* Identity */}
          <section className="rounded-2xl border border-ad-border bg-ad-panel p-5">
            <h3 className="font-heading text-lg font-bold text-white">Identity</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold text-ad-text">
                Website / company name
                <input value={b.identity.name} onChange={(e) => setIdentity({ name: e.target.value })} className={`${INPUT} mt-1`} maxLength={120} />
              </label>
              <label className="block text-sm font-semibold text-ad-text">
                Short name
                <input value={b.identity.shortName} onChange={(e) => setIdentity({ shortName: e.target.value })} className={`${INPUT} mt-1`} maxLength={60} />
              </label>
              <label className="block text-sm font-semibold text-ad-text sm:col-span-2">
                Tagline
                <input value={b.identity.tagline} onChange={(e) => setIdentity({ tagline: e.target.value })} className={`${INPUT} mt-1`} maxLength={160} />
              </label>
            </div>
          </section>

          {/* Logos */}
          <section className="rounded-2xl border border-ad-border bg-ad-panel p-5">
            <h3 className="font-heading text-lg font-bold text-white">Logos & favicon</h3>
            <p className="mt-1 text-xs text-ad-muted">Upload a new file or pick one from the Media Library. Square PNG or SVG with a transparent background works best.</p>
            <div className="mt-4 space-y-5">
              <ImageField k="Main logo (header)" value={b.identity.logo.src} onChange={(v) => setIdentity({ logo: { ...b.identity.logo, src: v } })} hint="Shown in the header. Square, at least 256 × 256 px." />
              <label className="block text-sm font-semibold text-ad-text">
                Logo description (alt text, for screen readers)
                <input value={b.identity.logo.alt} onChange={(e) => setIdentity({ logo: { ...b.identity.logo, alt: e.target.value } })} className={`${INPUT} mt-1`} maxLength={200} />
              </label>
              <ImageField k="Footer logo (optional)" value={b.identity.footerLogo} onChange={(v) => setIdentity({ footerLogo: v })} hint="Leave empty to use the main logo." />
              <ImageField k="Favicon (browser tab icon)" value={b.identity.favicon} onChange={(v) => setIdentity({ favicon: v })} hint="Square PNG or SVG, 48 × 48 px or larger. Empty = the original Nevada icon." />
              <ImageField k="Home-screen icon (Apple / Android)" value={b.identity.appleIcon} onChange={(v) => setIdentity({ appleIcon: v })} hint="Square PNG, 180 × 180 px. Empty = the favicon." />
            </div>
          </section>

          {/* Colours */}
          <section className="rounded-2xl border border-ad-border bg-ad-panel p-5">
            <h3 className="font-heading text-lg font-bold text-white">Brand colours</h3>
            <p className="mt-1 text-xs text-ad-muted">These colours are used everywhere on the website. A page section can still override them in its own design settings.</p>
            <div className="mt-4 grid gap-x-6 gap-y-4 xl:grid-cols-2">
              {GROUPS.map((g) => (
                <div key={g}>
                  <p className="mb-1 px-2 text-xs font-semibold uppercase tracking-wider text-ad-accent">{g}</p>
                  {TOKENS.filter((t) => t.group === g).map((t) => (
                    <ColorRow key={t.key} k={t.key} label={t.label} help={t.help} value={tokens[t.key]} onChange={(v) => setToken(t.key, v)} />
                  ))}
                </div>
              ))}
            </div>
          </section>

          {/* Typography */}
          <section className="rounded-2xl border border-ad-border bg-ad-panel p-5">
            <h3 className="font-heading text-lg font-bold text-white">Typography</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {(["headingFont", "bodyFont"] as const).map((k) => (
                <label key={k} className="block text-sm font-semibold text-ad-text">
                  {k === "headingFont" ? "Heading font" : "Body text font"}
                  <select value={b.theme[k]} onChange={(e) => setTheme({ [k]: e.target.value })} className={`${INPUT} mt-1`}>
                    {FONTS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            <p className="mt-3 text-xs text-ad-muted">The system font loads instantly. Other fonts are downloaded from Google Fonts (adds a little loading time).</p>
          </section>
        </div>

        {/* Live preview */}
        <aside className="min-w-0 2xl:sticky 2xl:top-20 2xl:self-start">
          <div className="rounded-2xl border border-ad-border bg-ad-panel p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="font-heading text-base font-bold text-white">Live preview</h3>
              <div role="group" aria-label="Preview device" className="flex rounded-full bg-ad-panel2 p-1">
                {(["desktop", "tablet", "mobile"] as const).map((d) => (
                  <button key={d} type="button" aria-pressed={device === d} onClick={() => setDevice(d)} className={`rounded-full px-2.5 py-1 text-xs capitalize ${device === d ? "bg-ad-bright text-white" : "text-ad-muted hover:text-white"}`}>
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <Preview b={b} device={device} />
            <p className="mt-3 text-xs text-ad-muted">Preview only — the website changes when you press Save &amp; publish.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ImageField } from "@/components/admin/ContentEditor";
import { Icon } from "@/components/shared/Icon";
import { OPTIONS, type SectionDesign } from "@/lib/cms/design";
import { FONTS, HEX_RE } from "@/lib/theme";

/**
 * Section design controls (the "Design" tab of the page editor). Every control writes an
 * approved value into section.design — see lib/cms/design.ts. Empty = template default.
 */

const SEL = "h-9 w-full rounded-lg border border-ad-border bg-ad-panel px-2 text-sm text-ad-text focus:border-ad-accent focus:outline-none";
type Opt = readonly (readonly [string | number, string])[];

function Group({ title, icon, children, open = false }: { title: string; icon: string; children: ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group rounded-xl border border-ad-border bg-ad-panel/60">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2.5 text-sm font-semibold text-white">
        <Icon name={icon} size={16} className="text-ad-accent" />
        {title}
        <Icon name="chevronDown" size={14} className="ml-auto text-ad-muted transition-transform group-open:rotate-180" />
      </summary>
      <div className="grid gap-3 border-t border-ad-border px-3 py-3">{children}</div>
    </details>
  );
}

function Select<V extends string | number>({ label, value, options, onChange }: { label: string; value: V | undefined; options: Opt; onChange: (v: V | undefined) => void }) {
  return (
    <label className="block text-xs font-semibold text-ad-muted">
      {label}
      <select
        value={value === undefined ? "" : String(value)}
        onChange={(e) => {
          const raw = e.target.value;
          if (raw === "") return onChange(undefined);
          const hit = options.find(([k]) => String(k) === raw);
          onChange(hit?.[0] as V);
        }}
        className={`mt-1 ${SEL}`}
      >
        <option value="">Default</option>
        {options.map(([k, l]) => (
          <option key={String(k)} value={String(k)}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}

function Color({ label, value, onChange }: { label: string; value: string | undefined; onChange: (v: string | undefined) => void }) {
  const [text, setText] = useState(value ?? "");
  useEffect(() => setText(value ?? ""), [value]);
  const full = value && value.length === 4 ? `#${value.slice(1).split("").map((c) => c + c).join("")}` : value;
  return (
    <div className="flex items-center gap-2">
      <label className="relative h-8 w-8 shrink-0 cursor-pointer overflow-hidden rounded-md ring-1 ring-ad-border" style={{ background: value ?? "repeating-conic-gradient(#26324C 0 25%, #111A2E 0 50%) 0 0/10px 10px" }}>
        <span className="sr-only">Pick {label}</span>
        <input type="color" value={full ?? "#2563EB"} onChange={(e) => onChange(e.target.value.toUpperCase())} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
      </label>
      <span className="min-w-0 flex-1 truncate text-xs font-semibold text-ad-muted">{label}</span>
      <input
        aria-label={`${label} HEX`}
        value={text}
        placeholder="Default"
        onChange={(e) => {
          const v = e.target.value.trim();
          setText(v);
          if (v === "") onChange(undefined);
          else if (HEX_RE.test(v)) onChange(v.toUpperCase());
        }}
        className={`w-[84px] rounded-md border bg-ad-panel px-2 py-1 font-mono text-xs uppercase text-ad-text placeholder:normal-case placeholder:text-ad-muted focus:outline-none ${text && !HEX_RE.test(text) ? "border-red-500" : "border-ad-border"}`}
      />
      {value ? (
        <button type="button" onClick={() => onChange(undefined)} title="Use default" className="text-ad-muted hover:text-white">
          <Icon name="close" size={12} />
        </button>
      ) : null}
    </div>
  );
}

function Range({ label, value, min, max, step = 1, unit, onChange }: { label: string; value: number | undefined; min: number; max: number; step?: number; unit: string; onChange: (v: number | undefined) => void }) {
  return (
    <label className="block text-xs font-semibold text-ad-muted">
      <span className="flex justify-between">
        {label}
        <span className="font-mono text-ad-text">
          {value === undefined ? "Default" : `${value}${unit}`}
          {value !== undefined ? (
            <button type="button" onClick={(e) => (e.preventDefault(), onChange(undefined))} className="ml-2 text-ad-muted hover:text-white" title="Use default">
              ×
            </button>
          ) : null}
        </span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value ?? Math.round((min + max) / 2)} onChange={(e) => onChange(Number(e.target.value))} className="mt-1 w-full accent-[#2E6BF2]" />
    </label>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean | undefined; onChange: (v: boolean | undefined) => void }) {
  return (
    <label className="flex items-center gap-2 text-xs font-semibold text-ad-text">
      <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked || undefined)} className="h-4 w-4 accent-[#2E6BF2]" />
      {label}
    </label>
  );
}

export function DesignPanel({ design, onChange, isSystem }: { design: SectionDesign | undefined; onChange: (d: SectionDesign | undefined) => void; isSystem?: boolean }) {
  const d = design ?? {};
  const patch = <K extends keyof SectionDesign>(k: K, v: Partial<NonNullable<SectionDesign[K]>>) => {
    const merged = { ...(d[k] ?? {}), ...v } as Record<string, unknown>;
    Object.keys(merged).forEach((x) => merged[x] === undefined && delete merged[x]);
    const next = { ...d, [k]: Object.keys(merged).length ? merged : undefined } as SectionDesign;
    (Object.keys(next) as (keyof SectionDesign)[]).forEach((x) => next[x] === undefined && delete next[x]);
    onChange(Object.keys(next).length ? next : undefined);
  };
  const t = d.typography ?? {};
  const b = d.background ?? {};
  const l = d.layout ?? {};
  const c = d.colors ?? {};
  const bt = d.button ?? {};
  const a = d.animation ?? {};
  const r = d.responsive ?? {};
  const fontOpts = FONTS.map((f) => [f.id, f.label] as const);

  return (
    <div className="grid gap-2">
      {isSystem ? <p className="rounded-lg bg-ad-panel2 p-2.5 text-xs text-ad-muted">This is a built-in block with its own design. Spacing, background, colours, typography and animation below are applied on top of it.</p> : null}

      <Group title="Typography" icon="quote" open>
        <Select label="Heading font" value={t.headingFont} options={fontOpts} onChange={(v) => patch("typography", { headingFont: v as string })} />
        <div className="grid grid-cols-2 gap-2">
          <Select label="Heading size" value={t.headingSize} options={OPTIONS.headingSize} onChange={(v) => patch("typography", { headingSize: v as never })} />
          <Select label="Heading weight" value={t.headingWeight} options={OPTIONS.headingWeight} onChange={(v) => patch("typography", { headingWeight: v as never })} />
          <Select label="Heading style" value={t.headingStyle} options={OPTIONS.headingStyle} onChange={(v) => patch("typography", { headingStyle: v as never })} />
          <Select label="Letter case" value={t.headingTransform} options={OPTIONS.headingTransform} onChange={(v) => patch("typography", { headingTransform: v as never })} />
        </div>
        <Range label="Heading letter spacing" value={t.headingLetterSpacing} min={-2} max={8} unit="" onChange={(v) => patch("typography", { headingLetterSpacing: v })} />
        <Range label="Heading line height" value={t.headingLineHeight} min={90} max={160} step={5} unit="%" onChange={(v) => patch("typography", { headingLineHeight: v })} />
        <Select label="Text font" value={t.textFont} options={fontOpts} onChange={(v) => patch("typography", { textFont: v as string })} />
        <div className="grid grid-cols-2 gap-2">
          <Select label="Text size" value={t.textSize} options={OPTIONS.textSize} onChange={(v) => patch("typography", { textSize: v as never })} />
          <Select label="Text alignment" value={t.align} options={OPTIONS.align} onChange={(v) => patch("typography", { align: v as never })} />
        </div>
        <Range label="Text line height" value={t.textLineHeight} min={120} max={200} step={5} unit="%" onChange={(v) => patch("typography", { textLineHeight: v })} />
      </Group>

      <Group title="Colours" icon="palette">
        <Color label="Heading colour" value={t.headingColor} onChange={(v) => patch("typography", { headingColor: v })} />
        <Color label="Paragraph colour" value={t.textColor} onChange={(v) => patch("typography", { textColor: v })} />
        <Color label="Link colour" value={c.link} onChange={(v) => patch("colors", { link: v })} />
        <Color label="Border colour" value={c.border} onChange={(v) => patch("colors", { border: v })} />
        <Color label="Card background" value={c.card} onChange={(v) => patch("colors", { card: v })} />
      </Group>

      <Group title="Background" icon="design">
        <Select label="Background type" value={b.type} options={OPTIONS.bgType} onChange={(v) => patch("background", { type: v as never })} />
        {b.type === "solid" ? <Color label="Colour" value={b.color} onChange={(v) => patch("background", { color: v })} /> : null}
        {b.type === "gradient" ? (
          <>
            <Color label="From" value={b.gradientFrom} onChange={(v) => patch("background", { gradientFrom: v })} />
            <Color label="To" value={b.gradientTo} onChange={(v) => patch("background", { gradientTo: v })} />
            <Range label="Angle" value={b.gradientAngle} min={0} max={360} step={15} unit="°" onChange={(v) => patch("background", { gradientAngle: v })} />
          </>
        ) : null}
        {b.type === "image" ? (
          <>
            <ImageField k="Background image" value={b.image ?? ""} onChange={(v) => patch("background", { image: v || undefined })} hint="Wide photos (1600 px+) work best." />
            <div className="grid grid-cols-2 gap-2">
              <Select label="Position" value={b.imagePosition} options={OPTIONS.imagePosition} onChange={(v) => patch("background", { imagePosition: v as never })} />
              <Select label="Size" value={b.imageSize} options={OPTIONS.imageSize} onChange={(v) => patch("background", { imageSize: v as never })} />
            </div>
            <Toggle label="Fixed while scrolling (parallax)" value={b.fixed} onChange={(v) => patch("background", { fixed: v })} />
          </>
        ) : null}
        {b.type === "video" ? (
          <label className="block text-xs font-semibold text-ad-muted">
            Video URL (.mp4 or .webm)
            <input value={b.video ?? ""} onChange={(e) => patch("background", { video: e.target.value || undefined })} placeholder="/images/uploads/clip.mp4" className={`mt-1 ${SEL} font-mono`} />
            <span className="mt-1 block font-normal">Upload in the Media Library, then paste its address. Plays muted on loop.</span>
          </label>
        ) : null}
        {b.type === "image" || b.type === "video" ? (
          <>
            <Color label="Overlay colour" value={b.overlayColor} onChange={(v) => patch("background", { overlayColor: v })} />
            <Range label="Overlay opacity" value={b.overlayOpacity} min={0} max={90} step={5} unit="%" onChange={(v) => patch("background", { overlayOpacity: v })} />
          </>
        ) : null}
      </Group>

      <Group title="Layout & spacing" icon="layers">
        <div className="grid grid-cols-2 gap-2">
          <Select label="Section height" value={l.minHeight} options={OPTIONS.minHeight} onChange={(v) => patch("layout", { minHeight: v as never })} />
          <Select label="Content width" value={l.width} options={OPTIONS.width} onChange={(v) => patch("layout", { width: v as never })} />
          <Select label="Inner spacing" value={l.paddingY} options={OPTIONS.paddingY} onChange={(v) => patch("layout", { paddingY: v as never })} />
          <Select label="Outer spacing" value={l.marginY} options={OPTIONS.marginY} onChange={(v) => patch("layout", { marginY: v as never })} />
          <Select label="Content position" value={l.alignX} options={OPTIONS.alignX} onChange={(v) => patch("layout", { alignX: v as never })} />
          <Select label="Vertical position" value={l.alignY} options={OPTIONS.alignY} onChange={(v) => patch("layout", { alignY: v as never })} />
          <Select label="Columns (cards)" value={l.columns} options={OPTIONS.columns} onChange={(v) => patch("layout", { columns: v as never })} />
          <Select label="Image side" value={l.imageSide} options={OPTIONS.imageSide} onChange={(v) => patch("layout", { imageSide: v as never })} />
          <Select label="Corners" value={l.radius} options={OPTIONS.radius} onChange={(v) => patch("layout", { radius: v as never })} />
        </div>
      </Group>

      <Group title="Buttons" icon="arrowRight">
        <Color label="Button colour" value={bt.bg} onChange={(v) => patch("button", { bg: v })} />
        <Color label="Button text" value={bt.text} onChange={(v) => patch("button", { text: v })} />
        <Color label="Hover colour" value={bt.hoverBg} onChange={(v) => patch("button", { hoverBg: v })} />
        <Color label="Border" value={bt.border} onChange={(v) => patch("button", { border: v })} />
        <div className="grid grid-cols-2 gap-2">
          <Select label="Shape" value={bt.radius} options={OPTIONS.btnRadius} onChange={(v) => patch("button", { radius: v as never })} />
          <Select label="Size" value={bt.size} options={OPTIONS.btnSize} onChange={(v) => patch("button", { size: v as never })} />
          <Select label="Position" value={bt.align} options={OPTIONS.alignX} onChange={(v) => patch("button", { align: v as never })} />
        </div>
        <p className="text-[11px] text-ad-muted">Button text and link are on the Content tab.</p>
      </Group>

      <Group title="Animation" icon="play">
        <Select label="Entrance animation (on scroll)" value={a.type} options={OPTIONS.animType} onChange={(v) => patch("animation", { type: v as never })} />
        {a.type && a.type !== "none" ? (
          <>
            <Range label="Duration" value={a.duration} min={200} max={2000} step={100} unit="ms" onChange={(v) => patch("animation", { duration: v })} />
            <Range label="Delay" value={a.delay} min={0} max={2000} step={100} unit="ms" onChange={(v) => patch("animation", { delay: v })} />
            <Toggle label="Animate cards one after another" value={a.stagger} onChange={(v) => patch("animation", { stagger: v })} />
          </>
        ) : null}
        <Select label="Card hover effect" value={a.hover} options={OPTIONS.hover} onChange={(v) => patch("animation", { hover: v as never })} />
        <p className="text-[11px] text-ad-muted">Visitors who turn on “reduce motion” on their device see no animations.</p>
      </Group>

      <Group title="Responsive" icon="layers">
        <Toggle label="Hide on phones" value={r.hideOnMobile} onChange={(v) => patch("responsive", { hideOnMobile: v })} />
        <Toggle label="Hide on tablets" value={r.hideOnTablet} onChange={(v) => patch("responsive", { hideOnTablet: v })} />
        <Toggle label="Hide on desktops" value={r.hideOnDesktop} onChange={(v) => patch("responsive", { hideOnDesktop: v })} />
        <Select label="Text alignment on phones" value={r.mobileAlign} options={OPTIONS.mobileAlign} onChange={(v) => patch("responsive", { mobileAlign: v as never })} />
        <p className="text-[11px] text-ad-muted">Sizes and columns adapt to phones automatically.</p>
      </Group>

      <button type="button" disabled={!design} onClick={() => confirm("Reset this section's design to the template default?") && onChange(undefined)} className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg border border-ad-border px-3 py-2 text-sm font-semibold text-ad-text hover:bg-ad-panel2 disabled:opacity-40">
        <Icon name="refresh" size={14} /> Reset to default design
      </button>
    </div>
  );
}

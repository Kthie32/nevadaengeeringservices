/**
 * SECTION DESIGN — the approved visual options an admin can set on any page section
 * (typography, colours, background, layout, animation, buttons, responsive).
 *
 * Nothing here is free-form CSS: every option is a preset, a bounded number or a validated HEX
 * colour, and is turned into a fixed set of CSS custom properties + data-attributes on the section
 * wrapper (components/cms/SectionShell.tsx). The matching CSS rules live in app/globals.css
 * (".cms-section …"). Mobile-safe by construction: sizes use clamp() presets, columns collapse.
 * Shared by the server (public site) and the client (editor preview) — keep it dependency-free.
 */
import { FONTS, HEX_RE } from "@/lib/theme";

export type SectionDesign = {
  typography?: {
    headingFont?: string; // FONTS id
    headingSize?: "sm" | "md" | "lg" | "xl" | "2xl";
    headingWeight?: 400 | 500 | 600 | 700 | 800 | 900;
    headingStyle?: "normal" | "italic";
    headingTransform?: "none" | "uppercase" | "capitalize";
    headingLetterSpacing?: number; // -2 … 8 (×0.01em)
    headingLineHeight?: number; // 90 … 160 (%)
    headingColor?: string;
    textFont?: string;
    textSize?: "sm" | "md" | "lg";
    textLineHeight?: number; // 120 … 200 (%)
    textColor?: string;
    align?: "left" | "center" | "right";
  };
  background?: {
    type?: "default" | "solid" | "gradient" | "image" | "video" | "none";
    color?: string;
    gradientFrom?: string;
    gradientTo?: string;
    gradientAngle?: number; // 0 … 360
    image?: string;
    imagePosition?: "center" | "top" | "bottom" | "left" | "right";
    imageSize?: "cover" | "contain";
    fixed?: boolean; // parallax-like
    video?: string; // .mp4 / .webm URL
    overlayColor?: string;
    overlayOpacity?: number; // 0 … 90
  };
  layout?: {
    minHeight?: "auto" | "sm" | "md" | "lg" | "screen";
    width?: "narrow" | "normal" | "wide" | "full";
    paddingY?: "none" | "sm" | "md" | "lg" | "xl";
    marginY?: "none" | "sm" | "md" | "lg";
    alignX?: "start" | "center" | "end";
    alignY?: "start" | "center" | "end";
    columns?: 1 | 2 | 3 | 4;
    imageSide?: "left" | "right";
    radius?: "none" | "md" | "lg";
  };
  colors?: { link?: string; border?: string; card?: string };
  button?: {
    bg?: string;
    text?: string;
    hoverBg?: string;
    border?: string;
    radius?: "pill" | "rounded" | "soft" | "square";
    size?: "sm" | "md" | "lg";
    align?: "start" | "center" | "end";
  };
  animation?: {
    type?: "none" | "fade" | "slideUp" | "slideLeft" | "slideRight" | "zoomIn" | "zoomOut" | "reveal";
    duration?: number; // 200 … 2000 ms
    delay?: number; // 0 … 2000 ms
    stagger?: boolean; // children animate one after another
    hover?: "none" | "lift" | "grow" | "glow";
  };
  responsive?: { hideOnMobile?: boolean; hideOnTablet?: boolean; hideOnDesktop?: boolean; mobileAlign?: "inherit" | "left" | "center" };
};

/* ── Option lists used by the editor (labels) and the validator ───────────────────────────── */
export const OPTIONS = {
  headingSize: [["sm", "Small"], ["md", "Medium"], ["lg", "Large"], ["xl", "Extra large"], ["2xl", "Huge"]],
  headingWeight: [[400, "Regular"], [500, "Medium"], [600, "Semibold"], [700, "Bold"], [800, "Extra bold"], [900, "Black"]],
  headingStyle: [["normal", "Normal"], ["italic", "Italic"]],
  headingTransform: [["none", "As typed"], ["uppercase", "UPPERCASE"], ["capitalize", "Capitalise Words"]],
  textSize: [["sm", "Small"], ["md", "Medium"], ["lg", "Large"]],
  align: [["left", "Left"], ["center", "Centre"], ["right", "Right"]],
  bgType: [["default", "Template default"], ["none", "None (white)"], ["solid", "Solid colour"], ["gradient", "Gradient"], ["image", "Image"], ["video", "Video"]],
  imagePosition: [["center", "Centre"], ["top", "Top"], ["bottom", "Bottom"], ["left", "Left"], ["right", "Right"]],
  imageSize: [["cover", "Fill (crop)"], ["contain", "Fit (no crop)"]],
  minHeight: [["auto", "Fit content"], ["sm", "Short (320px)"], ["md", "Medium (480px)"], ["lg", "Tall (640px)"], ["screen", "Full screen"]],
  width: [["narrow", "Narrow (760px)"], ["normal", "Normal (1200px)"], ["wide", "Wide (1440px)"], ["full", "Full width"]],
  paddingY: [["none", "None"], ["sm", "Small"], ["md", "Medium"], ["lg", "Large"], ["xl", "Extra large"]],
  marginY: [["none", "None"], ["sm", "Small"], ["md", "Medium"], ["lg", "Large"]],
  alignX: [["start", "Left"], ["center", "Centre"], ["end", "Right"]],
  alignY: [["start", "Top"], ["center", "Middle"], ["end", "Bottom"]],
  columns: [[1, "1"], [2, "2"], [3, "3"], [4, "4"]],
  imageSide: [["left", "Image left"], ["right", "Image right"]],
  radius: [["none", "Square"], ["md", "Rounded"], ["lg", "Very rounded"]],
  btnRadius: [["pill", "Pill"], ["rounded", "Rounded"], ["soft", "Slightly rounded"], ["square", "Square"]],
  btnSize: [["sm", "Small"], ["md", "Medium"], ["lg", "Large"]],
  animType: [["none", "None"], ["fade", "Fade in"], ["slideUp", "Slide up"], ["slideLeft", "Slide in from right"], ["slideRight", "Slide in from left"], ["zoomIn", "Zoom in"], ["zoomOut", "Zoom out"], ["reveal", "Reveal (wipe)"]],
  hover: [["none", "None"], ["lift", "Lift"], ["grow", "Grow"], ["glow", "Glow"]],
  mobileAlign: [["inherit", "Same as desktop"], ["left", "Left"], ["center", "Centre"]],
} as const;

const inList = <T,>(list: readonly (readonly [T, string])[], v: unknown): T | undefined => (list.some(([k]) => k === v) ? (v as T) : undefined);
const hex = (v: unknown) => (typeof v === "string" && HEX_RE.test(v.trim()) ? v.trim().toUpperCase() : undefined);
const num = (v: unknown, min: number, max: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : undefined);
const font = (v: unknown) => (typeof v === "string" && FONTS.some((f) => f.id === v) ? v : undefined);
/** Same-site paths, or https URLs without quotes/brackets (safe inside url("…")). */
const media = (v: unknown) => (typeof v === "string" && /^(\/[\w\-./%]+|https:\/\/[\w\-.]+(:\d+)?\/[^\s"'()<>\\]*)$/.test(v.trim()) ? v.trim() : undefined);
const prune = <T extends object>(o: T): T | undefined => {
  const e = Object.entries(o).filter(([, v]) => v !== undefined && v !== false);
  return e.length ? (Object.fromEntries(e) as T) : undefined;
};

/** Validates/clamps a design object from the editor. Unknown keys and unsafe values are dropped. */
export function sanitizeDesign(d: unknown): SectionDesign | undefined {
  if (!d || typeof d !== "object") return undefined;
  const x = d as SectionDesign;
  const t = x.typography ?? {};
  const b = x.background ?? {};
  const l = x.layout ?? {};
  const c = x.colors ?? {};
  const bt = x.button ?? {};
  const a = x.animation ?? {};
  const r = x.responsive ?? {};
  return prune({
    typography: prune({
      headingFont: font(t.headingFont),
      headingSize: inList(OPTIONS.headingSize, t.headingSize),
      headingWeight: inList(OPTIONS.headingWeight, t.headingWeight),
      headingStyle: inList(OPTIONS.headingStyle, t.headingStyle),
      headingTransform: inList(OPTIONS.headingTransform, t.headingTransform),
      headingLetterSpacing: num(t.headingLetterSpacing, -2, 8),
      headingLineHeight: num(t.headingLineHeight, 90, 160),
      headingColor: hex(t.headingColor),
      textFont: font(t.textFont),
      textSize: inList(OPTIONS.textSize, t.textSize),
      textLineHeight: num(t.textLineHeight, 120, 200),
      textColor: hex(t.textColor),
      align: inList(OPTIONS.align, t.align),
    }),
    background: prune({
      type: inList(OPTIONS.bgType, b.type),
      color: hex(b.color),
      gradientFrom: hex(b.gradientFrom),
      gradientTo: hex(b.gradientTo),
      gradientAngle: num(b.gradientAngle, 0, 360),
      image: media(b.image),
      imagePosition: inList(OPTIONS.imagePosition, b.imagePosition),
      imageSize: inList(OPTIONS.imageSize, b.imageSize),
      fixed: b.fixed === true ? true : undefined,
      video: typeof b.video === "string" && /\.(mp4|webm)(\?|$)/i.test(b.video) ? media(b.video) : undefined,
      overlayColor: hex(b.overlayColor),
      overlayOpacity: num(b.overlayOpacity, 0, 90),
    }),
    layout: prune({
      minHeight: inList(OPTIONS.minHeight, l.minHeight),
      width: inList(OPTIONS.width, l.width),
      paddingY: inList(OPTIONS.paddingY, l.paddingY),
      marginY: inList(OPTIONS.marginY, l.marginY),
      alignX: inList(OPTIONS.alignX, l.alignX),
      alignY: inList(OPTIONS.alignY, l.alignY),
      columns: inList(OPTIONS.columns, l.columns),
      imageSide: inList(OPTIONS.imageSide, l.imageSide),
      radius: inList(OPTIONS.radius, l.radius),
    }),
    colors: prune({ link: hex(c.link), border: hex(c.border), card: hex(c.card) }),
    button: prune({
      bg: hex(bt.bg),
      text: hex(bt.text),
      hoverBg: hex(bt.hoverBg),
      border: hex(bt.border),
      radius: inList(OPTIONS.btnRadius, bt.radius),
      size: inList(OPTIONS.btnSize, bt.size),
      align: inList(OPTIONS.alignX, bt.align),
    }),
    animation: prune({
      type: inList(OPTIONS.animType, a.type),
      duration: num(a.duration, 200, 2000),
      delay: num(a.delay, 0, 2000),
      stagger: a.stagger === true ? true : undefined,
      hover: inList(OPTIONS.hover, a.hover),
    }),
    responsive: prune({
      hideOnMobile: r.hideOnMobile === true ? true : undefined,
      hideOnTablet: r.hideOnTablet === true ? true : undefined,
      hideOnDesktop: r.hideOnDesktop === true ? true : undefined,
      mobileAlign: inList(OPTIONS.mobileAlign, r.mobileAlign),
    }),
  });
}

const fontStack = (id?: string) => FONTS.find((f) => f.id === id)?.stack;
const rgba = (h: string, opacityPct: number) => {
  let s = h.replace("#", "");
  if (s.length === 3) s = s.split("").map((ch) => ch + ch).join("");
  const n = parseInt(s, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${(opacityPct / 100).toFixed(2)})`;
};

const HEADING_SIZES = { sm: "clamp(1.4rem,1.1rem + 1vw,1.75rem)", md: "clamp(1.75rem,1.3rem + 1.6vw,2.4rem)", lg: "clamp(2.1rem,1.5rem + 2.4vw,3.2rem)", xl: "clamp(2.5rem,1.6rem + 3.4vw,4.2rem)", "2xl": "clamp(2.8rem,1.6rem + 4.6vw,5.4rem)" };
const TEXT_SIZES = { sm: "0.9375rem", md: "1.0625rem", lg: "1.25rem" };
const PAD = { none: "0px", sm: "clamp(1.5rem,1rem + 2vw,2.5rem)", md: "clamp(2.5rem,1.6rem + 3vw,4rem)", lg: "clamp(3.5rem,2rem + 5vw,6rem)", xl: "clamp(4.5rem,2.4rem + 7vw,8.5rem)" };
const MARGIN = { none: "0px", sm: "1.5rem", md: "3rem", lg: "5rem" };
const HEIGHT = { auto: "0px", sm: "320px", md: "480px", lg: "640px", screen: "100svh" };
const WIDTH = { narrow: "760px", normal: "1248px", wide: "1488px", full: "100%" };
const BTN_RADIUS = { pill: "9999px", rounded: "12px", soft: "6px", square: "0px" };
const BTN_PAD = { sm: "0.55rem 1.1rem", md: "0.8rem 1.5rem", lg: "1rem 2rem" };
const BTN_FONT = { sm: "0.875rem", md: "1rem", lg: "1.125rem" };

export type ShellProps = { style: Record<string, string>; attrs: Record<string, string>; bgImage?: string; video?: string; overlay?: string };

/** Turns a design into CSS custom properties + data-attributes for the section wrapper. */
export function designToShell(d: SectionDesign | undefined): ShellProps {
  const style: Record<string, string> = {};
  const attrs: Record<string, string> = {};
  if (!d) return { style, attrs };
  const t = d.typography ?? {};
  const set = (flag: string, v: string | undefined, cssVar: string) => {
    if (v === undefined) return;
    style[cssVar] = v;
    attrs[`data-${flag}`] = "";
  };
  set("hf", fontStack(t.headingFont), "--s-h-font");
  set("hs", t.headingSize ? HEADING_SIZES[t.headingSize] : undefined, "--s-h-size");
  set("hw", t.headingWeight ? String(t.headingWeight) : undefined, "--s-h-weight");
  set("hi", t.headingStyle, "--s-h-style");
  set("ht", t.headingTransform, "--s-h-transform");
  set("hl", t.headingLetterSpacing !== undefined ? `${t.headingLetterSpacing / 100}em` : undefined, "--s-h-ls");
  set("hlh", t.headingLineHeight !== undefined ? `${t.headingLineHeight / 100}` : undefined, "--s-h-lh");
  set("hc", t.headingColor, "--s-h-color");
  set("tf", fontStack(t.textFont), "--s-t-font");
  set("ts", t.textSize ? TEXT_SIZES[t.textSize] : undefined, "--s-t-size");
  set("tlh", t.textLineHeight !== undefined ? `${t.textLineHeight / 100}` : undefined, "--s-t-lh");
  set("tc", t.textColor, "--s-t-color");
  if (t.align) attrs["data-align"] = t.align;

  const c = d.colors ?? {};
  set("lc", c.link, "--s-link");
  set("bc", c.border, "--s-border");
  set("cc", c.card, "--s-card");

  const b = d.background ?? {};
  let bgImage: string | undefined;
  let video: string | undefined;
  if (b.type === "none") {
    style.background = "#FFFFFF";
    attrs["data-bg"] = "custom";
  } else if (b.type === "solid" && b.color) {
    style.background = b.color;
    attrs["data-bg"] = "custom";
  } else if (b.type === "gradient" && b.gradientFrom && b.gradientTo) {
    style.background = `linear-gradient(${b.gradientAngle ?? 135}deg, ${b.gradientFrom}, ${b.gradientTo})`;
    attrs["data-bg"] = "custom";
  } else if (b.type === "image" && b.image) {
    bgImage = b.image;
    style.backgroundColor = b.color ?? "#0A1F6B";
    attrs["data-bg"] = "custom";
    style["--s-bg-pos"] = b.imagePosition ?? "center";
    style["--s-bg-size"] = b.imageSize ?? "cover";
    if (b.fixed) attrs["data-bg-fixed"] = "";
  } else if (b.type === "video" && b.video) {
    video = b.video;
    style.backgroundColor = b.color ?? "#0A1F6B";
    attrs["data-bg"] = "custom";
  }
  const overlay = (bgImage || video) && b.overlayColor && (b.overlayOpacity ?? 0) > 0 ? rgba(b.overlayColor, b.overlayOpacity ?? 0) : undefined;

  const l = d.layout ?? {};
  set("pad", l.paddingY ? PAD[l.paddingY] : undefined, "--s-pad");
  set("mar", l.marginY ? MARGIN[l.marginY] : undefined, "--s-mar");
  set("mh", l.minHeight && l.minHeight !== "auto" ? HEIGHT[l.minHeight] : undefined, "--s-min-h");
  set("w", l.width ? WIDTH[l.width] : undefined, "--s-width");
  if (l.alignX) attrs["data-ax"] = l.alignX;
  if (l.alignY) attrs["data-ay"] = l.alignY;
  if (l.columns) style["--s-cols"] = String(l.columns);
  if (l.radius) attrs["data-radius"] = l.radius;

  const bt = d.button ?? {};
  set("bbg", bt.bg, "--s-btn-bg");
  set("btx", bt.text, "--s-btn-text");
  set("bhv", bt.hoverBg, "--s-btn-hover");
  set("bbd", bt.border, "--s-btn-border");
  set("brd", bt.radius ? BTN_RADIUS[bt.radius] : undefined, "--s-btn-radius");
  if (bt.size) {
    style["--s-btn-pad"] = BTN_PAD[bt.size];
    style["--s-btn-font"] = BTN_FONT[bt.size];
    attrs["data-bsz"] = "";
  }
  if (bt.align) attrs["data-bal"] = bt.align;

  const a = d.animation ?? {};
  if (a.type && a.type !== "none") {
    attrs["data-anim-type"] = a.type;
    style["--s-anim-dur"] = `${a.duration ?? 700}ms`;
    style["--s-anim-delay"] = `${a.delay ?? 0}ms`;
    if (a.stagger) attrs["data-anim-stagger"] = "";
  }
  if (a.hover && a.hover !== "none") attrs["data-hover"] = a.hover;

  const r = d.responsive ?? {};
  if (r.hideOnMobile) attrs["data-hide-m"] = "";
  if (r.hideOnTablet) attrs["data-hide-t"] = "";
  if (r.hideOnDesktop) attrs["data-hide-d"] = "";
  if (r.mobileAlign && r.mobileAlign !== "inherit") attrs["data-malign"] = r.mobileAlign;

  return { style, attrs, bgImage, video, overlay };
}

import type { SVGProps } from "react";
import {
  Archive, ArrowRight, Award, BadgeCheck, BatteryCharging, BrickWall, Cable, CalendarCheck, Check, ChevronDown, ClipboardCheck, Clock, Cog,
  Copy, Disc3, DraftingCompass, Download, Droplets, Ear, ExternalLink, Eye, EyeOff, Factory, Fan, FileText, Filter, Flame, Folder, Footprints,
  Gauge, Glasses, GripVertical, Hammer, Hand, Handshake, HardHat, Headset, History, IndentDecrease, IndentIncrease, Layers, LayoutTemplate,
  Leaf, Lightbulb, Link2, ListTree, Mail, MapPin, Menu, MessageCircle, Nut, Package, Palette, Phone, Play, PlugZap, Plus, Quote, Redo2, RefreshCw,
  Search, Settings, ShieldCheck, Shirt, Star, Target, Trash2, Truck, Undo2, Upload, Users, Wind, Wrench, X, Zap,
  type LucideIcon,
} from "lucide-react";

/**
 * ICONS — real, recognisable icons from the Lucide library (lucide.dev), plus filled brand logos.
 * Use by name: <Icon name="hardHat" size={18} />. Names are stored in content (services, products,
 * reasons…) and chosen in the admin's icon picker. Decorative by default (aria-hidden); pass
 * `title` to make an icon meaningful. Default size is small (20px).
 */
const LUCIDE: Record<string, LucideIcon> = {
  // engineering & industry
  hardHat: HardHat, ppe: HardHat, shield: ShieldCheck, consult: ClipboardCheck, clipboard: ClipboardCheck, civil: BrickWall, bricks: BrickWall,
  design: DraftingCompass, compass: DraftingCompass, weld: Flame, flame: Flame, hvac: Fan, fan: Fan, wind: Wind, machine: Cog, cog: Cog,
  gear: Settings, maintenance: CalendarCheck, calendar: CalendarCheck, wrench: Wrench, hammer: Hammer, factory: Factory, box: Package,
  layers: Layers, bearing: Disc3, nut: Nut, chain: Link2, filter: Filter, droplet: Droplets, cable: Cable, plug: PlugZap, zap: Zap,
  battery: BatteryCharging, gauge: Gauge, truck: Truck, glasses: Glasses, gloves: Hand, boots: Footprints, vest: Shirt, ear: Ear,
  lightbulb: Lightbulb, target: Target,
  // values & people
  award: Award, badge: BadgeCheck, users: Users, handshake: Handshake, leaf: Leaf, headset: Headset, star: Star, quote: Quote,
  // contact
  phone: Phone, mail: Mail, chat: MessageCircle, pin: MapPin, clock: Clock,
  // interface
  menu: Menu, close: X, refresh: RefreshCw, undo: Undo2, redo: Redo2, external: ExternalLink, eye: Eye, eyeOff: EyeOff, copy: Copy,
  history: History, palette: Palette, template: LayoutTemplate, drag: GripVertical, tree: ListTree, play: Play, trash: Trash2,
  file: FileText, folder: Folder, search: Search, indent: IndentIncrease, outdent: IndentDecrease, archive: Archive,
  chevronDown: ChevronDown, arrowRight: ArrowRight, check: Check, download: Download, upload: Upload, plus: Plus,
};

/** Hand-drawn glyphs where Lucide has no equivalent (stroke style matches Lucide). */
const strokePaths: Record<string, JSX.Element> = {
  solar: (<><rect x="3" y="4" width="18" height="12" rx="1" /><path d="M3 10h18M9 4v12M15 4v12M12 16v4M8 20h8" /></>),
};

/** Brand glyphs (filled). */
const fillPaths: Record<string, JSX.Element> = {
  whatsapp: (<path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35ZM12.04 21.5h-.01a9.46 9.46 0 0 1-4.82-1.32l-.35-.21-3.58.94.96-3.49-.23-.36a9.43 9.43 0 0 1-1.45-5.03c0-5.22 4.25-9.47 9.48-9.47 2.53 0 4.91.99 6.7 2.78a9.41 9.41 0 0 1 2.77 6.7c0 5.22-4.25 9.46-9.47 9.46Zm8.06-17.53A11.32 11.32 0 0 0 12.04.63C5.76.63.65 5.74.65 12.02c0 2.01.52 3.97 1.52 5.69L.55 23.6l6.03-1.58a11.37 11.37 0 0 0 5.45 1.39h.01c6.28 0 11.39-5.11 11.39-11.39 0-3.04-1.18-5.9-3.33-8.05Z" />),
  facebook: (<path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07Z" />),
  linkedin: (<path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />),
  instagram: (<path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.72 3.72 0 0 1-1.38-.9 3.72 3.72 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16ZM12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63c-.79.3-1.46.72-2.13 1.38A5.88 5.88 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.3.79.72 1.46 1.38 2.13.67.66 1.34 1.08 2.13 1.38.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.88 5.88 0 0 0 2.13-1.38 5.88 5.88 0 0 0 1.38-2.13c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.88 5.88 0 0 0-1.38-2.13A5.88 5.88 0 0 0 19.86.63C19.1.33 18.22.13 16.95.07 15.67.01 15.26 0 12 0Zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.4-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88Z" />),
  x: (<path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.96 6.82H1.68l7.73-8.84L1.25 2.25h6.82l4.71 6.23 5.46-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" />),
  youtube: (<path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81ZM9.55 15.57V8.43L15.82 12l-6.27 3.57Z" />),
  tiktok: (<path d="M12.53.02C13.84 0 15.14.01 16.44 0c.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07Z" />),
};


/** Every available icon name (used by the admin dashboard's icon picker). */
export const iconNames: string[] = Array.from(new Set([...Object.keys(LUCIDE), ...Object.keys(strokePaths), ...Object.keys(fillPaths)])).sort();

export function Icon({ name, size = 20, title, className, strokeWidth = 1.75, ...rest }: { name: string; size?: number; title?: string } & SVGProps<SVGSVGElement>) {
  const a11y = { role: title ? "img" : undefined, "aria-hidden": title ? undefined : true, focusable: "false" as const };
  const L = LUCIDE[name];
  if (L) {
    return (
      <L size={size} strokeWidth={Number(strokeWidth)} className={className} {...a11y} {...(rest as object)}>
        {title ? <title>{title}</title> : null}
      </L>
    );
  }
  const fill = fillPaths[name];
  const stroke = strokePaths[name];
  if (!fill && !stroke) {
    const Fallback = LUCIDE.gear;
    return <Fallback size={size} strokeWidth={Number(strokeWidth)} className={className} {...a11y} />;
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...a11y}
      {...(fill
        ? { fill: "currentColor" }
        : { fill: "none", stroke: "currentColor", strokeWidth, strokeLinecap: "round" as const, strokeLinejoin: "round" as const })}
      {...rest}
    >
      {title ? <title>{title}</title> : null}
      {fill ?? stroke}
    </svg>
  );
}

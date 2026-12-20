import type { CSSProperties, ReactNode } from "react";
import { designToShell, type SectionDesign } from "@/lib/cms/design";

/**
 * Wraps one page section and applies its admin design settings (see lib/cms/design.ts and the
 * ".cms-section" rules in globals.css). With no design set, it adds nothing visible, so the
 * section keeps its template look. Works on the server and inside the editor preview.
 */
export function SectionShell({ design, id, children }: { design?: SectionDesign; id?: string; children: ReactNode }) {
  const { style, attrs, bgImage, video, overlay } = designToShell(design);
  return (
    <div id={id} className="cms-section" style={style as CSSProperties} {...attrs}>
      {bgImage ? <div aria-hidden="true" className="cms-bg-image" style={{ backgroundImage: `url("${bgImage}")` }} /> : null}
      {video ? <video aria-hidden="true" className="cms-bg-video" src={video} autoPlay muted loop playsInline preload="metadata" /> : null}
      {overlay ? <div aria-hidden="true" className="cms-overlay" style={{ background: overlay }} /> : null}
      <div className="cms-inner cms-anim-target">{children}</div>
    </div>
  );
}

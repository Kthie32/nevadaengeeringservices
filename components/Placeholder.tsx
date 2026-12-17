import { SHOW_PLACEHOLDERS } from "@/lib/config";

/**
 * Marks content the client must supply. Dashed orange border so it is obvious in review.
 * Hidden entirely when NEXT_PUBLIC_SHOW_PLACEHOLDERS=false.
 * Every label used is listed in PLACEHOLDERS.md.
 */
export function Placeholder({
  label,
  className = "",
  inline = false,
  onDark = false,
}: {
  label: string;
  className?: string;
  inline?: boolean;
  onDark?: boolean;
}) {
  if (!SHOW_PLACEHOLDERS) return null;
  const Tag = inline ? "span" : "div";
  const tone = onDark ? "bg-white/5 text-white/85" : "bg-[#F7931E]/5 text-ink-muted";
  return (
    <Tag
      data-placeholder={label}
      className={`${inline ? "inline-flex" : "flex"} items-center justify-center rounded-btn border-2 border-dashed border-[#F7931E] px-4 py-2 text-center text-sm font-medium ${tone} ${className}`}
    >
      <span>
        <span className={`font-semibold ${onDark ? "text-[#F7931E]" : "text-[#9A4F00]"}`}>Placeholder: </span>
        {label}
      </span>
    </Tag>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/shared/Icon";
import type { Announcement } from "@/content/announcements";

const STYLES: Record<Announcement["style"], string> = {
  brand: "bg-royal text-white",
  accent: "bg-accent text-on-accent",
  warning: "bg-amber-400 text-black",
  dark: "bg-royal-deep text-white",
};

/** Site-wide announcement strip (Admin → Content → Announcements). Dismissal is remembered per message. */
export function AnnouncementBar({ a }: { a: Announcement }) {
  const key = `nes-ann-${a.text.length}-${a.text.slice(0, 24)}`;
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    try {
      if (localStorage.getItem(key) === "1") setHidden(true);
    } catch {
      /* storage blocked */
    }
  }, [key]);
  if (hidden) return null;
  const href = /^(\/(?!\/)|https:\/\/|tel:|mailto:)/.test(a.linkHref) ? a.linkHref : "";
  return (
    <div role="region" aria-label="Announcement" className={`${STYLES[a.style] ?? STYLES.brand} text-sm`}>
      <div className="container flex min-h-10 items-center justify-center gap-3 py-2 text-center">
        <p>
          {a.text}
          {href && a.linkLabel ? (
            <>
              {" "}
              <Link href={href} className="font-semibold underline underline-offset-2 hover:no-underline">
                {a.linkLabel}
              </Link>
            </>
          ) : null}
        </p>
        {a.dismissible ? (
          <button
            type="button"
            aria-label="Dismiss announcement"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full hover:bg-black/10"
            onClick={() => {
              setHidden(true);
              try {
                localStorage.setItem(key, "1");
              } catch {
                /* storage blocked */
              }
            }}
          >
            <Icon name="close" size={14} />
          </button>
        ) : null}
      </div>
    </div>
  );
}

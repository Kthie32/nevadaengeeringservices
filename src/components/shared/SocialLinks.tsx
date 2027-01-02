import { Icon } from "@/components/shared/Icon";
import type { SocialNetwork } from "@/content/social";

const labels: Record<SocialNetwork, string> = {
  facebook: "Facebook",
  linkedin: "LinkedIn",
  instagram: "Instagram",
  x: "X (Twitter)",
  youtube: "YouTube",
  tiktok: "TikTok",
};

/**
 * A URL counts as "real" only if it points to a specific profile — i.e. has a path beyond the bare
 * domain. This blocks the old placeholder links (https://facebook.com, https://youtube.com, ftwitter.com).
 */
export function isRealProfileUrl(url: string | undefined): url is string {
  if (!url) return false;
  try {
    const u = new URL(url);
    const knownHosts = /(^|\.)(facebook|linkedin|instagram|x|twitter|youtube|tiktok)\.com$/;
    return u.protocol === "https:" && knownHosts.test(u.hostname) && u.pathname.replace(/\/+$/, "").length > 1;
  } catch {
    return false;
  }
}

/** Renders icons ONLY for networks with a real URL. Renders nothing if none. */
export function SocialLinks({
  links,
  size = 18,
  className = "",
  itemClassName = "",
  owner = "Nevada Engineering",
}: {
  links: Partial<Record<SocialNetwork, string>>;
  size?: number;
  className?: string;
  itemClassName?: string;
  owner?: string;
}) {
  const real = (Object.entries(links) as [SocialNetwork, string][]).filter(([, url]) => isRealProfileUrl(url));
  if (real.length === 0) return null;
  return (
    <ul className={`flex items-center gap-2 ${className}`}>
      {real.map(([network, url]) => (
        <li key={network}>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors ${itemClassName}`}
            aria-label={`${owner} on ${labels[network]} (opens in a new tab)`}
          >
            <Icon name={network} size={size} />
          </a>
        </li>
      ))}
    </ul>
  );
}

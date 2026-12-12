import { profile } from "@/content/site";

/**
 * The site's public address: NEXT_PUBLIC_SITE_URL if set (e.g. a custom domain),
 * otherwise the confirmed live address in site.ts (profile.url).
 */
export function getSiteUrl(): URL | null {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim() || profile.url;
  if (!raw) return null;
  try {
    return new URL(raw);
  } catch {
    return null;
  }
}

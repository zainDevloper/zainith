import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";

/** Lists the home page once a real domain is configured (NEXT_PUBLIC_SITE_URL). */
export default function sitemap(): MetadataRoute.Sitemap {
  const site = getSiteUrl();
  return site ? [{ url: site.toString(), changeFrequency: "monthly", priority: 1 }] : [];
}

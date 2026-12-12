import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  const site = getSiteUrl();
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    // Only point to a sitemap when a real domain has been configured.
    ...(site ? { sitemap: new URL("/sitemap.xml", site).toString() } : {}),
  };
}

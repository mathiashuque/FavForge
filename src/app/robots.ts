import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo/site-url";

/**
 * `robots.txt` is a crawling *preference*, not access control: `/api/` is disallowed here purely
 * to keep crawlers off implementation detail, not because it is otherwise protected. The actual
 * generation/check routes remain reachable by direct request, same as before this file existed.
 */
export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/api/",
    },
    sitemap: siteUrl ? `${siteUrl}/sitemap.xml` : undefined,
  };
}

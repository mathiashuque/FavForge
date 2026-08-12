import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n/config";
import { checkerPath, generatorPath, landingPath } from "@/lib/i18n/routes";
import { getSiteUrl } from "@/lib/seo/site-url";

/**
 * Only the stable, indexable canonical surfaces: landing, generator, and checker in both locales.
 * The ready workspace is transient/result-dependent (`noindex`) and deliberately excluded, as are
 * API paths, Blob result URLs, and legacy `/en`-prefixed redirect aliases.
 *
 * The sitemap protocol requires fully-qualified URLs, so this returns no entries at all — rather
 * than guessing a domain — until a valid `SITE_URL` is configured.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  if (!siteUrl) return [];

  const paths = locales.flatMap((locale) => [landingPath(locale), generatorPath(locale), checkerPath(locale)]);

  return paths.map((path) => ({ url: `${siteUrl}${path}` }));
}

import type { Metadata } from "next";
import { locales, type Locale } from "@/lib/i18n/config";

export const SITE_NAME = "FavForge";

/** The file-convention social preview image, also reachable directly at this path. */
const OG_IMAGE = { url: "/opengraph-image.png", width: 1200, height: 630 };

/** Open Graph's `og:locale` wants an underscore territory code; there is no bare "en"/"es" form in the spec. */
const OPEN_GRAPH_LOCALE: Record<Locale, string> = { en: "en_US", es: "es_ES" };

export function openGraphLocale(locale: Locale): string {
  return OPEN_GRAPH_LOCALE[locale];
}

export function openGraphAlternateLocales(locale: Locale): string[] {
  return locales.filter((candidate) => candidate !== locale).map((candidate) => OPEN_GRAPH_LOCALE[candidate]);
}

type PublicPageMetadataInput = {
  locale: Locale;
  /** This locale's canonical path, e.g. "/checker" or "/es/checker". */
  path: string;
  /** The same surface's path in every locale, for reciprocal hreflang alternates. */
  pathsByLocale: Record<Locale, string>;
  title: string;
  description: string;
  /** False for transient, result-dependent pages (the ready workspace) that must never be indexed. */
  indexable: boolean;
};

/**
 * Builds one public page's `Metadata`: title/description, canonical + reciprocal en/es alternates
 * (with an x-default pointing at that surface's English variant), a full Open Graph/Twitter payload,
 * and an explicit robots directive.
 *
 * Next.js does NOT deep-merge nested `openGraph`/`twitter` objects between a layout and a page —
 * a page that sets its own `openGraph` replaces the root layout's wholesale, dropping siteName,
 * type, and the social image unless the page repeats them. So every field is set here explicitly
 * rather than left to inheritance.
 */
export function buildPublicPageMetadata({ locale, path, pathsByLocale, title, description, indexable }: PublicPageMetadataInput): Metadata {
  const languages: Record<string, string> = { "x-default": pathsByLocale.en };
  for (const candidate of locales) languages[candidate] = pathsByLocale[candidate];

  return {
    title,
    description,
    alternates: { canonical: path, languages },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      type: "website",
      locale: openGraphLocale(locale),
      alternateLocale: openGraphAlternateLocales(locale),
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE.url],
    },
    robots: indexable ? { index: true, follow: true } : { index: false, follow: false },
  };
}

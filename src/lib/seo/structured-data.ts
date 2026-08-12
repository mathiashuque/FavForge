import type { Locale } from "@/lib/i18n/config";
import { landingPath } from "@/lib/i18n/routes";

export type WebApplicationJsonLd = {
  "@context": "https://schema.org";
  "@type": "WebApplication";
  name: string;
  description: string;
  applicationCategory: string;
  inLanguage: Locale;
  url?: string;
};

/**
 * Truthful `WebApplication` structured data for the landing page only: current product name,
 * localized description, and (when a production `SITE_URL` is configured) its real canonical URL.
 * No pricing, ratings, reviews, or organization/person facts — none of that is real data.
 */
export function buildWebApplicationJsonLd(locale: Locale, description: string, siteUrl: string | undefined): WebApplicationJsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "FavForge",
    description,
    applicationCategory: "DeveloperApplication",
    inLanguage: locale,
    ...(siteUrl ? { url: `${siteUrl}${landingPath(locale)}` } : {}),
  };
}

/** Escapes `<` so the JSON-LD payload can never prematurely close its containing `<script>` tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

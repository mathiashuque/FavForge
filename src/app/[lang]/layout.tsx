import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { displayFont, monoFont, sansFont } from "@/app/fonts";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { openGraphAlternateLocales, openGraphLocale, SITE_NAME } from "@/lib/seo/metadata";
import { getMetadataBase } from "@/lib/seo/site-url";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import "../globals.css";
import { resolveLocale } from "./locale";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfbfc" },
    { media: "(prefers-color-scheme: dark)", color: "#16181d" },
  ],
};

type LayoutProps = { children: ReactNode; params: Promise<{ lang: string }> };

/**
 * Root metadata baseline: `metadataBase` (absolute URLs whenever a production `SITE_URL` is
 * configured, relative otherwise), a default title/description, and Open Graph/Twitter/robots
 * defaults. Next.js does NOT deep-merge nested `openGraph`/`twitter` objects between a layout and
 * a page — a page that sets its own replaces this wholesale — so every real page's
 * `generateMetadata` (via `buildPublicPageMetadata`) repeats siteName/type/image rather than
 * relying on inheritance. This root value only ever applies to a route that has no metadata of
 * its own (e.g. Next's internal not-found within this locale tree).
 */
export async function generateMetadata({ params }: Pick<LayoutProps, "params">): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { landing } = getDictionary(locale);

  return {
    applicationName: SITE_NAME,
    title: landing.metadata.title,
    description: landing.metadata.description,
    metadataBase: getMetadataBase(),
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: openGraphLocale(locale),
      alternateLocale: openGraphAlternateLocales(locale),
    },
    twitter: {
      card: "summary_large_image",
    },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps) {
  const locale = await resolveLocale(params);
  const { footer } = getDictionary(locale);

  return (
    // The inline script may add `data-theme` before React hydrates.
    <html lang={locale} suppressHydrationWarning className={`${displayFont.variable} ${sansFont.variable} ${monoFont.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <MotionProvider>
          {children}
          <SiteFooter dictionary={footer} />
        </MotionProvider>
      </body>
    </html>
  );
}

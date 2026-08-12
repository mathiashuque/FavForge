import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/LandingPage";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { landingPath } from "@/lib/i18n/routes";
import { buildPublicPageMetadata } from "@/lib/seo/metadata";
import { getSiteUrl } from "@/lib/seo/site-url";
import { buildWebApplicationJsonLd, serializeJsonLd } from "@/lib/seo/structured-data";
import { resolveLocale } from "./locale";

type PageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { landing } = getDictionary(locale);

  return buildPublicPageMetadata({
    locale,
    path: landingPath(locale),
    pathsByLocale: { en: landingPath("en"), es: landingPath("es") },
    title: landing.metadata.title,
    description: landing.metadata.description,
    indexable: true,
  });
}

export default async function Page({ params }: PageProps) {
  const locale = await resolveLocale(params);
  const dictionary = getDictionary(locale);
  const jsonLd = buildWebApplicationJsonLd(locale, dictionary.landing.metadata.description, getSiteUrl());

  return (
    <>
      {/* serializeJsonLd escapes "<" so this can never break out of the script tag; content is our own static dictionary copy. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <LandingPage locale={locale} dictionary={dictionary} />
    </>
  );
}

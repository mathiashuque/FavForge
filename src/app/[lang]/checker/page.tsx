import type { Metadata } from "next";
import { CheckerPage } from "@/components/checker/CheckerPage";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { checkerPath } from "@/lib/i18n/routes";
import { buildPublicPageMetadata } from "@/lib/seo/metadata";
import { resolveLocale } from "../locale";

type PageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { checker } = getDictionary(locale);

  return buildPublicPageMetadata({
    locale,
    path: checkerPath(locale),
    pathsByLocale: { en: checkerPath("en"), es: checkerPath("es") },
    title: checker.metadata.title,
    description: checker.metadata.description,
    indexable: true,
  });
}

export default async function Page({ params }: PageProps) {
  const locale = await resolveLocale(params);
  return <CheckerPage locale={locale} dictionary={getDictionary(locale)} />;
}

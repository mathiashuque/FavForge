import type { Metadata } from "next";
import { CheckerPage } from "@/components/checker/CheckerPage";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { checkerPath } from "@/lib/i18n/routes";
import { resolveLocale } from "../locale";

type PageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { checker } = getDictionary(locale);

  return {
    title: checker.metadata.title,
    description: checker.metadata.description,
    alternates: { canonical: checkerPath(locale), languages: { en: "/checker", es: "/es/checker" } },
  };
}

export default async function Page({ params }: PageProps) {
  const locale = await resolveLocale(params);
  return <CheckerPage locale={locale} dictionary={getDictionary(locale)} />;
}

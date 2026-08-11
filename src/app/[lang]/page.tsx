import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/LandingPage";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { landingPath } from "@/lib/i18n/routes";
import { resolveLocale } from "./locale";

type PageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { landing } = getDictionary(locale);

  return {
    title: landing.metadata.title,
    description: landing.metadata.description,
    alternates: { canonical: landingPath(locale), languages: { en: "/", es: "/es" } },
  };
}

export default async function Page({ params }: PageProps) {
  const locale = await resolveLocale(params);
  return <LandingPage locale={locale} dictionary={getDictionary(locale)} />;
}

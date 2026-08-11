import type { Metadata } from "next";
import { GeneratorPage } from "@/components/generator/GeneratorPage";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { generatorPath } from "@/lib/i18n/routes";
import { resolveLocale } from "../locale";

type PageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { generator } = getDictionary(locale);

  return {
    title: generator.metadata.title,
    description: generator.metadata.description,
    alternates: { canonical: generatorPath(locale), languages: { en: "/generator", es: "/es/generator" } },
  };
}

export default async function Page({ params }: PageProps) {
  const locale = await resolveLocale(params);
  return <GeneratorPage locale={locale} dictionary={getDictionary(locale)} />;
}

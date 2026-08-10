import type { Metadata } from "next";
import { GeneratorPage } from "@/components/generator/GeneratorPage";
import { getDictionary } from "@/lib/i18n/dictionaries";

export function generateMetadata(): Metadata {
  const { generator } = getDictionary("es");
  return {
    title: generator.metadata.title,
    description: generator.metadata.description,
    alternates: { canonical: "/es/generator", languages: { en: "/generator", es: "/es/generator" } },
  };
}

export default function Page() {
  return <GeneratorPage locale="es" dictionary={getDictionary("es")} />;
}

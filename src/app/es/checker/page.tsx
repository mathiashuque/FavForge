import type { Metadata } from "next";
import { CheckerPage } from "@/components/checker/CheckerPage";
import { getDictionary } from "@/lib/i18n/dictionaries";

export function generateMetadata(): Metadata {
  const { checker } = getDictionary("es");
  return {
    title: checker.metadata.title,
    description: checker.metadata.description,
    alternates: { canonical: "/es/checker", languages: { en: "/checker", es: "/es/checker" } },
  };
}

export default function Page() {
  return <CheckerPage locale="es" dictionary={getDictionary("es")} />;
}

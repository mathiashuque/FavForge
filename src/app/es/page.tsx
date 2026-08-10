import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/LandingPage";
import { getDictionary } from "@/lib/i18n/dictionaries";

export function generateMetadata(): Metadata {
  const { landing } = getDictionary("es");
  return {
    title: landing.metadata.title,
    description: landing.metadata.description,
    alternates: { canonical: "/es", languages: { en: "/", es: "/es" } },
  };
}

export default function Page() {
  return <LandingPage locale="es" dictionary={getDictionary("es")} />;
}

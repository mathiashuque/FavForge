import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { Header } from "@/components/layout/Header";
import { ReadyWorkspace } from "@/components/ready/ReadyWorkspace";
import { getDictionary } from "@/lib/i18n/dictionaries";
export function generateMetadata(): Metadata { const { ready } = getDictionary("es"); return { title: ready.metadata.title, description: ready.metadata.description, alternates: { canonical: "/es/tu-favicon-esta-listo", languages: { en: "/your-favicon-is-ready", es: "/es/tu-favicon-esta-listo" } } }; }
export default async function Page({ searchParams }: { searchParams: Promise<{ result?: string }> }) { const query = await searchParams; const dictionary = getDictionary("es"); return <><Header locale="es" surface="ready" dictionary={dictionary.navigation} query={query.result ? `result=${encodeURIComponent(query.result)}` : undefined} /><main id="main"><Container className="py-10"><ReadyWorkspace locale="es" resultId={query.result} dictionary={dictionary} /></Container></main></>; }

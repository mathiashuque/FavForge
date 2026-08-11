import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { Header } from "@/components/layout/Header";
import { ReadyWorkspace } from "@/components/ready/ReadyWorkspace";
import { getDictionary } from "@/lib/i18n/dictionaries";
export function generateMetadata(): Metadata { const { ready } = getDictionary("en"); return { title: ready.metadata.title, description: ready.metadata.description, alternates: { canonical: "/your-favicon-is-ready", languages: { en: "/your-favicon-is-ready", es: "/es/tu-favicon-esta-listo" } } }; }
export default async function Page({ searchParams }: { searchParams: Promise<{ result?: string }> }) { const query = await searchParams; const dictionary = getDictionary("en"); return <><Header locale="en" surface="ready" dictionary={dictionary.navigation} query={query.result ? `result=${encodeURIComponent(query.result)}` : undefined} /><main id="main"><Container className="py-10"><ReadyWorkspace locale="en" resultId={query.result} dictionary={dictionary} /></Container></main></>; }

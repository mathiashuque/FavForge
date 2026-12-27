import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/Container";
import { Header } from "@/components/layout/Header";
import { ReadyWorkspace } from "@/components/ready/ReadyWorkspace";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { readyPath } from "@/lib/i18n/routes";
import { buildPublicPageMetadata } from "@/lib/seo/metadata";
import { resolveLocale } from "../locale";

type PageProps = {
  params: Promise<{ lang: string; readySlug: string }>;
  searchParams: Promise<{ result?: string }>;
};

async function resolveReadyLocale(params: PageProps["params"]) {
  const { readySlug, ...localeParams } = await params;
  const locale = await resolveLocale(Promise.resolve(localeParams));
  const expectedSlug = locale === "en" ? "your-favicon-is-ready" : "tu-favicon-esta-listo";

  if (readySlug !== expectedSlug) {
    notFound();
  }

  return locale;
}

export async function generateMetadata({ params }: Pick<PageProps, "params">): Promise<Metadata> {
  const locale = await resolveReadyLocale(params);
  const { ready } = getDictionary(locale);

  return buildPublicPageMetadata({
    locale,
    path: readyPath(locale),
    pathsByLocale: { en: readyPath("en"), es: readyPath("es") },
    title: ready.metadata.title,
    description: ready.metadata.description,
    indexable: false,
  });
}

export default async function Page({ params, searchParams }: PageProps) {
  const [locale, query] = await Promise.all([resolveReadyLocale(params), searchParams]);
  const dictionary = getDictionary(locale);
  const queryString = query.result ? `result=${encodeURIComponent(query.result)}` : undefined;

  return (
    <>
      <Header locale={locale} surface="ready" dictionary={dictionary.navigation} query={queryString} />
      <main id="main">
        <Container className="py-10 sm:py-14">
          <ReadyWorkspace locale={locale} resultId={query.result} dictionary={dictionary} />
        </Container>
      </main>
    </>
  );
}

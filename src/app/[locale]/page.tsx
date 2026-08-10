import { notFound } from "next/navigation";
import { EditorShell } from "@/components/editor/EditorShell";
import { Container } from "@/components/layout/Container";
import { Header } from "@/components/layout/Header";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

type HomeProps = { params: Promise<{ locale: string }> };

export default async function Home({ params }: HomeProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = getDictionary(locale);

  return (
    <>
      <Header locale={locale} dictionary={dictionary.navigation} />
      <main id="main">
        <Container className="py-12 sm:py-16">
          <section className="mb-9 max-w-2xl sm:mb-11">
            <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-orange-700">{dictionary.hero.eyebrow}</p>
            <h1 className="text-4xl font-semibold tracking-[-0.04em] text-zinc-950 sm:text-5xl">{dictionary.hero.title}</h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-zinc-600 sm:text-lg">{dictionary.hero.description}</p>
          </section>
          <EditorShell dictionary={dictionary} />
        </Container>
      </main>
    </>
  );
}

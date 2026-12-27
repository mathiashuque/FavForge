import { EditorShell } from "@/components/editor/EditorShell";
import { Container } from "@/components/layout/Container";
import { Header } from "@/components/layout/Header";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";

type GeneratorPageProps = { locale: Locale; dictionary: Dictionary };

export function GeneratorPage({ locale, dictionary }: GeneratorPageProps) {
  return (
    <>
      <Header locale={locale} surface="generator" dictionary={dictionary.navigation} />
      <main id="main">
        <Container className="py-10 sm:py-14">
          <section className="mb-8 max-w-2xl sm:mb-10">
            <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{dictionary.generator.title}</h1>
            <p className="mt-3 text-lg leading-8 text-muted">{dictionary.generator.description}</p>
          </section>
          <EditorShell locale={locale} dictionary={dictionary} />
        </Container>
      </main>
    </>
  );
}

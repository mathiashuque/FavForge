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
            <p className="mb-2 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-orange-700">{dictionary.generator.eyebrow}</p>
            <h1 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 sm:text-3xl">{dictionary.generator.title}</h1>
            <p className="mt-3 text-sm leading-6 text-zinc-600 sm:text-base">{dictionary.generator.description}</p>
          </section>
          <EditorShell locale={locale} dictionary={dictionary} />
        </Container>
      </main>
    </>
  );
}

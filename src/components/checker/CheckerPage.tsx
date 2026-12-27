import { CheckerShell } from "@/components/checker/CheckerShell";
import { Container } from "@/components/layout/Container";
import { Header } from "@/components/layout/Header";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";

type CheckerPageProps = { locale: Locale; dictionary: Dictionary };

export function CheckerPage({ locale, dictionary }: CheckerPageProps) {
  const { checker } = dictionary;
  return (
    <>
      <Header locale={locale} surface="checker" dictionary={dictionary.navigation} />
      <main id="main">
        <Container className="py-10 sm:py-14">
          <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-5xl">{checker.title}</h1>
          <p className="mt-4 mb-9 max-w-2xl text-lg leading-8 text-muted">{checker.description}</p>
          <CheckerShell locale={locale} dictionary={checker} />
        </Container>
      </main>
    </>
  );
}

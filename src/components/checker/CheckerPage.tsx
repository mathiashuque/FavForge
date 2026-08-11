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
          <section className="mb-8 max-w-2xl sm:mb-10">
            <p className="mb-2 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-orange-700">{checker.eyebrow}</p>
            <h1 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 sm:text-3xl">{checker.title}</h1>
            <p className="mt-3 text-sm leading-6 text-zinc-600 sm:text-base">{checker.description}</p>
          </section>
          <CheckerShell dictionary={dictionary} />
          <section className="mt-12 max-w-3xl border-t border-zinc-200/80 pt-8 sm:mt-16 sm:pt-10">
            <h2 className="text-lg font-semibold tracking-[-0.01em] text-zinc-950">{checker.whatWeCheck.heading}</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              {checker.whatWeCheck.items.map((item) => (
                <div key={item.title} className="rounded-lg border border-zinc-200/80 bg-white/60 p-4">
                  <dt className="text-sm font-semibold text-zinc-900">{item.title}</dt>
                  <dd className="mt-1 text-sm leading-6 text-zinc-600">{item.description}</dd>
                </div>
              ))}
            </dl>
          </section>
        </Container>
      </main>
    </>
  );
}

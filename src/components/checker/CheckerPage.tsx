import { CheckerShell } from "@/components/checker/CheckerShell";
import { Container } from "@/components/layout/Container";
import { Header } from "@/components/layout/Header";
import { Reveal } from "@/components/motion/Reveal";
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
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start lg:gap-12">
            <div className="min-w-0">
              <Reveal>
                <section className="mb-8 sm:mb-10">
                  <p className="mb-2 font-mono text-xs font-semibold tracking-[0.18em] text-orange-700 uppercase">{checker.eyebrow}</p>
                  <h1 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 sm:text-3xl">{checker.title}</h1>
                  <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-600 sm:text-base">{checker.description}</p>
                </section>
              </Reveal>
              <Reveal delay={0.08}>
                <CheckerShell locale={locale} dictionary={dictionary} />
              </Reveal>
            </div>
            <Reveal delay={0.14}>
              <section
                aria-labelledby="what-we-check-heading"
                className="border-t border-zinc-200/80 pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8"
              >
                <h2 id="what-we-check-heading" className="text-sm font-semibold tracking-[-0.01em] text-zinc-950">
                  {checker.whatWeCheck.heading}
                </h2>
                <ol className="mt-4 space-y-4">
                  {checker.whatWeCheck.items.map((item, index) => (
                    <li key={item.title} className="flex gap-3">
                      <span className="mt-0.5 font-mono text-xs font-semibold text-zinc-400" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-zinc-900">{item.title}</p>
                        <p className="mt-1 text-sm leading-6 text-zinc-600">{item.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            </Reveal>
          </div>
        </Container>
      </main>
    </>
  );
}

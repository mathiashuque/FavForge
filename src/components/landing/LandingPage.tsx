import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Container } from "@/components/layout/Container";
import { Reveal, RevealItem } from "@/components/motion/Reveal";
import { FlowVisual } from "@/components/landing/FlowVisual";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { generatorPath } from "@/lib/i18n/routes";

const CAPABILITY_ICONS = [
  // Preview across contexts
  <svg key="preview" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5">
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M3 9h18" />
  </svg>,
  // Customize scale/padding/background/transparency
  <svg key="customize" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5">
    <path d="M4 20v-6M4 10V4M12 20v-9M12 7V4M20 20v-4M20 12V4" />
    <circle cx="4" cy="12" r="2" />
    <circle cx="12" cy="9" r="2" />
    <circle cx="20" cy="14" r="2" />
  </svg>,
  // Generate a downloadable package
  <svg key="generate" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5">
    <path d="M21 8l-9-5-9 5 9 5 9-5z" />
    <path d="M3 8v8l9 5 9-5V8" />
    <path d="M12 13v8" />
  </svg>,
];

type LandingPageProps = { locale: Locale; dictionary: Dictionary };

/** Decorative section rhythm marker (index numeral + rule); purely visual, never announced to assistive tech. */
function SectionMarker({ index, className = "" }: { index: string; className?: string }) {
  return (
    <div aria-hidden="true" className={`flex w-fit items-center gap-3 text-zinc-400 ${className}`}>
      <span className="font-mono text-xs font-semibold tracking-[0.16em]">{index}</span>
      <span className="h-px w-8 bg-zinc-300" />
    </div>
  );
}

export function LandingPage({ locale, dictionary }: LandingPageProps) {
  const { landing } = dictionary;
  const generatorHref = generatorPath(locale);

  return (
    <>
      <Header locale={locale} surface="landing" dictionary={dictionary.navigation} />
      <main id="main">
        <Container className="pt-14 pb-16 sm:pt-20 sm:pb-24">
          <section className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
            <div>
              <Reveal staggerChildren={0.08}>
                <RevealItem>
                  <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 font-mono text-xs font-semibold tracking-[0.16em] text-orange-700 uppercase">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-orange-600" />
                    {landing.hero.eyebrow}
                  </span>
                </RevealItem>
                <RevealItem className="mt-4">
                  <h1 className="text-4xl font-semibold tracking-[-0.04em] text-zinc-950 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.05]">
                    {landing.hero.title}
                  </h1>
                </RevealItem>
                <RevealItem className="mt-4">
                  <p className="max-w-xl text-base leading-7 text-zinc-600 sm:text-lg">{landing.hero.description}</p>
                </RevealItem>
              </Reveal>
              <Reveal delay={0.34}>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    href={generatorHref}
                    className="rounded-lg bg-zinc-950 px-5 py-3 text-sm font-semibold text-white shadow-sm outline-none transition-colors hover:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
                  >
                    {landing.hero.primaryCta}
                  </Link>
                  <a
                    href="#package"
                    className="rounded-lg px-3 py-3 text-sm font-medium text-zinc-700 outline-none transition-colors hover:text-zinc-950 focus-visible:ring-2 focus-visible:ring-zinc-900"
                  >
                    {landing.hero.secondaryCta}
                  </a>
                </div>
              </Reveal>
            </div>
            <Reveal delay={0.44} staggerChildren={0.12}>
              <FlowVisual />
            </Reveal>
          </section>
        </Container>

        <Container className="pb-16 sm:pb-24">
          <Reveal mode="onView">
            <section id="features" aria-labelledby="features-heading" className="scroll-mt-20 border-t border-zinc-200 pt-12 sm:pt-16">
              <SectionMarker index="01" />
              <h2 id="features-heading" className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
                {landing.capabilities.heading}
              </h2>
              <Reveal mode="onView" staggerChildren={0.1} className="mt-8">
                <ul className="grid gap-6 sm:grid-cols-3">
                  {landing.capabilities.items.map((item, index) => (
                    <RevealItem
                      as="li"
                      key={item.title}
                      className="group rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition-colors hover:border-zinc-300 hover:shadow-md"
                    >
                      <div
                        aria-hidden="true"
                        className="mb-3 grid size-9 place-items-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700 transition-colors group-hover:border-orange-200 group-hover:bg-orange-50 group-hover:text-orange-700"
                      >
                        {CAPABILITY_ICONS[index]}
                      </div>
                      <h3 className="text-sm font-semibold text-zinc-950">{item.title}</h3>
                      <p className="mt-1.5 text-sm leading-6 text-zinc-600">{item.description}</p>
                    </RevealItem>
                  ))}
                </ul>
              </Reveal>
            </section>
          </Reveal>
        </Container>

        <Container className="pb-16 sm:pb-24">
          <Reveal mode="onView">
            <section id="package" aria-labelledby="package-heading" className="scroll-mt-20 border-t border-zinc-200 pt-12 sm:pt-16">
              <SectionMarker index="02" />
              <div className="mt-3 grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-14">
                <div>
                  <h2 id="package-heading" className="text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
                    {landing.package.heading}
                  </h2>
                  <p className="mt-4 text-base leading-7 text-zinc-600">{landing.package.description}</p>
                  <Link
                    href={generatorHref}
                    className="mt-6 inline-block rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-900 shadow-sm outline-none transition-colors hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
                  >
                    {landing.package.cta}
                  </Link>
                </div>
                <Reveal mode="onView" staggerChildren={0.06}>
                  <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-950 shadow-sm">
                    <div aria-hidden="true" className="flex items-center gap-1.5 border-b border-zinc-800 px-4 py-2.5">
                      <span className="size-2 rounded-full bg-zinc-700" />
                      <span className="size-2 rounded-full bg-zinc-700" />
                      <span className="size-2 rounded-full bg-zinc-700" />
                    </div>
                    <ul className="p-5 font-mono text-xs leading-6 text-zinc-100">
                      {landing.package.files.map((file) => (
                        <RevealItem as="li" key={file} className="flex items-center gap-2 py-1">
                          <span aria-hidden="true" className="text-zinc-500">
                            ›
                          </span>
                          <span>{file}</span>
                        </RevealItem>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              </div>
            </section>
          </Reveal>
        </Container>

        <Container className="pb-16 sm:pb-20">
          <Reveal mode="onView">
            <section aria-labelledby="final-cta-heading" className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 p-8 text-center sm:p-12">
              <div aria-hidden="true" className="bg-grid-faint pointer-events-none absolute inset-0 opacity-60" />
              <div className="relative">
                <SectionMarker index="03" className="mx-auto" />
                <h2 id="final-cta-heading" className="mt-4 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
                  {landing.finalCta.heading}
                </h2>
                <p className="mx-auto mt-3 max-w-md text-base leading-7 text-zinc-600">{landing.finalCta.description}</p>
                <Link
                  href={generatorHref}
                  className="mt-6 inline-block rounded-lg bg-zinc-950 px-5 py-3 text-sm font-semibold text-white shadow-sm outline-none transition-colors hover:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
                >
                  {landing.finalCta.cta}
                </Link>
              </div>
            </section>
          </Reveal>
        </Container>
      </main>
    </>
  );
}

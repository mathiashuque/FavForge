import Link from "next/link";
import { CapabilityArt } from "@/components/landing/CapabilityArt";
import { CheckerExample } from "@/components/landing/CheckerExample";
import { CheckerTeaser } from "@/components/landing/CheckerTeaser";
import { PixelHero } from "@/components/landing/PixelHero";
import { Container } from "@/components/layout/Container";
import { Header } from "@/components/layout/Header";
import { Reveal, RevealItem } from "@/components/motion/Reveal";
import { buttonClass } from "@/components/ui/button";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { generatorPath } from "@/lib/i18n/routes";

type LandingPageProps = { locale: Locale; dictionary: Dictionary };

const headingClass = "text-3xl font-semibold tracking-tight text-ink sm:text-4xl";

export function LandingPage({ locale, dictionary }: LandingPageProps) {
  const { landing } = dictionary;
  const generatorHref = generatorPath(locale);

  return (
    <>
      <Header locale={locale} surface="landing" dictionary={dictionary.navigation} />
      <main id="main">
        <Container className="pt-12 pb-24 sm:pt-20 sm:pb-32">
          <section className="grid items-center gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">
            <div>
              <h1 className="text-[2.6rem] leading-[1.05] font-semibold tracking-[-0.03em] text-ink sm:text-6xl">{landing.hero.title}</h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-muted">{landing.hero.description}</p>
              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
                <Link href={generatorHref} className={buttonClass("primary", "lg")}>
                  {landing.hero.primaryCta}
                </Link>
                <a href="#package" className="font-medium text-ink underline decoration-edge underline-offset-4 transition-colors hover:decoration-ember">
                  {landing.hero.secondaryCta}
                </a>
              </div>
              <p className="mt-6">
                <a href="#check" className="text-muted underline decoration-line underline-offset-4 transition-colors hover:text-ink hover:decoration-ember">
                  {landing.hero.checkerLink}
                </a>
              </p>
            </div>
            <PixelHero siteTitle={dictionary.previews.siteTitle} />
          </section>
        </Container>

        <Container className="pb-24 sm:pb-32">
          <section id="features" aria-labelledby="features-heading" className="scroll-mt-20">
            <Reveal mode="onView">
              <h2 id="features-heading" className={headingClass}>
                {landing.capabilities.heading}
              </h2>
            </Reveal>
            <ul className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-3">
              {landing.capabilities.items.map((item, index) => (
                <li key={item.title}>
                  <CapabilityArt index={index} />
                  <h3 className="mt-5 text-lg font-semibold text-ink">{item.title}</h3>
                  <p className="mt-2 leading-7 text-muted">{item.description}</p>
                </li>
              ))}
            </ul>
          </section>
        </Container>

        <Container className="pb-24 sm:pb-32">
          <section id="package" aria-labelledby="package-heading" className="grid scroll-mt-20 gap-10 lg:grid-cols-2 lg:gap-20">
            <Reveal mode="onView">
              <h2 id="package-heading" className={headingClass}>
                {landing.package.heading}
              </h2>
              <p className="mt-5 max-w-lg text-lg leading-8 text-muted">{landing.package.description}</p>
              <Link href={generatorHref} className={`mt-7 ${buttonClass("secondary")}`}>
                {landing.package.cta}
              </Link>
            </Reveal>
            <Reveal mode="onView" staggerChildren={0.12}>
              <ul className="border-t border-line">
                {landing.package.files.map((file) => (
                  <RevealItem as="li" key={file} className="flex items-center gap-4 border-b border-line py-4 text-lg text-ink">
                    <span aria-hidden="true" className="size-2.5 shrink-0 bg-ember" />
                    <span>{file}</span>
                  </RevealItem>
                ))}
              </ul>
            </Reveal>
          </section>
        </Container>

        <Container className="pb-24 sm:pb-32">
          <section id="check" aria-labelledby="check-heading" className="grid scroll-mt-24 items-center gap-12 lg:grid-cols-2 lg:gap-20">
            <div>
              <h2 id="check-heading" className={headingClass}>
                {landing.checker.heading}
              </h2>
              <p className="mt-5 mb-8 max-w-lg text-lg leading-8 text-muted">{landing.checker.description}</p>
              <CheckerTeaser locale={locale} dictionary={dictionary.checker.form} />
            </div>
            <CheckerExample label={landing.checker.example} areas={dictionary.checker.whatWeCheck.items.map((item) => item.title)} />
          </section>
        </Container>

        <Container className="pb-16 sm:pb-24">
          <Reveal mode="onView">
            <section aria-labelledby="final-cta-heading" className="relative overflow-hidden border border-line px-6 py-14 sm:px-12 sm:py-20">
              <div aria-hidden="true" className="pixel-grid pointer-events-none absolute inset-0 bg-right-top [--cell:24px] [mask-image:linear-gradient(to_left,black,transparent_70%)]" />
              <div className="relative">
                <h2 id="final-cta-heading" className={headingClass}>
                  {landing.finalCta.heading}
                </h2>
                <p className="mt-4 max-w-md text-lg leading-8 text-muted">{landing.finalCta.description}</p>
                <Link href={generatorHref} className={`mt-7 ${buttonClass("primary", "lg")}`}>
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

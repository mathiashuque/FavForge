import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/motion/Reveal";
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
  // Generate through the public API
  <svg key="generate" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5">
    <path d="M21 8l-9-5-9 5 9 5 9-5z" />
    <path d="M3 8v8l9 5 9-5V8" />
    <path d="M12 13v8" />
  </svg>,
];

type LandingPageProps = { locale: Locale; dictionary: Dictionary };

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
              <Reveal>
                <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-orange-700">{landing.hero.eyebrow}</p>
                <h1 className="text-4xl font-semibold tracking-[-0.04em] text-zinc-950 sm:text-5xl">{landing.hero.title}</h1>
                <p className="mt-4 max-w-xl text-base leading-7 text-zinc-600 sm:text-lg">{landing.hero.description}</p>
              </Reveal>
              <Reveal delay={0.1}>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    href={generatorHref}
                    className="rounded-lg bg-zinc-950 px-5 py-3 text-sm font-semibold text-white shadow-sm outline-none transition-colors hover:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
                  >
                    {landing.hero.primaryCta}
                  </Link>
                  <a
                    href="#api"
                    className="rounded-lg px-3 py-3 text-sm font-medium text-zinc-700 outline-none transition-colors hover:text-zinc-950 focus-visible:ring-2 focus-visible:ring-zinc-900"
                  >
                    {landing.hero.secondaryCta}
                  </a>
                </div>
              </Reveal>
            </div>
            <Reveal delay={0.2}>
              <FlowVisual />
            </Reveal>
          </section>
        </Container>

        <Container className="pb-16 sm:pb-24">
          <Reveal mode="onView">
            <section id="features" aria-labelledby="features-heading" className="scroll-mt-20 border-t border-zinc-200 pt-12 sm:pt-16">
              <h2 id="features-heading" className="text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
                {landing.capabilities.heading}
              </h2>
              <ul className="mt-8 grid gap-6 sm:grid-cols-3">
                {landing.capabilities.items.map((item, index) => (
                  <li key={item.title} className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
                    <div aria-hidden="true" className="mb-3 grid size-9 place-items-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700">
                      {CAPABILITY_ICONS[index]}
                    </div>
                    <h3 className="text-sm font-semibold text-zinc-950">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-zinc-600">{item.description}</p>
                  </li>
                ))}
              </ul>
            </section>
          </Reveal>
        </Container>

        <Container className="pb-16 sm:pb-24">
          <Reveal mode="onView">
            <section id="api" aria-labelledby="api-heading" className="scroll-mt-20 border-t border-zinc-200 pt-12 sm:pt-16">
              <div className="grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-14">
                <div>
                  <h2 id="api-heading" className="text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
                    {landing.api.heading}
                  </h2>
                  <p className="mt-4 text-base leading-7 text-zinc-600">{landing.api.description}</p>
                  <Link
                    href={generatorHref}
                    className="mt-6 inline-block rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-900 shadow-sm outline-none transition-colors hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
                  >
                    {landing.api.cta}
                  </Link>
                </div>
                <pre className="overflow-x-auto rounded-xl border border-zinc-200 bg-zinc-950 p-5 font-mono text-xs leading-6 text-zinc-100">
                  <code>
                    <span className="text-zinc-500">{landing.api.requestLabel}</span>{"\n"}
                    {"POST /api/v1/generate\n"}
                    {"image, settings, profile: \"nextjs\"\n\n"}
                    <span className="text-zinc-500">{landing.api.responseLabel}</span>{"\n"}
                    {"favforge-nextjs.zip\n"}
                    {"ICO, PNG icons, manifest, README\n\n"}
                    {"GET /api/v1/health\n"}
                    {"{ \"status\": \"ok\" }"}
                  </code>
                </pre>
              </div>
            </section>
          </Reveal>
        </Container>

        <Container className="pb-16 sm:pb-20">
          <Reveal mode="onView">
            <section aria-labelledby="final-cta-heading" className="rounded-2xl border border-zinc-200 bg-zinc-50 p-8 text-center sm:p-12">
              <h2 id="final-cta-heading" className="text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
                {landing.finalCta.heading}
              </h2>
              <p className="mx-auto mt-3 max-w-md text-base leading-7 text-zinc-600">{landing.finalCta.description}</p>
              <Link
                href={generatorHref}
                className="mt-6 inline-block rounded-lg bg-zinc-950 px-5 py-3 text-sm font-semibold text-white shadow-sm outline-none transition-colors hover:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
              >
                {landing.finalCta.cta}
              </Link>
            </section>
          </Reveal>
        </Container>
      </main>
      <footer className="border-t border-zinc-200 py-10">
        <Container className="flex flex-col items-center gap-2 text-center">
          <p className="text-sm font-semibold tracking-tight text-zinc-950">
            FavForge<span className="text-orange-600">.</span>
          </p>
          <p className="max-w-md text-xs text-zinc-500">{landing.footer.description}</p>
        </Container>
      </footer>
    </>
  );
}

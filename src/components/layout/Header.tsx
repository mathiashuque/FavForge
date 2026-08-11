import Link from "next/link";
import { Container } from "@/components/layout/Container";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { checkerPath, generatorPath, landingPath, surfacePath, type Surface } from "@/lib/i18n/routes";

type HeaderProps = {
  locale: Locale;
  surface: Surface;
  dictionary: Dictionary["navigation"];
  query?: string;
};

export function Header({ locale, surface, dictionary, query }: HeaderProps) {
  const localizedSurfacePath = (targetLocale: Locale) => `${surfacePath(targetLocale, surface)}${query ? `?${query}` : ""}`;
  return (
    <>
      <a
        href="#main"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-4 focus-visible:left-4 focus-visible:z-[60] focus-visible:rounded-md focus-visible:bg-zinc-950 focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:font-medium focus-visible:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
      >
        {dictionary.skipToContent}
      </a>
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 shadow-sm backdrop-blur">
        <Container className="flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2 sm:flex-nowrap sm:py-0">
          <Link
            href={landingPath(locale)}
            aria-label={dictionary.home}
            className="rounded-sm text-lg font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-4"
          >
            FavForge<span className="text-orange-600">.</span>
          </Link>
          <nav aria-label={dictionary.primary} className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
            <div className="flex items-center gap-1">
              <Link
                href={generatorPath(locale)}
                aria-current={surface === "generator" ? "page" : undefined}
                className={`rounded-md bg-zinc-950 px-3 py-2 text-xs font-semibold text-white shadow-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 ${surface === "generator" ? "underline decoration-2 underline-offset-4" : "hover:bg-zinc-800"}`}
              >
                {dictionary.openGenerator}
              </Link>
              <Link
                href={checkerPath(locale)}
                aria-current={surface === "checker" ? "page" : undefined}
                className={`rounded-md border px-3 py-2 text-xs font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 ${surface === "checker" ? "border-zinc-950 bg-zinc-100 text-zinc-950 shadow-inner" : "border-zinc-300 text-zinc-700 hover:border-zinc-400 hover:bg-zinc-100 hover:text-zinc-950"}`}
              >
                {dictionary.checkFavicon}
              </Link>
            </div>
            <div className="flex rounded-lg bg-zinc-100 p-1" aria-label={dictionary.language}>
              <Link
                href={localizedSurfacePath("en")}
                hrefLang="en"
                lang="en"
                aria-label={dictionary.english}
                aria-current={locale === "en" ? "page" : undefined}
                className={`rounded-md px-2 py-1 text-xs outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 ${locale === "en" ? "bg-white text-zinc-950 shadow-sm" : "hover:text-zinc-950"}`}
              >
                EN
              </Link>
              <Link
                href={localizedSurfacePath("es")}
                hrefLang="es"
                lang="es"
                aria-label={dictionary.spanish}
                aria-current={locale === "es" ? "page" : undefined}
                className={`rounded-md px-2 py-1 text-xs outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 ${locale === "es" ? "bg-white text-zinc-950 shadow-sm" : "hover:text-zinc-950"}`}
              >
                ES
              </Link>
            </div>
          </nav>
        </Container>
      </header>
    </>
  );
}

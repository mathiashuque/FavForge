import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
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
  const surfaces = [
    { id: "generator", href: generatorPath(locale), label: dictionary.openGenerator },
    { id: "checker", href: checkerPath(locale), label: dictionary.checkFavicon },
  ] as const;
  const languages = [
    { locale: "en", label: dictionary.english, short: "EN" },
    { locale: "es", label: dictionary.spanish, short: "ES" },
  ] as const;

  return (
    <>
      <a
        href="#main"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-4 focus-visible:left-4 focus-visible:z-[60] focus-visible:rounded-md focus-visible:bg-ink focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:font-medium focus-visible:text-paper"
      >
        {dictionary.skipToContent}
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
        <Container className="flex min-h-14 flex-wrap items-center justify-between gap-x-6 py-2 sm:flex-nowrap sm:py-0">
          <Link href={landingPath(locale)} aria-label={dictionary.home} className="font-display text-lg font-semibold">
            FavForge<span className="text-ember">.</span>
          </Link>
          <nav aria-label={dictionary.primary} className="flex w-full items-center justify-between gap-3 sm:w-auto sm:gap-6">
            <div className="flex items-center gap-4 sm:gap-6">
              {surfaces.map((item) => {
                const active = surface === item.id;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`group relative py-2 text-sm font-medium transition-colors ${active ? "text-ink" : "text-muted hover:text-ink"}`}
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 bottom-0.5 h-0.5 origin-left bg-ember transition-transform duration-200 ${active ? "" : "scale-x-0 group-hover:scale-x-100"}`}
                    />
                  </Link>
                );
              })}
            </div>
            <div className="flex items-center gap-1">
              <div role="group" aria-label={dictionary.language} className="flex items-center">
                {languages.map((language) => (
                  <Link
                    key={language.locale}
                    href={localizedSurfacePath(language.locale)}
                    hrefLang={language.locale}
                    lang={language.locale}
                    aria-label={language.label}
                    aria-current={locale === language.locale ? "page" : undefined}
                    className={`rounded-md px-1.5 py-1.5 text-xs font-semibold transition-colors ${locale === language.locale ? "text-ink" : "text-muted hover:text-ink"}`}
                  >
                    <span className={locale === language.locale ? "underline decoration-ember decoration-2 underline-offset-4" : ""}>{language.short}</span>
                  </Link>
                ))}
              </div>
              <ThemeToggle label={dictionary.toggleTheme} />
            </div>
          </nav>
        </Container>
      </header>
    </>
  );
}

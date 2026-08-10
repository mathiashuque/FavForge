import Link from "next/link";
import { Container } from "@/components/layout/Container";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";

type HeaderProps = {
  locale: Locale;
  dictionary: Dictionary["navigation"];
};

export function Header({ locale, dictionary }: HeaderProps) {
  return (
    <header className="border-b border-zinc-200/80 bg-white/70">
      <Container className="flex h-16 items-center justify-between">
        <Link href={`/${locale}`} aria-label={dictionary.home} className="rounded-sm text-lg font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-4">
          FavForge<span className="text-orange-600">.</span>
        </Link>
        <nav aria-label={dictionary.primary}>
          <ul className="flex items-center gap-1 text-sm font-medium text-zinc-600">
            <li><a href="#checker" className="hidden rounded-md px-3 py-2 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 sm:block">{dictionary.checker}</a></li>
            <li><a href="#github" className="hidden rounded-md px-3 py-2 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 sm:block">{dictionary.github}</a></li>
            <li className="ml-1 border-l border-zinc-200 pl-2">
              <div className="flex rounded-lg bg-zinc-100 p-1" aria-label={dictionary.language}>
                <Link href="/en" hrefLang="en" lang="en" aria-label={dictionary.english} aria-current={locale === "en" ? "page" : undefined} className={`rounded-md px-2 py-1 text-xs outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 ${locale === "en" ? "bg-white text-zinc-950 shadow-sm" : "hover:text-zinc-950"}`}>EN</Link>
                <Link href="/es" hrefLang="es" lang="es" aria-label={dictionary.spanish} aria-current={locale === "es" ? "page" : undefined} className={`rounded-md px-2 py-1 text-xs outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 ${locale === "es" ? "bg-white text-zinc-950 shadow-sm" : "hover:text-zinc-950"}`}>ES</Link>
              </div>
            </li>
          </ul>
        </nav>
      </Container>
    </header>
  );
}

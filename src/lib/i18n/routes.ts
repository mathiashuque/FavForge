import type { Locale } from "@/lib/i18n/config";

export type Surface = "landing" | "generator" | "ready" | "checker";

/** English is unprefixed; Spanish is served under /es. */
export function landingPath(locale: Locale): string {
  return locale === "en" ? "/" : `/${locale}`;
}

export function generatorPath(locale: Locale): string {
  return locale === "en" ? "/generator" : `/${locale}/generator`;
}
export function readyPath(locale: Locale): string { return locale === "en" ? "/your-favicon-is-ready" : "/es/tu-favicon-esta-listo"; }

export function checkerPath(locale: Locale): string {
  return locale === "en" ? "/checker" : "/es/checker";
}

export function surfacePath(locale: Locale, surface: Surface): string {
  if (surface === "landing") return landingPath(locale);
  if (surface === "generator") return generatorPath(locale);
  if (surface === "checker") return checkerPath(locale);
  return readyPath(locale);
}

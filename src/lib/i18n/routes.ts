import type { Locale } from "@/lib/i18n/config";

export type Surface = "landing" | "generator";

/** English is unprefixed; Spanish is served under /es. */
export function landingPath(locale: Locale): string {
  return locale === "en" ? "/" : `/${locale}`;
}

export function generatorPath(locale: Locale): string {
  return locale === "en" ? "/generator" : `/${locale}/generator`;
}

export function surfacePath(locale: Locale, surface: Surface): string {
  return surface === "landing" ? landingPath(locale) : generatorPath(locale);
}

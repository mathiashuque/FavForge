import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale, locales, type Locale } from "@/lib/i18n/config";

function getPreferredLocale(request: NextRequest): Locale {
  const acceptedLanguages = request.headers
    .get("accept-language")
    ?.split(",")
    .map((entry) => {
      const [tag, quality = "q=1"] = entry.trim().split(";");
      return { language: tag.toLowerCase().split("-")[0], quality: Number(quality.replace("q=", "")) || 0 };
    })
    .sort((a, b) => b.quality - a.quality);

  for (const preference of acceptedLanguages ?? []) {
    if (isLocale(preference.language)) return preference.language;
  }

  return defaultLocale;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const pathnameHasLocale = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );

  if (pathnameHasLocale) return NextResponse.next();

  const locale = getPreferredLocale(request);
  request.nextUrl.pathname = `/${locale}${pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};

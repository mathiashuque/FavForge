import type { ReactNode } from "react";
import { geistMono, geistSans } from "@/app/fonts";
import { locales } from "@/lib/i18n/config";
import "../globals.css";
import { resolveLocale } from "./locale";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const locale = await resolveLocale(params);

  return (
    <html lang={locale}>
      <body className={`${geistSans.variable} ${geistMono.variable}`}>{children}</body>
    </html>
  );
}

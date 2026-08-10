import type { ReactNode } from "react";
import { geistMono, geistSans } from "@/app/fonts";
import "../globals.css";

export default function SpanishRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>{children}</body>
    </html>
  );
}

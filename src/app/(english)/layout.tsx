import type { ReactNode } from "react";
import { geistMono, geistSans } from "@/app/fonts";
import "../globals.css";

export default function EnglishRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>{children}</body>
    </html>
  );
}

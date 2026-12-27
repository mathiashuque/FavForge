"use client";

import { useLayoutEffect, type MouseEvent } from "react";
import { applyTheme, currentTheme, readSavedTheme, saveTheme } from "@/lib/theme";

export function ThemeToggle({ label }: { label: string }) {
  // Switching language can replace the root <html> element, which drops the attribute set by the inline script.
  useLayoutEffect(() => {
    const saved = readSavedTheme();
    if (saved) applyTheme(saved);
  }, []);

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    const next = currentTheme() === "dark" ? "light" : "dark";
    saveTheme(next);

    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      applyTheme(next);
      return;
    }

    const box = event.currentTarget.getBoundingClientRect();
    const root = document.documentElement;
    root.style.setProperty("--reveal-x", `${box.left + box.width / 2}px`);
    root.style.setProperty("--reveal-y", `${box.top + box.height / 2}px`);
    document.startViewTransition(() => applyTheme(next));
  }

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={handleClick}
      className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-muted transition-colors hover:bg-sunken hover:text-ink"
    >
      <svg viewBox="0 0 16 16" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true" className="size-4">
        {/* Pixel sun, shown in the light theme. */}
        <path className="dark:hidden" d="M5 5h6v6H5zM7 1h2v2H7zM7 13h2v2H7zM1 7h2v2H1zM13 7h2v2h-2zM3 3h1v1H3zM12 3h1v1h-1zM3 12h1v1H3zM12 12h1v1h-1z" />
        {/* Pixel moon, shown in the dark theme. */}
        <path className="hidden dark:block" d="M6 2h3v1H8v1H7v4h1v1h1v1h4V9h1v2h-1v1h-1v1h-1v1H6v-1H4v-1H3v-1H2V6h1V4h1V3h2z" />
      </svg>
    </button>
  );
}

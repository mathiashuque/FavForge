import type { MetadataRoute } from "next";
import { getDictionary } from "@/lib/i18n/dictionaries";

/**
 * Describes FavForge itself (not a generated user favicon package) for install-to-home-screen
 * behavior on FavForge's own site. English is the default/unprefixed locale, so it drives this
 * single global manifest; `/es` still gets the same installable app with the browser-selected UI
 * language.
 */
export default function manifest(): MetadataRoute.Manifest {
  const { landing } = getDictionary("en");

  return {
    name: "FavForge — Favicon generator and checker",
    short_name: "FavForge",
    description: landing.metadata.description,
    start_url: "/",
    display: "standalone",
    background_color: "#fbfbfc",
    theme_color: "#fbfbfc",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}

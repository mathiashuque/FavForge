import type { ExportProfileId, FaviconGenerationSettings } from "@/types/favicon";

export type ExportProfile = { id: ExportProfileId; assetDirectory: string; archivePrefix: string; filename: string; setupKind: "head" | "nextjs" };
export const EXPORT_PROFILES: readonly ExportProfile[] = [
  { id: "static", assetDirectory: "site root", archivePrefix: "", filename: "favforge-static.zip", setupKind: "head" },
  { id: "nextjs", assetDirectory: "app/ and public/", archivePrefix: "", filename: "favforge-nextjs.zip", setupKind: "nextjs" },
  { id: "react", assetDirectory: "public/ (or your static asset directory)", archivePrefix: "public", filename: "favforge-react.zip", setupKind: "head" },
  { id: "rails", assetDirectory: "public/", archivePrefix: "public", filename: "favforge-rails.zip", setupKind: "head" },
  { id: "node", assetDirectory: "public/", archivePrefix: "public", filename: "favforge-node.zip", setupKind: "head" },
  { id: "aspnet", assetDirectory: "wwwroot/", archivePrefix: "wwwroot", filename: "favforge-aspnet.zip", setupKind: "head" },
] as const;
export function isExportProfileId(value: string): value is ExportProfileId { return EXPORT_PROFILES.some((profile) => profile.id === value); }
export function getExportProfile(id: ExportProfileId): ExportProfile { const profile = EXPORT_PROFILES.find((candidate) => candidate.id === id); if (!profile) throw new Error("Unknown export profile"); return profile; }
export function buildHeadMarkup(settings: FaviconGenerationSettings["output"], hasRegularSvg: boolean, hasDark: boolean): string {
  const root = settings.basePath.endsWith("/") ? settings.basePath : `${settings.basePath}/`;
  const url = (path: string) => `${root}${path}${settings.version ? `?v=${settings.version}` : ""}`;
  return ['<link rel="icon" href="' + url("favicon.ico") + '" sizes="any">', ...(hasRegularSvg ? ['<link rel="icon" href="' + url("favicon.svg") + '" type="image/svg+xml">'] : []), '<link rel="icon" href="' + url("favicon-96x96.png") + '" type="image/png" sizes="96x96">', ...(hasDark ? ['<link rel="icon" href="' + url("favicon-dark.png") + '" type="image/png" media="(prefers-color-scheme: dark)">'] : []), '<link rel="apple-touch-icon" href="' + url("apple-touch-icon.png") + '" sizes="180x180">', '<link rel="manifest" href="' + url("site.webmanifest") + '">'].join("\n");
}
export function buildNextjsMetadata(hasDark: boolean): string { const lines = ["export const metadata = {", '  manifest: "/manifest.webmanifest",']; if (hasDark) lines.push("  icons: {", "    icon: [", '      { url: "/icon.png", media: "(prefers-color-scheme: light)" },', '      { url: "/icons/icon-dark.png", media: "(prefers-color-scheme: dark)" },', "    ],", "  },"); lines.push("};"); return lines.join("\n"); }

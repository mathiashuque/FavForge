import { buildIco } from "@/lib/archive/ico";
import { buildFaviconMarkup } from "@/lib/favicon-markup";
import { renderRasterTarget, type BackgroundMode } from "@/lib/image/transform";
import type { OutputSettings } from "@/types/favicon";
import type { GeneratedFile, RoleSource, UniversalGenerationInput } from "./types";

function render(role: RoleSource, size: number, background: BackgroundMode, metadata: boolean) {
  return renderRasterTarget(role.sourceBuffer, role.sourceFormat, size, role.settings, background, role.svgDensity, metadata);
}
function iconUrl(output: OutputSettings, path: string) {
  const root = output.basePath.endsWith("/") ? output.basePath : `${output.basePath}/`;
  return `${root}${path}${output.version ? `?v=${output.version}` : ""}`;
}

export async function generateUniversalPackage(input: UniversalGenerationInput): Promise<GeneratedFile[]> {
  const { regular, dark, apple, manifest, output } = input;
  const metadata = !output.skipMetadataInjection;
  const ico = buildIco(await Promise.all([16, 32, 48].map(async (size) => ({ size, png: await render(regular, size, "respect", metadata) }))));
  const files: GeneratedFile[] = [
    { path: "favicon.ico", data: ico },
    { path: "favicon-96x96.png", data: await render(regular, 96, "respect", metadata) },
    { path: "apple-touch-icon.png", data: await render(apple, 180, "forceOpaque", metadata) },
    { path: "web-app-manifest/icon-192.png", data: await render(manifest.icon, 192, "respect", metadata) },
    { path: "web-app-manifest/icon-512.png", data: await render(manifest.icon, 512, "respect", metadata) },
    { path: "web-app-manifest/icon-maskable-512.png", data: await render(manifest.icon, 512, "forceOpaque", metadata) },
  ];
  if (dark) {
    files.push({ path: "favicon-dark.png", data: await render(dark, 96, "respect", metadata) });
  }
  const shortName = manifest.shortName || manifest.name;
  files.push({ path: "site.webmanifest", data: Buffer.from(`${JSON.stringify({ name: manifest.name, short_name: shortName, start_url: "/", display: "standalone", background_color: manifest.backgroundColor, theme_color: manifest.themeColor, icons: [
    { src: iconUrl(output, "web-app-manifest/icon-192.png"), sizes: "192x192", type: "image/png", purpose: "any" },
    { src: iconUrl(output, "web-app-manifest/icon-512.png"), sizes: "512x512", type: "image/png", purpose: "any" },
    { src: iconUrl(output, "web-app-manifest/icon-maskable-512.png"), sizes: "512x512", type: "image/png", purpose: "maskable" },
  ] }, null, 2)}\n`) });
  files.push({ path: "README.md", data: Buffer.from(["# FavForge universal web favicon package", "", "Copy these assets into your website's actual publicly served asset directory, preserving every relative path. Then add or merge the matching declarations once at the project's shared document head or metadata integration point.", "Add the markup to your document <head> or express the same declarations through your framework's metadata API.", "", "```html", buildFaviconMarkup(output, Boolean(dark)), "```", "", output.basePath !== "/" ? `The favicon path ${output.basePath} is a hosting URL path, not the extraction directory.` : "", "SVG uploads are rasterized before export so the package never redistributes uploaded SVG markup.", output.skipMetadataInjection ? "Raster metadata injection was skipped." : "Raster images include FavForge creator metadata.", ""].filter(Boolean).join("\n")) });
  return files;
}

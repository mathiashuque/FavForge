import { buildIco } from "@/lib/archive/ico";
import { renderRasterTarget, type BackgroundMode } from "@/lib/image/transform";
import type { OutputSettings } from "@/types/favicon";
import { buildHeadMarkup, type ExportProfile } from "./profiles";
import type { GeneratedFile, NextjsGenerationInput, RoleSource } from "./nextjs";

function render(role: RoleSource, size: number, background: BackgroundMode, metadata: boolean) {
  return renderRasterTarget(role.sourceBuffer, role.sourceFormat, size, role.settings, background, role.svgDensity, metadata);
}
function prefixed(prefix: string, path: string) { return prefix ? `${prefix}/${path}` : path; }
function iconUrl(output: OutputSettings, path: string) {
  const root = output.basePath.endsWith("/") ? output.basePath : `${output.basePath}/`;
  return `${root}${path}${output.version ? `?v=${output.version}` : ""}`;
}

export async function generateStaticWebProfile(profile: ExportProfile, input: NextjsGenerationInput): Promise<GeneratedFile[]> {
  const { regular, dark, apple, manifest, output } = input;
  const metadata = !output.skipMetadataInjection;
  const ico = buildIco(await Promise.all([16, 32, 48].map(async (size) => ({ size, png: await render(regular, size, "respect", metadata) }))));
  const path = (file: string) => prefixed(profile.archivePrefix, file);
  const files: GeneratedFile[] = [
    { path: path("favicon.ico"), data: ico },
    { path: path("favicon-96x96.png"), data: await render(regular, 96, "respect", metadata) },
    { path: path("apple-touch-icon.png"), data: await render(apple, 180, "forceOpaque", metadata) },
    { path: path("web-app-manifest/icon-192.png"), data: await render(manifest.icon, 192, "respect", metadata) },
    { path: path("web-app-manifest/icon-512.png"), data: await render(manifest.icon, 512, "respect", metadata) },
    { path: path("web-app-manifest/icon-maskable-512.png"), data: await render(manifest.icon, 512, "forceOpaque", metadata) },
  ];
  if (regular.sourceFormat === "svg") files.splice(1, 0, { path: path("favicon.svg"), data: regular.sourceBuffer });
  if (dark) {
    files.push({ path: path("favicon-dark.png"), data: await render(dark, 96, "respect", metadata) });
    if (dark.sourceFormat === "svg") files.push({ path: path("favicon-dark.svg"), data: dark.sourceBuffer });
  }
  const shortName = manifest.shortName || manifest.name;
  files.push({ path: path("site.webmanifest"), data: Buffer.from(`${JSON.stringify({ name: manifest.name, short_name: shortName, start_url: "/", display: "standalone", background_color: manifest.backgroundColor, theme_color: manifest.themeColor, icons: [
    { src: iconUrl(output, "web-app-manifest/icon-192.png"), sizes: "192x192", type: "image/png", purpose: "any" },
    { src: iconUrl(output, "web-app-manifest/icon-512.png"), sizes: "512x512", type: "image/png", purpose: "any" },
    { src: iconUrl(output, "web-app-manifest/icon-maskable-512.png"), sizes: "512x512", type: "image/png", purpose: "maskable" },
  ] }, null, 2)}\n`) });
  const heading = profile.id === "rails" ? "Add the markup to app/views/layouts/application.html.erb." : profile.id === "aspnet" ? "Add the markup to your shared Razor layout, usually Views/Shared/_Layout.cshtml." : profile.id === "node" ? "Add the markup to the HTML document rendered by your server." : profile.id === "react" ? "Add the markup through your project's document or head mechanism; React itself does not choose one." : "Add the markup to your document <head>.";
  files.push({ path: "README.md", data: Buffer.from(["# FavForge universal web favicon package", "", "Copy these assets into your website's actual publicly served asset directory, preserving every relative path. Then add or merge the matching declarations once at the project's shared document head or metadata integration point.", heading, "", "```html", buildHeadMarkup(output, regular.sourceFormat === "svg", Boolean(dark)), "```", "", output.basePath !== "/" ? `The favicon path ${output.basePath} is a hosting URL path, not the extraction directory.` : "", output.skipMetadataInjection ? "Raster metadata injection was skipped." : "Raster images include FavForge creator metadata.", ""].filter(Boolean).join("\n")) });
  return files;
}

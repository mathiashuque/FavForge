import type { OutputSettings } from "@/types/favicon";

/** Returns universal favicon declarations for the generated asset set. */
export function buildFaviconMarkup(output: OutputSettings, svg: boolean, dark: boolean): string {
  const root = output.basePath.endsWith("/") ? output.basePath : `${output.basePath}/`;
  const url = (path: string) => `${root}${path}${output.version ? `?v=${output.version}` : ""}`;

  return [
    `<link rel="icon" href="${url("favicon.ico")}" sizes="any">`,
    ...(svg ? [`<link rel="icon" href="${url("favicon.svg")}" type="image/svg+xml">`] : []),
    `<link rel="icon" href="${url("favicon-96x96.png")}" type="image/png" sizes="96x96">`,
    ...(dark ? [`<link rel="icon" href="${url("favicon-dark.png")}" type="image/png" media="(prefers-color-scheme: dark)">`] : []),
    `<link rel="apple-touch-icon" href="${url("apple-touch-icon.png")}" sizes="180x180">`,
    `<link rel="manifest" href="${url("site.webmanifest")}">`,
  ].join("\n");
}

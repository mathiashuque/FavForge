import type { OutputSettings } from "@/types/favicon";

export type Technology = "html" | "react" | "nextjs" | "rails" | "node" | "node-cli" | "gulp" | "grunt" | "aspnet";
export const TECHNOLOGIES: readonly Technology[] = ["html", "react", "nextjs", "rails", "node", "node-cli", "gulp", "grunt", "aspnet"];

export function buildHeadCode(output: OutputSettings, svg: boolean, dark: boolean): string {
  const root = output.basePath.endsWith("/") ? output.basePath : `${output.basePath}/`;
  const url = (path: string) => `${root}${path}${output.version ? `?v=${output.version}` : ""}`;
  return ['<link rel="icon" href="' + url("favicon.ico") + '" sizes="any">', ...(svg ? ['<link rel="icon" href="' + url("favicon.svg") + '" type="image/svg+xml">'] : []), '<link rel="icon" href="' + url("favicon-96x96.png") + '" type="image/png" sizes="96x96">', ...(dark ? ['<link rel="icon" href="' + url("favicon-dark.png") + '" type="image/png" media="(prefers-color-scheme: dark)">'] : []), '<link rel="apple-touch-icon" href="' + url("apple-touch-icon.png") + '" sizes="180x180">', '<link rel="manifest" href="' + url("site.webmanifest") + '">'].join("\n");
}
export function buildNextjsCode(output: OutputSettings, dark: boolean): string {
  const root = output.basePath.endsWith("/") ? output.basePath : `${output.basePath}/`;
  const url = (path: string) => `${root}${path}${output.version ? `?v=${output.version}` : ""}`;
  return ["export const metadata = {", `  manifest: "${url("site.webmanifest")}",`, ...(dark ? ["  icons: { icon: [", `    { url: "${url("favicon-96x96.png")}", media: "(prefers-color-scheme: light)" },`, `    { url: "${url("favicon-dark.png")}", media: "(prefers-color-scheme: dark)" },`, "  ] },"] : []), "};"].join("\n");
}

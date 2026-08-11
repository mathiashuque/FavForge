import { describe, expect, it } from "vitest";
import { generateExportProfile } from "./index";
import { EXPORT_PROFILES } from "./profiles";
import { makePng, makeSvg } from "@/lib/image/test-fixtures";
import type { RoleSource } from "./nextjs";

const settings = { scale: 100, padding: 10, background: "#ffffff", transparent: false };
const output = { basePath: "/assets", version: "2", skipMetadataInjection: false };

describe("static web export profiles", () => {
  it.each(EXPORT_PROFILES.filter((profile) => profile.id !== "nextjs"))("uses the $id archive layout and matching manifest URLs", async (profile) => {
    const regular: RoleSource = { sourceBuffer: await makePng(20, 20), sourceFormat: "png", settings };
    const files = await generateExportProfile(profile.id, { regular, apple: { ...regular, appName: "" }, manifest: { icon: regular, name: "App", shortName: "", backgroundColor: "#ffffff", themeColor: "#ffffff" }, output });
    const prefix = profile.archivePrefix ? `${profile.archivePrefix}/` : "";
    expect(files.map((file) => file.path)).toContain(`${prefix}favicon.ico`);
    expect(files.map((file) => file.path)).toContain(`${prefix}web-app-manifest/icon-maskable-512.png`);
    const manifest = JSON.parse(files.find((file) => file.path === `${prefix}site.webmanifest`)!.data.toString());
    expect(manifest.icons[0].src).toBe("/assets/web-app-manifest/icon-192.png?v=2");
    expect(files.find((file) => file.path === "README.md")!.data.toString()).toContain("universal web favicon package");
  });

  it("includes SVG and dark setup markup only when those assets exist", async () => {
    const svg = makeSvg(64, 64);
    const regular: RoleSource = { sourceBuffer: svg, sourceFormat: "svg", svgDensity: 96, settings };
    const files = await generateExportProfile("static", { regular, dark: regular, apple: { ...regular, appName: "" }, manifest: { icon: regular, name: "App", shortName: "", backgroundColor: "#ffffff", themeColor: "#ffffff" }, output });
    const readme = files.find((file) => file.path === "README.md")!.data.toString();
    expect(readme).toContain("favicon.svg");
    expect(readme).toContain("prefers-color-scheme: dark");
  });
});

import { describe, expect, it } from "vitest";
import { makePng, makeSvg } from "@/lib/image/test-fixtures";
import { generateUniversalPackage } from "./static-web";
import type { RoleSource } from "./types";

const settings = { scale: 100, padding: 10, background: "#ffffff", transparent: false };
const output = { basePath: "/assets/", version: "2", skipMetadataInjection: false };

describe("universal web package", () => {
  it("uses one web-root layout and matching manifest URLs", async () => {
    const regular: RoleSource = { sourceBuffer: await makePng(20, 20), sourceFormat: "png", settings };
    const files = await generateUniversalPackage({
      regular,
      apple: { ...regular, appName: "" },
      manifest: { icon: regular, name: "App", shortName: "", backgroundColor: "#ffffff", themeColor: "#ffffff" },
      output,
    });
    expect(files.map((file) => file.path)).toContain("favicon.ico");
    expect(files.map((file) => file.path)).toContain("web-app-manifest/icon-maskable-512.png");
    const manifest = JSON.parse(files.find((file) => file.path === "site.webmanifest")!.data.toString());
    expect(manifest.icons[0].src).toBe("/assets/web-app-manifest/icon-192.png?v=2");
    expect(files.find((file) => file.path === "README.md")!.data.toString()).toContain("universal web favicon package");
  });

  it("rasterizes SVG sources and never redistributes uploaded markup", async () => {
    const svg = makeSvg(64, 64);
    const regular: RoleSource = { sourceBuffer: svg, sourceFormat: "svg", svgDensity: 96, settings };
    const files = await generateUniversalPackage({
      regular,
      dark: regular,
      apple: { ...regular, appName: "" },
      manifest: { icon: regular, name: "App", shortName: "", backgroundColor: "#ffffff", themeColor: "#ffffff" },
      output,
    });
    expect(files.map((file) => file.path)).not.toContain("favicon.svg");
    expect(files.map((file) => file.path)).not.toContain("favicon-dark.svg");
    expect(files.map((file) => file.path)).toContain("favicon-dark.png");
    expect(files.find((file) => file.path === "README.md")!.data.toString()).toContain("rasterized before export");
  });
});

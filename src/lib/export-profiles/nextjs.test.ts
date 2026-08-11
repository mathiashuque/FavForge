import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { generateNextjsProfile, type RoleSource } from "./nextjs";
import { makePng, makeSvg } from "@/lib/image/test-fixtures";
import type { IconSettings, OutputSettings } from "@/types/favicon";

const settings: IconSettings = { scale: 100, padding: 10, background: "#112233", transparent: false };
const output: OutputSettings = { basePath: "/", version: "", skipMetadataInjection: false };

async function regularRole(): Promise<RoleSource> {
  return { sourceBuffer: await makePng(20, 20), sourceFormat: "png", settings };
}

function baseManifest(icon: RoleSource) {
  return { icon, name: "App", shortName: "", backgroundColor: "#112233", themeColor: "#112233" };
}

describe("generateNextjsProfile", () => {
  it("produces the base entries in stable order when every role inherits the regular icon", async () => {
    const regular = await regularRole();
    const files = await generateNextjsProfile({ regular, apple: { ...regular, appName: "" }, manifest: baseManifest(regular), output });

    expect(files.map((file) => file.path)).toEqual([
      "app/favicon.ico",
      "app/icon.png",
      "app/apple-icon.png",
      "public/icons/icon-192.png",
      "public/icons/icon-512.png",
      "public/icons/icon-maskable-512.png",
      "public/manifest.webmanifest",
      "README.md",
    ]);
  });

  it("renders each PNG target at its specified dimensions", async () => {
    const regular = await regularRole();
    const files = await generateNextjsProfile({ regular, apple: { ...regular, appName: "" }, manifest: baseManifest(regular), output });
    const byPath = Object.fromEntries(files.map((file) => [file.path, file.data]));

    const expectedSizes: Record<string, number> = {
      "app/icon.png": 512,
      "app/apple-icon.png": 180,
      "public/icons/icon-192.png": 192,
      "public/icons/icon-512.png": 512,
      "public/icons/icon-maskable-512.png": 512,
    };
    for (const [path, size] of Object.entries(expectedSizes)) {
      const metadata = await sharp(byPath[path]).metadata();
      expect(metadata.width, path).toBe(size);
      expect(metadata.height, path).toBe(size);
    }
  });

  it("embeds valid 16, 32, and 48 pixel frames in favicon.ico", async () => {
    const regular = await regularRole();
    const files = await generateNextjsProfile({ regular, apple: { ...regular, appName: "" }, manifest: baseManifest(regular), output });
    const ico = files.find((file) => file.path === "app/favicon.ico")!.data;

    expect(ico.readUInt16LE(2)).toBe(1);
    expect(ico.readUInt16LE(4)).toBe(3);
    const sizes = [0, 1, 2].map((index) => ico.readUInt8(6 + index * 16));
    expect(sizes).toEqual([16, 32, 48]);
  });

  it("produces a manifest consistent with the archive paths and submitted colors, falling back short name to name", async () => {
    const regular = await regularRole();
    const files = await generateNextjsProfile({ regular, apple: { ...regular, appName: "" }, manifest: baseManifest(regular), output });
    const manifest = JSON.parse(files.find((file) => file.path === "public/manifest.webmanifest")!.data.toString("utf8"));

    expect(manifest.name).toBe("App");
    expect(manifest.short_name).toBe("App");
    expect(manifest.start_url).toBe("/");
    expect(manifest.display).toBe("standalone");
    expect(manifest.background_color).toBe("#112233");
    expect(manifest.theme_color).toBe("#112233");
    expect(manifest.icons).toEqual([
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ]);
  });

  it("uses a non-blank short name over the fallback", async () => {
    const regular = await regularRole();
    const manifest = { ...baseManifest(regular), shortName: "App2" };
    const files = await generateNextjsProfile({ regular, apple: { ...regular, appName: "" }, manifest, output });
    const parsed = JSON.parse(files.find((file) => file.path === "public/manifest.webmanifest")!.data.toString("utf8"));

    expect(parsed.short_name).toBe("App2");
  });

  it("omits app/icon.svg and dark icon assets when not applicable", async () => {
    const regular = await regularRole();
    const files = await generateNextjsProfile({ regular, apple: { ...regular, appName: "" }, manifest: baseManifest(regular), output });

    expect(files.some((file) => file.path === "app/icon.svg")).toBe(false);
    expect(files.some((file) => file.path.includes("icon-dark"))).toBe(false);
  });

  it("preserves a valid SVG regular source as app/icon.svg", async () => {
    const svg = makeSvg(64, 64);
    const regular: RoleSource = { sourceBuffer: svg, sourceFormat: "svg", svgDensity: 96, settings };
    const files = await generateNextjsProfile({ regular, apple: { ...regular, appName: "" }, manifest: baseManifest(regular), output });

    const svgFile = files.find((file) => file.path === "app/icon.svg");
    expect(svgFile?.data.equals(svg)).toBe(true);
  });

  it("emits a dedicated dark PNG (and SVG when the dark source is SVG) only when a dark role is provided", async () => {
    const regular = await regularRole();
    const darkSvg = makeSvg(64, 64);
    const dark: RoleSource = { sourceBuffer: darkSvg, sourceFormat: "svg", svgDensity: 96, settings };
    const files = await generateNextjsProfile({ regular, dark, apple: { ...regular, appName: "" }, manifest: baseManifest(regular), output });

    expect(files.some((file) => file.path === "app/icons/icon-dark.png")).toBe(true);
    const darkSvgFile = files.find((file) => file.path === "app/icons/icon-dark.svg");
    expect(darkSvgFile?.data.equals(darkSvg)).toBe(true);
  });

  it("documents dark-icon Next.js wiring and forced-opaque assets in the README only when relevant", async () => {
    const regular = await regularRole();
    const withoutDark = await generateNextjsProfile({ regular, apple: { ...regular, appName: "" }, manifest: baseManifest(regular), output });
    const readmeWithoutDark = withoutDark.find((file) => file.path === "README.md")!.data.toString("utf8");
    expect(readmeWithoutDark).not.toContain("Wire up the dark icon");

    const dark: RoleSource = { ...regular };
    const withDark = await generateNextjsProfile({ regular, dark, apple: { ...regular, appName: "" }, manifest: baseManifest(regular), output });
    const readmeWithDark = withDark.find((file) => file.path === "README.md")!.data.toString("utf8");
    expect(readmeWithDark).toContain("Wire up the dark icon");
    expect(readmeWithDark).toContain("prefers-color-scheme: dark");
    expect(readmeWithDark).toContain("manifest.webmanifest");
    expect(readmeWithDark).toContain("apple-icon.png");
    expect(readmeWithDark).toContain("icon-maskable-512.png");
  });

  it("prefixes manifest icon URLs with the configured favicon path and appends the version as a query string", async () => {
    const regular = await regularRole();
    const customOutput: OutputSettings = { basePath: "/my-favicon", version: "3", skipMetadataInjection: false };
    const files = await generateNextjsProfile({ regular, apple: { ...regular, appName: "" }, manifest: baseManifest(regular), output: customOutput });
    const manifest = JSON.parse(files.find((file) => file.path === "public/manifest.webmanifest")!.data.toString("utf8"));

    expect(manifest.icons).toEqual([
      { src: "/my-favicon/icons/icon-192.png?v=3", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/my-favicon/icons/icon-512.png?v=3", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/my-favicon/icons/icon-maskable-512.png?v=3", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ]);
  });

  it("normalizes a favicon path without a trailing slash the same as one with it", async () => {
    const regular = await regularRole();
    const withSlash: OutputSettings = { basePath: "/assets/", version: "", skipMetadataInjection: false };
    const withoutSlash: OutputSettings = { basePath: "/assets", version: "", skipMetadataInjection: false };
    const filesWithSlash = await generateNextjsProfile({ regular, apple: { ...regular, appName: "" }, manifest: baseManifest(regular), output: withSlash });
    const filesWithoutSlash = await generateNextjsProfile({ regular, apple: { ...regular, appName: "" }, manifest: baseManifest(regular), output: withoutSlash });

    const manifestWithSlash = JSON.parse(filesWithSlash.find((file) => file.path === "public/manifest.webmanifest")!.data.toString("utf8"));
    const manifestWithoutSlash = JSON.parse(filesWithoutSlash.find((file) => file.path === "public/manifest.webmanifest")!.data.toString("utf8"));

    expect(manifestWithSlash.icons[0].src).toBe("/assets/icons/icon-192.png");
    expect(manifestWithoutSlash.icons[0].src).toBe("/assets/icons/icon-192.png");
  });

  it("embeds FavForge metadata in generated images by default, and omits it when skipped", async () => {
    const regular = await regularRole();
    const withMetadata = await generateNextjsProfile({ regular, apple: { ...regular, appName: "" }, manifest: baseManifest(regular), output });
    const withoutMetadataOutput: OutputSettings = { basePath: "/", version: "", skipMetadataInjection: true };
    const withoutMetadata = await generateNextjsProfile({ regular, apple: { ...regular, appName: "" }, manifest: baseManifest(regular), output: withoutMetadataOutput });

    const withMeta = await sharp(withMetadata.find((file) => file.path === "app/icon.png")!.data).metadata();
    const withoutMeta = await sharp(withoutMetadata.find((file) => file.path === "app/icon.png")!.data).metadata();

    expect(withMeta.exif?.toString("utf8")).toContain("FavForge");
    expect(withoutMeta.exif).toBeUndefined();
  });

  it("mentions the configured favicon path and version in the README only when non-default", async () => {
    const regular = await regularRole();
    const defaultFiles = await generateNextjsProfile({ regular, apple: { ...regular, appName: "" }, manifest: baseManifest(regular), output });
    const defaultReadme = defaultFiles.find((file) => file.path === "README.md")!.data.toString("utf8");
    expect(defaultReadme).not.toContain("Favicon path and version");

    const customOutput: OutputSettings = { basePath: "/my-favicon/", version: "7", skipMetadataInjection: false };
    const customFiles = await generateNextjsProfile({ regular, apple: { ...regular, appName: "" }, manifest: baseManifest(regular), output: customOutput });
    const customReadme = customFiles.find((file) => file.path === "README.md")!.data.toString("utf8");
    expect(customReadme).toContain("/my-favicon/");
    expect(customReadme).toContain("7");
  });

  it("produces byte-identical files for identical input and settings", async () => {
    const regular = await regularRole();
    const first = await generateNextjsProfile({ regular, apple: { ...regular, appName: "" }, manifest: baseManifest(regular), output });
    const secondRegular: RoleSource = { ...regular, sourceBuffer: Buffer.from(regular.sourceBuffer), settings: { ...regular.settings } };
    const second = await generateNextjsProfile({ regular: secondRegular, apple: { ...secondRegular, appName: "" }, manifest: baseManifest(secondRegular), output });

    for (let i = 0; i < first.length; i++) {
      expect(first[i].data.equals(second[i].data), first[i].path).toBe(true);
    }
  });
});

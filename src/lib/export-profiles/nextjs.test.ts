import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { generateNextjsProfile } from "./nextjs";
import { makePng } from "@/lib/image/test-fixtures";
import type { IconSettings } from "@/types/favicon";

const settings: IconSettings = { scale: 100, padding: 10, background: "#112233", transparent: false };

describe("generateNextjsProfile", () => {
  it("produces exactly the eight specified entries in stable order", async () => {
    const source = await makePng(20, 20);
    const files = await generateNextjsProfile({ sourceBuffer: source, sourceFormat: "png", settings });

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
    const source = await makePng(20, 20);
    const files = await generateNextjsProfile({ sourceBuffer: source, sourceFormat: "png", settings });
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
    const source = await makePng(20, 20);
    const files = await generateNextjsProfile({ sourceBuffer: source, sourceFormat: "png", settings });
    const ico = files.find((file) => file.path === "app/favicon.ico")!.data;

    expect(ico.readUInt16LE(2)).toBe(1);
    expect(ico.readUInt16LE(4)).toBe(3);
    const sizes = [0, 1, 2].map((index) => ico.readUInt8(6 + index * 16));
    expect(sizes).toEqual([16, 32, 48]);
  });

  it("produces a manifest consistent with the archive paths and submitted background", async () => {
    const source = await makePng(20, 20);
    const files = await generateNextjsProfile({ sourceBuffer: source, sourceFormat: "png", settings });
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

  it("documents placeholders and forced-opaque assets in the generated README", async () => {
    const source = await makePng(20, 20);
    const files = await generateNextjsProfile({ sourceBuffer: source, sourceFormat: "png", settings });
    const readme = files.find((file) => file.path === "README.md")!.data.toString("utf8");

    expect(readme).toContain("manifest.webmanifest");
    expect(readme).toContain("App");
    expect(readme).toContain("apple-icon.png");
    expect(readme).toContain("icon-maskable-512.png");
  });

  it("produces byte-identical files for identical input and settings", async () => {
    const source = await makePng(20, 20);
    const first = await generateNextjsProfile({ sourceBuffer: source, sourceFormat: "png", settings });
    const second = await generateNextjsProfile({ sourceBuffer: Buffer.from(source), sourceFormat: "png", settings: { ...settings } });

    for (let i = 0; i < first.length; i++) {
      expect(first[i].data.equals(second[i].data), first[i].path).toBe(true);
    }
  });
});

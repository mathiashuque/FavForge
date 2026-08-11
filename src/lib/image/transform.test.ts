import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { renderRasterTarget } from "./transform";
import { makePng } from "./test-fixtures";
import type { IconSettings } from "@/types/favicon";

const baseSettings: IconSettings = { scale: 100, padding: 10, background: "#336699", transparent: false };

describe("renderRasterTarget", () => {
  it("renders a PNG at the exact requested target size", async () => {
    const source = await makePng(20, 20);
    const output = await renderRasterTarget(source, "png", 64, baseSettings, "respect");
    const metadata = await sharp(output).metadata();
    expect(metadata.format).toBe("png");
    expect(metadata.width).toBe(64);
    expect(metadata.height).toBe(64);
  });

  it("uses a transparent canvas when transparent is true and mode respects it", async () => {
    const source = await makePng(20, 20);
    const output = await renderRasterTarget(source, "png", 32, { ...baseSettings, transparent: true }, "respect");
    const metadata = await sharp(output).metadata();
    expect(metadata.hasAlpha).toBe(true);

    const corner = await sharp(output).extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer();
    expect(corner[3]).toBe(0);
  });

  it("forces an opaque background even when transparent is true in forceOpaque mode", async () => {
    const source = await makePng(20, 20);
    const output = await renderRasterTarget(source, "png", 32, { ...baseSettings, transparent: true }, "forceOpaque");
    const corner = await sharp(output).extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer();
    expect(corner[3]).toBe(255);
    expect([corner[0], corner[1], corner[2]]).toEqual([0x33, 0x66, 0x99]);
  });

  it("strips the source's own metadata, never carrying it into the output", async () => {
    const source = await sharp({ create: { width: 20, height: 20, channels: 4, background: { r: 1, g: 2, b: 3, alpha: 1 } } })
      .withMetadata({ exif: { IFD0: { Copyright: "Test" } } })
      .png()
      .toBuffer();
    const output = await renderRasterTarget(source, "png", 32, baseSettings, "respect");
    const metadata = await sharp(output).metadata();
    expect(metadata.exif?.toString("utf8")).not.toContain("Test");
  });

  it("embeds FavForge creator metadata by default", async () => {
    const source = await makePng(20, 20);
    const output = await renderRasterTarget(source, "png", 32, baseSettings, "respect");
    const metadata = await sharp(output).metadata();
    expect(metadata.exif?.toString("utf8")).toContain("FavForge");
  });

  it("omits all metadata when embedMetadata is false", async () => {
    const source = await makePng(20, 20);
    const output = await renderRasterTarget(source, "png", 32, baseSettings, "respect", undefined, false);
    const metadata = await sharp(output).metadata();
    expect(metadata.exif).toBeUndefined();
  });
});

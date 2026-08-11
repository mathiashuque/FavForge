import sharp from "sharp";
import type { IconSettings } from "@/types/favicon";
import type { SourceFormat } from "./inspect";
import { computeArtworkBoxSize, computeAxisPlacement } from "./layout";

export type BackgroundMode = "respect" | "forceOpaque";

type RgbaColor = { r: number; g: number; b: number; alpha: number };

function hexToRgba(hex: string): RgbaColor {
  const value = hex.replace("#", "");
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
    alpha: 1,
  };
}

export async function renderRasterTarget(
  sourceBuffer: Buffer,
  sourceFormat: SourceFormat,
  targetSize: number,
  settings: IconSettings,
  backgroundMode: BackgroundMode,
  svgDensity?: number,
  embedMetadata = true,
): Promise<Buffer> {
  const useTransparent = backgroundMode === "respect" && settings.transparent;
  const backgroundColor: RgbaColor = useTransparent ? { r: 0, g: 0, b: 0, alpha: 0 } : hexToRgba(settings.background);

  const artSize = computeArtworkBoxSize(targetSize, settings.padding, settings.scale);

  const sourceOptions = sourceFormat === "svg" ? { density: svgDensity ?? 72 } : undefined;
  const resizedBuffer = await sharp(sourceBuffer, sourceOptions)
    .rotate()
    .resize(artSize, artSize, { fit: "inside" })
    .png()
    .toBuffer();

  const resizedMeta = await sharp(resizedBuffer).metadata();
  const rw = resizedMeta.width ?? artSize;
  const rh = resizedMeta.height ?? artSize;

  const xPlacement = computeAxisPlacement(targetSize, rw);
  const yPlacement = computeAxisPlacement(targetSize, rh);

  let artworkPipeline = sharp(resizedBuffer);
  const needsCrop = xPlacement.srcStart > 0 || yPlacement.srcStart > 0 || xPlacement.length < rw || yPlacement.length < rh;
  if (needsCrop) {
    artworkPipeline = artworkPipeline.extract({
      left: xPlacement.srcStart,
      top: yPlacement.srcStart,
      width: Math.max(1, xPlacement.length),
      height: Math.max(1, yPlacement.length),
    });
  }
  const artworkBuffer = await artworkPipeline.png().toBuffer();

  let output = sharp({
    create: {
      width: targetSize,
      height: targetSize,
      channels: 4,
      background: backgroundColor,
    },
  }).composite([{ input: artworkBuffer, left: xPlacement.destStart, top: yPlacement.destStart }]);

  if (embedMetadata) {
    output = output.withMetadata({ exif: { IFD0: { Software: "FavForge" } } });
  }

  return output.png({ compressionLevel: 9 }).toBuffer();
}

import sharp from "sharp";
import { isSafeSvgSource } from "@/lib/image/inspect";
import { MAX_DECODED_PIXELS, MAX_IMAGE_DIMENSION } from "./limits";

export type InspectedRemoteImage =
  | { format: "svg"; safe: true; square: boolean; width?: number; height?: number }
  | { format: "png" | "jpeg" | "webp" | "gif"; width: number; height: number; square: boolean }
  | { format: "unknown" };

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPEG_SIGNATURE = Buffer.from([0xff, 0xd8, 0xff]);
const GIF_SIGNATURE_87 = Buffer.from("GIF87a", "ascii");
const GIF_SIGNATURE_89 = Buffer.from("GIF89a", "ascii");
const SVG_START = /^\s*(<\?xml[^>]*\?>\s*)?(<!--[\s\S]*?-->\s*)*<svg[\s>]/i;

function looksLikeSvg(buffer: Buffer): boolean {
  return SVG_START.test(buffer.subarray(0, 2048).toString("utf8"));
}

function detectSignature(buffer: Buffer): "png" | "jpeg" | "gif" | "svg" | "unknown" {
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(PNG_SIGNATURE)) return "png";
  if (buffer.length >= 3 && buffer.subarray(0, 3).equals(JPEG_SIGNATURE)) return "jpeg";
  if (buffer.length >= 6 && (buffer.subarray(0, 6).equals(GIF_SIGNATURE_87) || buffer.subarray(0, 6).equals(GIF_SIGNATURE_89))) return "gif";
  if (looksLikeSvg(buffer)) return "svg";
  return "unknown";
}

/**
 * Inspects a fetched remote image's bytes: verifies the real signature (never trusts a declared
 * MIME type alone), and for raster formats decodes bounded metadata via sharp using the same
 * decode-bomb guard (`limitInputPixels`, `unlimited: false`) as `src/lib/image/inspect.ts`. SVG
 * bytes are only ever treated as text for a safety-pattern scan and, if safe, decoded via sharp
 * for intrinsic size — the raw SVG markup is never returned to the client or inserted into any
 * DOM/JSX.
 */
export async function inspectRemoteImage(buffer: Buffer): Promise<InspectedRemoteImage> {
  const signature = detectSignature(buffer);

  if (signature === "svg") {
    const text = buffer.subarray(0, 512 * 1024).toString("utf8");
    if (!isSafeSvgSource(text)) {
      return { format: "unknown" };
    }
    try {
      const metadata = await sharp(buffer, { limitInputPixels: MAX_DECODED_PIXELS, unlimited: false }).metadata();
      const width = metadata.width;
      const height = metadata.height;
      const square = typeof width === "number" && typeof height === "number" && width > 0 && width === height;
      return { format: "svg", safe: true, square, width, height };
    } catch {
      return { format: "svg", safe: true, square: false };
    }
  }

  if (signature === "png" || signature === "jpeg" || signature === "gif") {
    try {
      const metadata = await sharp(buffer, { limitInputPixels: MAX_DECODED_PIXELS, unlimited: false }).metadata();
      if (!metadata.width || !metadata.height) return { format: "unknown" };
      if (metadata.width > MAX_IMAGE_DIMENSION || metadata.height > MAX_IMAGE_DIMENSION) return { format: "unknown" };
      return {
        format: signature,
        width: metadata.width,
        height: metadata.height,
        square: metadata.width === metadata.height,
      };
    } catch {
      return { format: "unknown" };
    }
  }

  return { format: "unknown" };
}

import sharp from "sharp";
import { ApiError } from "@/lib/api/response";
import { MAX_DECODED_PIXELS, MAX_SOURCE_DIMENSION } from "./limits";

export type SourceFormat = "png" | "jpeg" | "svg";

export type InspectedImage = {
  format: SourceFormat;
  /** Rasterization density (dpi) chosen so the largest export target renders sharply. */
  svgDensity?: number;
};

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPEG_SIGNATURE = Buffer.from([0xff, 0xd8, 0xff]);

const MIME_FORMAT: Record<string, SourceFormat> = {
  "image/png": "png",
  "image/jpeg": "jpeg",
  "image/svg+xml": "svg",
};

/** The largest raster target the universal package renders; sizes SVG density. */
const LARGEST_EXPORT_TARGET_PX = 512;

// These run on untrusted input, so none may backtrack: a comment body cannot cross "-->",
// and a tag cannot run into the next "<".
const SVG_START = /^\s*(<\?xml[^>]*\?>\s*)?(<!--(?:(?!-->)[\s\S])*-->\s*)*<svg[\s>]/i;
const SVG_ROOT_TAG = /<svg\b[^<>]*>/i;

function hasIntrinsicSize(svgText: string): boolean {
  const match = svgText.match(SVG_ROOT_TAG);
  if (!match) return false;
  const tag = match[0];
  const hasWidthHeight = /\bwidth\s*=/i.test(tag) && /\bheight\s*=/i.test(tag);
  const hasViewBox = /\bviewBox\s*=/i.test(tag);
  return hasWidthHeight || hasViewBox;
}

const UNSAFE_SVG_PATTERNS = [
  /<script[\s>]/i,
  /\son[a-z]+\s*=/i,
  /<!doctype/i,
  /<!entity/i,
  /<foreignobject[\s>]/i,
  /javascript:/i,
  /xlink:href\s*=\s*["']\s*https?:/i,
  /\bhref\s*=\s*["']\s*https?:/i,
  /url\(\s*(?:["']\s*)?https?:/i,
];

export function detectSignatureFormat(buffer: Buffer): SourceFormat | null {
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(PNG_SIGNATURE)) return "png";
  if (buffer.length >= 3 && buffer.subarray(0, 3).equals(JPEG_SIGNATURE)) return "jpeg";
  if (looksLikeSvg(buffer)) return "svg";
  return null;
}

export function looksLikeSvg(buffer: Buffer): boolean {
  return SVG_START.test(buffer.subarray(0, 2048).toString("utf8"));
}

export function isSafeSvgSource(svgText: string): boolean {
  return !UNSAFE_SVG_PATTERNS.some((pattern) => pattern.test(svgText));
}

export async function inspectSourceImage(buffer: Buffer, declaredMimeType: string): Promise<InspectedImage> {
  const declaredFormat = MIME_FORMAT[declaredMimeType];
  const signatureFormat = detectSignatureFormat(buffer);

  if (!declaredFormat || !signatureFormat || signatureFormat !== declaredFormat) {
    throw new ApiError(415, "UNSUPPORTED_IMAGE_TYPE", "Upload a PNG, JPEG, or SVG image whose contents match its declared type.");
  }

  if (signatureFormat === "svg") {
    const svgText = buffer.toString("utf8");
    if (!isSafeSvgSource(svgText)) {
      throw new ApiError(422, "UNPROCESSABLE_IMAGE", "The SVG source contains unsupported or unsafe content.");
    }
    if (!hasIntrinsicSize(svgText)) {
      throw new ApiError(422, "UNPROCESSABLE_IMAGE", "The SVG is missing valid width and height.");
    }
    return inspectSvg(buffer);
  }

  return inspectRaster(buffer, signatureFormat);
}

async function inspectRaster(buffer: Buffer, format: "png" | "jpeg"): Promise<InspectedImage> {
  const metadata = await decodeMetadata(buffer, "The image could not be decoded.");

  if (metadata.format !== format) {
    throw new ApiError(415, "UNSUPPORTED_IMAGE_TYPE", "The image's decoded format does not match its declared type.");
  }
  if ((metadata.pages ?? 1) > 1) {
    throw new ApiError(422, "UNPROCESSABLE_IMAGE", "Only single-frame images are supported.");
  }
  if (!metadata.width || !metadata.height) {
    throw new ApiError(422, "UNPROCESSABLE_IMAGE", "The image is missing valid dimensions.");
  }
  if (metadata.width > MAX_SOURCE_DIMENSION || metadata.height > MAX_SOURCE_DIMENSION) {
    throw new ApiError(422, "UNPROCESSABLE_IMAGE", "The image exceeds the maximum supported dimensions.");
  }
  if (metadata.width * metadata.height > MAX_DECODED_PIXELS) {
    throw new ApiError(422, "UNPROCESSABLE_IMAGE", "The image exceeds the maximum supported pixel count.");
  }

  return { format };
}

async function inspectSvg(buffer: Buffer): Promise<InspectedImage> {
  const metadata = await decodeMetadata(buffer, "The SVG could not be decoded.");

  if ((metadata.pages ?? 1) > 1) {
    throw new ApiError(422, "UNPROCESSABLE_IMAGE", "Only single-page SVGs are supported.");
  }
  if (!metadata.width || !metadata.height) {
    throw new ApiError(422, "UNPROCESSABLE_IMAGE", "The SVG is missing valid width and height.");
  }

  const largestIntrinsic = Math.max(metadata.width, metadata.height);
  const density = Math.min(2400, Math.max(72, Math.round(72 * (LARGEST_EXPORT_TARGET_PX / largestIntrinsic))));
  const effectiveSize = Math.round(largestIntrinsic * (density / 72));

  if (effectiveSize > MAX_SOURCE_DIMENSION || effectiveSize * effectiveSize > MAX_DECODED_PIXELS) {
    throw new ApiError(422, "UNPROCESSABLE_IMAGE", "The SVG exceeds the maximum supported dimensions.");
  }

  return { format: "svg", svgDensity: density };
}

async function decodeMetadata(buffer: Buffer, failureMessage: string) {
  try {
    return await sharp(buffer, { limitInputPixels: MAX_DECODED_PIXELS, unlimited: false }).metadata();
  } catch {
    throw new ApiError(422, "UNPROCESSABLE_IMAGE", failureMessage);
  }
}

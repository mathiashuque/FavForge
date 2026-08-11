import { MAX_ICO_FRAMES } from "./limits";

export type IcoFrame = {
  width: number;
  height: number;
  bitCount: number;
};

export type IcoParseResult = { ok: true; frames: IcoFrame[] } | { ok: false; reason: "invalid-header" | "truncated" | "not-ico" };

const ICONDIR_SIZE = 6;
const ICONDIRENTRY_SIZE = 16;

/**
 * Parses the ICO/CUR directory header (6-byte ICONDIR + N x 16-byte ICONDIRENTRY records) to
 * read frame dimensions. This is a simple, well-documented, fixed binary layout; sharp does not
 * expose ICO frame bookkeeping, so this is hand-rolled rather than adding a dependency. Only
 * reads the directory — it does not decode pixel data (see `image.ts` for guarded-sharp decode
 * checks on the extracted per-frame bytes).
 */
export function parseIcoDirectory(buffer: Buffer): IcoParseResult {
  if (buffer.length < ICONDIR_SIZE) return { ok: false, reason: "truncated" };

  const reserved = buffer.readUInt16LE(0);
  const type = buffer.readUInt16LE(2);
  const count = buffer.readUInt16LE(4);

  if (reserved !== 0 || (type !== 1 && type !== 2)) return { ok: false, reason: "not-ico" };
  if (count === 0) return { ok: false, reason: "invalid-header" };

  const frameCount = Math.min(count, MAX_ICO_FRAMES);
  const requiredBytes = ICONDIR_SIZE + frameCount * ICONDIRENTRY_SIZE;
  if (buffer.length < requiredBytes) return { ok: false, reason: "truncated" };

  const frames: IcoFrame[] = [];
  for (let i = 0; i < frameCount; i++) {
    const offset = ICONDIR_SIZE + i * ICONDIRENTRY_SIZE;
    const rawWidth = buffer.readUInt8(offset);
    const rawHeight = buffer.readUInt8(offset + 1);
    const bitCount = buffer.readUInt16LE(offset + 6);
    // 0 encodes 256 in the ICO format.
    const width = rawWidth === 0 ? 256 : rawWidth;
    const height = rawHeight === 0 ? 256 : rawHeight;
    frames.push({ width, height, bitCount });
  }

  return { ok: true, frames };
}

export function hasFrameSize(frames: IcoFrame[], size: number): boolean {
  return frames.some((f) => f.width === size && f.height === size);
}

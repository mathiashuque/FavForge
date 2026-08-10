export type IcoFrame = { size: number; png: Buffer };

const ICONDIR_SIZE = 6;
const ICONDIRENTRY_SIZE = 16;

/** Builds a Windows ICO container from PNG-encoded frames (valid since Windows Vista). */
export function buildIco(frames: IcoFrame[]): Buffer {
  const directorySize = ICONDIR_SIZE + ICONDIRENTRY_SIZE * frames.length;

  const header = Buffer.alloc(ICONDIR_SIZE);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(frames.length, 4);

  const entries: Buffer[] = [];
  const dataParts: Buffer[] = [];
  let offset = directorySize;

  for (const frame of frames) {
    const dimensionByte = frame.size >= 256 ? 0 : frame.size;
    const entry = Buffer.alloc(ICONDIRENTRY_SIZE);
    entry.writeUInt8(dimensionByte, 0);
    entry.writeUInt8(dimensionByte, 1);
    entry.writeUInt8(0, 2); // color count (0 = no palette)
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // color planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(frame.png.length, 8);
    entry.writeUInt32LE(offset, 12);

    entries.push(entry);
    dataParts.push(frame.png);
    offset += frame.png.length;
  }

  return Buffer.concat([header, ...entries, ...dataParts]);
}

import { describe, expect, it } from "vitest";
import { buildIco } from "./ico";

function readIco(buffer: Buffer) {
  const count = buffer.readUInt16LE(4);
  const entries = [];
  for (let i = 0; i < count; i++) {
    const base = 6 + i * 16;
    const rawSize = buffer.readUInt8(base);
    entries.push({
      size: rawSize === 0 ? 256 : rawSize,
      byteLength: buffer.readUInt32LE(base + 8),
      offset: buffer.readUInt32LE(base + 12),
    });
  }
  return { count, entries };
}

describe("buildIco", () => {
  it("produces a valid ICO header with matching frame count", () => {
    const frames = [16, 32, 48].map((size) => ({ size, png: Buffer.from(`png-${size}`) }));
    const ico = buildIco(frames);

    expect(ico.readUInt16LE(0)).toBe(0);
    expect(ico.readUInt16LE(2)).toBe(1);
    expect(ico.readUInt16LE(4)).toBe(3);
  });

  it("records correct sizes, lengths, and offsets for each frame", () => {
    const frames = [16, 32, 48].map((size) => ({ size, png: Buffer.from(`png-${size}`) }));
    const ico = buildIco(frames);
    const { entries } = readIco(ico);

    expect(entries.map((entry) => entry.size)).toEqual([16, 32, 48]);
    entries.forEach((entry, index) => {
      const frame = frames[index];
      expect(entry.byteLength).toBe(frame.png.length);
      expect(ico.subarray(entry.offset, entry.offset + entry.byteLength)).toEqual(frame.png);
    });
  });

  it("encodes size 256 as byte 0 per the ICO spec", () => {
    const ico = buildIco([{ size: 256, png: Buffer.from("big") }]);
    const { entries } = readIco(ico);
    expect(entries[0].size).toBe(256);
  });
});

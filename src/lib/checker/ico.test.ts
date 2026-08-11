import { describe, expect, it } from "vitest";
import { hasFrameSize, parseIcoDirectory } from "./ico";

function buildIco(frames: { width: number; height: number; bitCount: number }[]): Buffer {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(frames.length, 4);

  const entries = frames.map((frame) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(frame.width === 256 ? 0 : frame.width, 0);
    entry.writeUInt8(frame.height === 256 ? 0 : frame.height, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(frame.bitCount, 6);
    entry.writeUInt32LE(100, 8);
    entry.writeUInt32LE(header.length + frames.length * 16, 12);
    return entry;
  });

  return Buffer.concat([header, ...entries]);
}

describe("parseIcoDirectory", () => {
  it("parses standard 16/32/48 frames", () => {
    const buffer = buildIco([
      { width: 16, height: 16, bitCount: 32 },
      { width: 32, height: 32, bitCount: 32 },
      { width: 48, height: 48, bitCount: 32 },
    ]);
    const result = parseIcoDirectory(buffer);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.frames).toHaveLength(3);
      expect(hasFrameSize(result.frames, 16)).toBe(true);
      expect(hasFrameSize(result.frames, 32)).toBe(true);
      expect(hasFrameSize(result.frames, 48)).toBe(true);
      expect(hasFrameSize(result.frames, 64)).toBe(false);
    }
  });

  it("interprets a 0 byte dimension as 256", () => {
    const buffer = buildIco([{ width: 256, height: 256, bitCount: 32 }]);
    const result = parseIcoDirectory(buffer);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.frames[0]).toEqual({ width: 256, height: 256, bitCount: 32 });
  });

  it("rejects truncated buffers", () => {
    expect(parseIcoDirectory(Buffer.from([0, 0, 1, 0]))).toEqual({ ok: false, reason: "truncated" });
  });

  it("rejects a buffer with the wrong reserved/type fields", () => {
    const header = Buffer.alloc(6);
    header.writeUInt16LE(1, 0); // reserved should be 0
    header.writeUInt16LE(1, 2);
    header.writeUInt16LE(1, 4);
    expect(parseIcoDirectory(header)).toEqual({ ok: false, reason: "not-ico" });
  });

  it("rejects a header claiming more entries than the buffer holds", () => {
    const header = Buffer.alloc(6);
    header.writeUInt16LE(0, 0);
    header.writeUInt16LE(1, 2);
    header.writeUInt16LE(5, 4);
    expect(parseIcoDirectory(header)).toEqual({ ok: false, reason: "truncated" });
  });
});

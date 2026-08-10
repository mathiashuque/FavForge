import { describe, expect, it } from "vitest";
import { buildZip, type ZipEntryInput } from "./zip";

/** Minimal STORE-method ZIP reader used only to assert what buildZip produced. */
function readZip(buffer: Buffer): { path: string; data: Buffer }[] {
  const entries: { path: string; data: Buffer }[] = [];
  let offset = 0;
  while (buffer.readUInt32LE(offset) === 0x04034b50) {
    const nameLength = buffer.readUInt16LE(offset + 26);
    const extraLength = buffer.readUInt16LE(offset + 28);
    const compressedSize = buffer.readUInt32LE(offset + 18);
    const nameStart = offset + 30;
    const dataStart = nameStart + nameLength + extraLength;
    const path = buffer.subarray(nameStart, nameStart + nameLength).toString("utf8");
    const data = buffer.subarray(dataStart, dataStart + compressedSize);
    entries.push({ path, data: Buffer.from(data) });
    offset = dataStart + compressedSize;
  }
  return entries;
}

describe("buildZip", () => {
  const sampleEntries: ZipEntryInput[] = [
    { path: "app/icon.png", data: Buffer.from("icon-bytes") },
    { path: "README.md", data: Buffer.from("readme text") },
  ];

  it("round-trips entry paths and bytes in order", () => {
    const zip = buildZip(sampleEntries);
    const parsed = readZip(zip);

    expect(parsed).toHaveLength(2);
    expect(parsed[0].path).toBe("app/icon.png");
    expect(parsed[0].data.toString()).toBe("icon-bytes");
    expect(parsed[1].path).toBe("README.md");
    expect(parsed[1].data.toString()).toBe("readme text");
  });

  it("ends with a valid end-of-central-directory signature", () => {
    const zip = buildZip(sampleEntries);
    expect(zip.readUInt32LE(zip.length - 22)).toBe(0x06054b50);
  });

  it("produces byte-identical output for identical input", () => {
    const first = buildZip(sampleEntries);
    const second = buildZip([
      { path: "app/icon.png", data: Buffer.from("icon-bytes") },
      { path: "README.md", data: Buffer.from("readme text") },
    ]);
    expect(first.equals(second)).toBe(true);
  });

  it("produces different output when content differs", () => {
    const first = buildZip(sampleEntries);
    const second = buildZip([{ path: "app/icon.png", data: Buffer.from("different-bytes") }, sampleEntries[1]]);
    expect(first.equals(second)).toBe(false);
  });

  it("normalizes backslash path separators to forward slashes", () => {
    const zip = buildZip([{ path: "app\\icon.png", data: Buffer.from("x") }]);
    const parsed = readZip(zip);
    expect(parsed[0].path).toBe("app/icon.png");
  });
});

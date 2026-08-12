import { describe, expect, it } from "vitest";
import { hasSizeToken, parseManifest, parseSizes } from "./manifest";
import { MAX_MANIFEST_BYTES } from "./limits";

describe("parseManifest", () => {
  it("parses a valid manifest", () => {
    const manifest = {
      name: "Example",
      short_name: "Ex",
      background_color: "#fff",
      theme_color: "#000",
      icons: [
        { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
        { src: "/icon-mask.png", sizes: "512x512", purpose: "maskable" },
      ],
    };
    const result = parseManifest(Buffer.from(JSON.stringify(manifest)));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.manifest.name).toBe("Example");
      expect(result.manifest.icons).toHaveLength(3);
    }
  });

  it("rejects invalid JSON", () => {
    const result = parseManifest(Buffer.from("{not json"));
    expect(result).toEqual({ ok: false, reason: "invalid-json" });
  });

  it("rejects a non-object top level", () => {
    const result = parseManifest(Buffer.from(JSON.stringify([1, 2, 3])));
    expect(result).toEqual({ ok: false, reason: "invalid-shape" });
  });

  it("rejects an oversized manifest", () => {
    const big = Buffer.alloc(MAX_MANIFEST_BYTES + 1, "a");
    const result = parseManifest(big);
    expect(result).toEqual({ ok: false, reason: "too-large" });
  });

  it("ignores malformed icon entries without throwing", () => {
    const manifest = { icons: [null, { src: 123 }, { src: "/ok.png" }] };
    const result = parseManifest(Buffer.from(JSON.stringify(manifest)));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.manifest.icons).toEqual([{ src: "/ok.png", sizes: undefined, type: undefined, purpose: undefined }]);
  });
});

describe("parseSizes", () => {
  it("parses WxH", () => {
    expect(parseSizes("192x192")).toEqual({ width: 192, height: 192 });
    expect(parseSizes("48x48 192x192 any")).toEqual({ width: 48, height: 48 });
  });

  it("returns null for missing or malformed input", () => {
    expect(parseSizes(undefined)).toBeNull();
    expect(parseSizes("any")).toBeNull();
    expect(parseSizes("192")).toBeNull();
  });
});

describe("hasSizeToken", () => {
  it("matches any size token rather than only the first", () => {
    expect(hasSizeToken("48x48 192x192 any", 192)).toBe(true);
    expect(hasSizeToken("48x48 192x192 any", 512)).toBe(false);
  });
});

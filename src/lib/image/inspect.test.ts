import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/response";
import { detectSignatureFormat, inspectSourceImage, isSafeSvgSource } from "./inspect";
import { makeJpeg, makeLargePng, makePng, makeSvg, makeUnsafeSvg } from "./test-fixtures";
import { MAX_SOURCE_DIMENSION } from "./limits";

describe("detectSignatureFormat", () => {
  it("detects PNG, JPEG, and SVG signatures", async () => {
    expect(detectSignatureFormat(await makePng())).toBe("png");
    expect(detectSignatureFormat(await makeJpeg())).toBe("jpeg");
    expect(detectSignatureFormat(makeSvg())).toBe("svg");
  });

  it("returns null for unrecognized content", () => {
    expect(detectSignatureFormat(Buffer.from("not an image"))).toBeNull();
  });
});

describe("isSafeSvgSource", () => {
  it("accepts a plain SVG", () => {
    expect(isSafeSvgSource(makeSvg().toString("utf8"))).toBe(true);
  });

  it("rejects scripts, event handlers, doctypes, and external references", () => {
    expect(isSafeSvgSource(makeUnsafeSvg().toString("utf8"))).toBe(false);
    expect(isSafeSvgSource('<svg onload="alert(1)"></svg>')).toBe(false);
    expect(isSafeSvgSource("<!DOCTYPE svg><svg></svg>")).toBe(false);
    expect(isSafeSvgSource('<svg><foreignObject></foreignObject></svg>')).toBe(false);
    expect(isSafeSvgSource('<svg><image href="https://example.com/x.png"/></svg>')).toBe(false);
  });
});

describe("inspectSourceImage", () => {
  it("accepts a valid PNG", async () => {
    const result = await inspectSourceImage(await makePng(), "image/png");
    expect(result.format).toBe("png");
  });

  it("accepts a valid JPEG", async () => {
    const result = await inspectSourceImage(await makeJpeg(), "image/jpeg");
    expect(result.format).toBe("jpeg");
  });

  it("accepts a safe SVG and returns a rasterization density", async () => {
    const result = await inspectSourceImage(makeSvg(64, 64), "image/svg+xml");
    expect(result.format).toBe("svg");
    expect(result.svgDensity).toBeGreaterThan(0);
  });

  it("rejects a declared type that disagrees with the file signature (415)", async () => {
    await expect(inspectSourceImage(await makePng(), "image/jpeg")).rejects.toMatchObject({
      status: 415,
      code: "UNSUPPORTED_IMAGE_TYPE",
    });
  });

  it("rejects an unsupported declared type (415)", async () => {
    await expect(inspectSourceImage(await makePng(), "image/gif")).rejects.toMatchObject({ status: 415 });
  });

  it("rejects unsafe SVG content (422)", async () => {
    await expect(inspectSourceImage(makeUnsafeSvg(), "image/svg+xml")).rejects.toMatchObject({
      status: 422,
      code: "UNPROCESSABLE_IMAGE",
    });
  });

  it("rejects corrupt image bytes with the declared PNG signature prefix stripped (422)", async () => {
    const corrupt = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from("not really a png")]);
    await expect(inspectSourceImage(corrupt, "image/png")).rejects.toBeInstanceOf(ApiError);
  });

  it("rejects images exceeding the maximum source dimension (422)", async () => {
    const oversized = await makeLargePng(MAX_SOURCE_DIMENSION + 1, 10);
    await expect(inspectSourceImage(oversized, "image/png")).rejects.toMatchObject({
      status: 422,
      code: "UNPROCESSABLE_IMAGE",
    });
  }, 20000);

  it("rejects an SVG with no intrinsic dimensions (422)", async () => {
    const dimensionless = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10"/></svg>');
    await expect(inspectSourceImage(dimensionless, "image/svg+xml")).rejects.toMatchObject({ status: 422 });
  });
});

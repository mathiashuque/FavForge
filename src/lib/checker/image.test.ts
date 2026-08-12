import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { createSafePreviewDataUrl, inspectRemoteImage } from "./image";

describe("remote image inspection", () => {
  it("detects WebP by signature and creates a bounded sanitized PNG preview", async () => {
    const webp = await sharp({ create: { width: 96, height: 96, channels: 4, background: "#ff6600" } }).webp().toBuffer();
    const image = await inspectRemoteImage(webp);
    expect(image).toMatchObject({ format: "webp", width: 96, height: 96, square: true });
    await expect(createSafePreviewDataUrl(webp, image)).resolves.toMatch(/^data:image\/png;base64,/);
  });
});

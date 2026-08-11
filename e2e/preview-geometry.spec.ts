import { test, expect } from "@playwright/test";
import { localeCopy } from "./fixtures/copy";
import { svgFile } from "./fixtures/files";
import { uploadViaKeyboard } from "./fixtures/actions";

const previewSectionIds = ["browser-preview-title", "search-preview-title", "ios-preview-title", "android-preview-title"];

const combinations: Array<{ padding: number; scale: number }> = [
  { padding: 0, scale: 50 },
  { padding: 10, scale: 100 },
  { padding: 30, scale: 100 },
  { padding: 0, scale: 150 },
  { padding: 30, scale: 150 },
];

for (const copy of Object.values(localeCopy)) {
  test(`${copy.locale}: preview artwork canvases stay fixed-size and clipped across padding/scale changes`, async ({ page }) => {
    await page.goto(copy.generatorPath);
    await uploadViaKeyboard(page, svgFile(), copy.locale);

    const scaleInput = page.locator("#scale-range");
    const paddingInput = page.locator("#padding-range");

    const canvasSizesBefore: Record<string, { width: number; height: number } | null> = {};
    for (const sectionId of previewSectionIds) {
      const canvas = page.locator(`section[aria-labelledby="${sectionId}"] [data-testid="preview-artwork-canvas"]`).first();
      await expect(canvas).toBeVisible();
      await expect(canvas.locator("img")).toBeVisible();
      const box = await canvas.boundingBox();
      canvasSizesBefore[sectionId] = box && { width: box.width, height: box.height };
    }

    for (const { padding, scale } of combinations) {
      await paddingInput.fill(String(padding));
      await scaleInput.fill(String(scale));

      for (const sectionId of previewSectionIds) {
        const canvas = page.locator(`section[aria-labelledby="${sectionId}"] [data-testid="preview-artwork-canvas"]`).first();
        // The canvas is the fixed icon frame: its own size must never change with
        // padding/scale, and it must keep clipping to that fixed size (no page overflow).
        const box = await canvas.boundingBox();
        const before = canvasSizesBefore[sectionId];
        expect(box).not.toBeNull();
        expect(before).not.toBeNull();
        if (box && before) {
          expect(box.width).toBeCloseTo(before.width, 0);
          expect(box.height).toBeCloseTo(before.height, 0);
        }
        await expect(canvas.locator("img")).toBeVisible();
      }

      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1);
    }
  });
}

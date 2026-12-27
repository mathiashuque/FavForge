import { test, expect } from "@playwright/test";
import { localeCopy } from "./fixtures/copy";
import { svgFile } from "./fixtures/files";
import { openSection, uploadViaKeyboard } from "./fixtures/actions";

const copy = localeCopy.en;

test.use({ viewport: { width: 1280, height: 1000 } });

test("scale and padding stay compact on a wide desktop card, across roles, and remain keyboard-operable", async ({ page }) => {
  await page.goto(copy.generatorPath);
  await uploadViaKeyboard(page, svgFile());

  const scaleInput = page.locator("#scale-range");
  const paddingInput = page.locator("#padding-range");

  const [scaleBox, paddingBox] = await Promise.all([scaleInput.boundingBox(), paddingInput.boundingBox()]);
  expect(scaleBox).not.toBeNull();
  expect(paddingBox).not.toBeNull();
  if (scaleBox && paddingBox) {
    // The card spans most of a 1280px viewport; the track itself must stay a short, intentional width rather than stretching to fill it.
    expect(scaleBox.width).toBeLessThan(220);
    expect(paddingBox.width).toBeLessThan(220);
  }

  await scaleInput.focus();
  await page.keyboard.press("Home");
  await expect(scaleInput).toHaveValue("50");
  await page.keyboard.press("End");
  await expect(scaleInput).toHaveValue("150");
  await page.keyboard.press("ArrowDown");
  await expect(scaleInput).toHaveValue("149");

  await paddingInput.focus();
  await page.keyboard.press("Home");
  await expect(paddingInput).toHaveValue("0");
  await page.keyboard.press("ArrowRight");
  await expect(paddingInput).toHaveValue("1");
  await page.keyboard.press("End");
  await expect(paddingInput).toHaveValue("30");

  // A dedicated role (Apple) gets the same compact treatment under its own, non-duplicated ids.
  const iosRegion = page.getByRole("region", { name: copy.previews.iosHeading });
  await openSection(iosRegion, copy.editor.apple.heading);
  await iosRegion.getByLabel(copy.editor.apple.useDifferent).setInputFiles({ name: "apple-logo.svg", mimeType: "image/svg+xml", buffer: svgFile("apple-logo.svg").buffer });

  const appleScale = page.locator("#apple-scale");
  const applePadding = page.locator("#apple-padding");
  await expect(appleScale).toBeVisible();
  const appleScaleBox = await appleScale.boundingBox();
  expect(appleScaleBox).not.toBeNull();
  if (appleScaleBox) expect(appleScaleBox.width).toBeLessThan(220);

  await appleScale.focus();
  await page.keyboard.press("Home");
  await expect(appleScale).toHaveValue("50");
  await applePadding.focus();
  await page.keyboard.press("End");
  await expect(applePadding).toHaveValue("30");
});

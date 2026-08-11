import { test, expect } from "@playwright/test";
import { localeCopy } from "./fixtures/copy";
import { svgFile } from "./fixtures/files";
import { uploadViaKeyboard } from "./fixtures/actions";

const copy = localeCopy.en;

test.use({ viewport: { width: 375, height: 667 }, contextOptions: { reducedMotion: "reduce" } });

test("upload and generation stay usable at a narrow mobile viewport with reduced motion", async ({ page }) => {
  await page.goto(copy.generatorPath);

  const hasHorizontalOverflow = async () =>
    page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

  expect(await hasHorizontalOverflow()).toBe(false);

  await uploadViaKeyboard(page, svgFile());
  expect(await hasHorizontalOverflow()).toBe(false);

  // Switching a role to a dedicated icon reveals its settings via an opacity-only transition;
  // under reduced motion it must still appear immediately, fully visible and interactive.
  const searchRegion = page.getByRole("region", { name: copy.previews.searchHeading });
  await searchRegion.getByLabel(copy.editor.dark.useDifferent).setInputFiles({ name: "dark-logo.svg", mimeType: "image/svg+xml", buffer: svgFile("dark-logo.svg").buffer });
  const darkScale = searchRegion.locator("#dark-scale");
  await expect(darkScale).toBeVisible();
  await expect(darkScale).toBeEnabled();
  expect(await hasHorizontalOverflow()).toBe(false);

  const generateButton = page.getByRole("button", { name: copy.editor.generate });
  await expect(generateButton).toBeVisible();

  const downloadPromise = page.waitForEvent("download");
  await generateButton.click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("favforge-nextjs.zip");

  await expect(page.getByText(copy.generation.readyHeading, { exact: true })).toBeVisible();
  expect(await hasHorizontalOverflow()).toBe(false);
});

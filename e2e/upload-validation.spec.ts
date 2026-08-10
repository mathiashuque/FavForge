import { test, expect } from "@playwright/test";
import { localeCopy } from "./fixtures/copy";
import { oversizedPngFile, svgFile, unsupportedFile } from "./fixtures/files";
import { uploadViaKeyboard } from "./fixtures/actions";

const copy = localeCopy.en;

test.describe("keyboard upload and client validation", () => {
  test("keyboard-focused dropzone opens a file chooser and accepts a safe SVG", async ({ page }) => {
    await page.goto(copy.generatorPath);
    await uploadViaKeyboard(page, svgFile());

    await expect(page.getByRole("button", { name: copy.editor.remove })).toBeVisible();
  });

  test("an unsupported file type shows a localized alert and does not enter the editor", async ({ page }) => {
    await page.goto(copy.generatorPath);
    await uploadViaKeyboard(page, unsupportedFile());

    await expect(page.locator("#upload-error")).toHaveText(copy.invalidType);
    await expect(page.getByRole("button", { name: copy.editor.remove })).not.toBeVisible();
  });

  test("a file one byte over the 4 MB limit shows a localized alert and does not enter the editor", async ({ page }) => {
    await page.goto(copy.generatorPath);
    await uploadViaKeyboard(page, oversizedPngFile());

    await expect(page.locator("#upload-error")).toHaveText(copy.tooLarge);
    await expect(page.getByRole("button", { name: copy.editor.remove })).not.toBeVisible();
  });

  test("a subsequent valid upload clears a prior validation alert", async ({ page }) => {
    await page.goto(copy.generatorPath);
    await uploadViaKeyboard(page, unsupportedFile());
    await expect(page.locator("#upload-error")).toHaveText(copy.invalidType);

    await uploadViaKeyboard(page, svgFile());

    await expect(page.locator("#upload-error")).not.toBeVisible();
    await expect(page.getByRole("button", { name: copy.editor.remove })).toBeVisible();
  });
});

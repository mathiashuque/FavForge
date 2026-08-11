import { test, expect } from "@playwright/test";
import { localeCopy } from "./fixtures/copy";
import { svgFile } from "./fixtures/files";
import { uploadViaKeyboard } from "./fixtures/actions";

for (const copy of Object.values(localeCopy)) {
  test(`${copy.locale}: favicon path, version, and skip-metadata controls appear before Generate and accept valid input`, async ({ page }) => {
    await page.goto(copy.generatorPath);
    await uploadViaKeyboard(page, svgFile(), copy.locale);

    const basePathInput = page.getByLabel(copy.editor.output.basePath);
    const versionInput = page.getByLabel(copy.editor.output.version);
    const skipMetadataCheckbox = page.getByLabel(copy.editor.output.skipMetadataInjection);
    const generateButton = page.getByRole("button", { name: copy.editor.generate });

    await expect(basePathInput).toHaveValue("/");
    await expect(versionInput).toHaveValue("");
    await expect(skipMetadataCheckbox).not.toBeChecked();

    const basePathBox = await basePathInput.boundingBox();
    const generateBox = await generateButton.boundingBox();
    expect(basePathBox).not.toBeNull();
    expect(generateBox).not.toBeNull();
    if (basePathBox && generateBox) {
      expect(basePathBox.y).toBeLessThan(generateBox.y);
    }

    await basePathInput.fill("/my-favicon/");
    await versionInput.fill("3");
    await skipMetadataCheckbox.check();

    await expect(basePathInput).toHaveValue("/my-favicon/");
    await expect(versionInput).toHaveValue("3");
    await expect(skipMetadataCheckbox).toBeChecked();

    const downloadPromise = page.waitForEvent("download");
    await generateButton.click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("favforge-nextjs.zip");
  });

  test(`${copy.locale}: an invalid favicon path or version shows a localized validation message`, async ({ page }) => {
    await page.goto(copy.generatorPath);
    await uploadViaKeyboard(page, svgFile(), copy.locale);

    const basePathInput = page.getByLabel(copy.editor.output.basePath);
    const versionInput = page.getByLabel(copy.editor.output.version);

    await basePathInput.fill("not-root-relative");
    await expect(page.getByRole("alert").filter({ hasText: copy.editor.output.basePathInvalid })).toBeVisible();

    await basePathInput.fill("/ok/");
    await expect(page.getByRole("alert").filter({ hasText: copy.editor.output.basePathInvalid })).not.toBeVisible();

    await versionInput.fill("bad version!");
    await expect(page.getByRole("alert").filter({ hasText: copy.editor.output.versionInvalid })).toBeVisible();
  });
}

import { test, expect } from "@playwright/test";
import { localeCopy } from "./fixtures/copy";
import { svgFile } from "./fixtures/files";
import { mockGenerationSuccess, openSection, uploadViaKeyboard } from "./fixtures/actions";

for (const copy of Object.values(localeCopy)) {
  test(`${copy.locale}: Apple and manifest controls live in their preview cards and the generate action lives in the sticky left column`, async ({ page }) => {
    await page.goto(copy.generatorPath);
    await mockGenerationSuccess(page);
    await uploadViaKeyboard(page, svgFile(), copy.locale);

    const iosRegion = page.getByRole("region", { name: copy.previews.iosHeading });
    const androidRegion = page.getByRole("region", { name: copy.previews.androidHeading });

    // Apple controls (source picker, app name) live inside the iOS preview card, not the left editor column.
    await openSection(iosRegion, copy.editor.apple.heading);
    await iosRegion.getByLabel(copy.editor.apple.useDifferent).setInputFiles({ name: "apple-logo.svg", mimeType: "image/svg+xml", buffer: svgFile("apple-logo.svg").buffer });
    const appNameInput = iosRegion.getByLabel(copy.editor.apple.appName);
    await appNameInput.fill("My iOS App");
    await expect(iosRegion.getByText("My iOS App")).toBeVisible();

    const appleRevert = iosRegion.getByRole("button", { name: copy.editor.dark.revert });
    await expect(appleRevert).toBeVisible();
    await appleRevert.click();
    await expect(iosRegion.getByLabel(copy.editor.apple.useDifferent)).toBeVisible();

    // Manifest controls (source picker, name, colors) live inside the Android preview card.
    await openSection(androidRegion, copy.editor.manifest.heading);
    await androidRegion.getByLabel(copy.editor.manifest.useDifferent).setInputFiles({ name: "manifest-logo.svg", mimeType: "image/svg+xml", buffer: svgFile("manifest-logo.svg").buffer });
    const manifestNameInput = androidRegion.getByLabel(copy.editor.manifest.name);
    await manifestNameInput.fill("My Android App");
    await expect(androidRegion.getByText("My Android App").first()).toBeVisible();

    const manifestRevert = androidRegion.getByRole("button", { name: copy.editor.dark.revert });
    await expect(manifestRevert).toBeVisible();
    await manifestRevert.click();
    await expect(androidRegion.getByLabel(copy.editor.manifest.useDifferent)).toBeVisible();

    // The regular/dark controls remain in the left editor column.
    await expect(page.getByRole("heading", { name: copy.editor.dark.heading })).toBeVisible();

    // Exactly one Generate action exists on the page, in the left column, clear of the previews column.
    const generateButtons = page.getByRole("button", { name: copy.editor.generate });
    await expect(generateButtons).toHaveCount(1);
    const generateBox = await generateButtons.boundingBox();
    const androidBox = await androidRegion.boundingBox();
    expect(generateBox).not.toBeNull();
    expect(androidBox).not.toBeNull();
    if (generateBox && androidBox) {
      expect(generateBox.x + generateBox.width).toBeLessThanOrEqual(androidBox.x + 1);
    }

    await generateButtons.click();
    await expect(page.getByRole("heading", { name: copy.ready.heading })).toBeVisible();
  });
}

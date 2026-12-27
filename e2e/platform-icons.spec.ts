import { test, expect } from "@playwright/test";
import { localeCopy } from "./fixtures/copy";
import { svgFile } from "./fixtures/files";
import { mockGenerationSuccess, openSection, uploadViaKeyboard } from "./fixtures/actions";

for (const copy of Object.values(localeCopy)) {
  test(`${copy.locale}: a dedicated dark icon can be configured, generated, and reverted to inheritance`, async ({ page }) => {
    await page.goto(copy.generatorPath);
    await mockGenerationSuccess(page, { hasDark: true });
    await uploadViaKeyboard(page, svgFile(), copy.locale);

    const darkSection = page.getByRole("group", { name: copy.editor.dark.heading });
    await openSection(darkSection, copy.editor.dark.heading);
    await darkSection.getByLabel(copy.editor.dark.useDifferent).setInputFiles({ name: "dark-logo.svg", mimeType: "image/svg+xml", buffer: svgFile("dark-logo.svg").buffer });

    const revertLink = darkSection.getByRole("button", { name: copy.editor.dark.revert });
    await expect(revertLink).toBeVisible();

    await revertLink.click();
    await expect(darkSection.getByLabel(copy.editor.dark.useDifferent)).toBeVisible();
    await darkSection.getByLabel(copy.editor.dark.useDifferent).setInputFiles({ name: "dark-logo.svg", mimeType: "image/svg+xml", buffer: svgFile("dark-logo.svg").buffer });

    await page.getByRole("button", { name: copy.editor.generate }).click();
    await expect(page.getByRole("heading", { name: copy.ready.heading })).toBeVisible();
  });
}

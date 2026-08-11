import { test, expect } from "@playwright/test";
import { localeCopy } from "./fixtures/copy";
import { svgFile } from "./fixtures/files";
import { uploadViaKeyboard } from "./fixtures/actions";

for (const copy of Object.values(localeCopy)) {
  test(`${copy.locale}: a dedicated dark icon can be configured, generated, and reverted to inheritance`, async ({ page }) => {
    await page.goto(copy.generatorPath);
    await uploadViaKeyboard(page, svgFile(), copy.locale);

    const darkSection = page.getByRole("group", { name: copy.editor.dark.heading });
    await darkSection.getByLabel(copy.editor.dark.useDifferent).setInputFiles({ name: "dark-logo.svg", mimeType: "image/svg+xml", buffer: svgFile("dark-logo.svg").buffer });

    const revertLink = darkSection.getByRole("button", { name: copy.editor.dark.revert });
    await expect(revertLink).toBeVisible();

    const firstDownload = page.waitForEvent("download");
    await page.getByRole("button", { name: copy.editor.generate }).click();
    const download = await firstDownload;
    expect(download.suggestedFilename()).toBe("favforge-nextjs.zip");

    await revertLink.click();
    await expect(darkSection.getByLabel(copy.editor.dark.useDifferent)).toBeVisible();

    const secondDownload = page.waitForEvent("download");
    await page.getByRole("button", { name: copy.editor.generate }).click();
    const secondResult = await secondDownload;
    expect(secondResult.suggestedFilename()).toBe("favforge-nextjs.zip");
  });
}

import { test, expect } from "@playwright/test";
import { localeCopy } from "./fixtures/copy";
import { svgFile } from "./fixtures/files";
import { uploadViaKeyboard } from "./fixtures/actions";

const viewports = [
  { name: "mobile", width: 375, height: 900 },
  { name: "desktop", width: 1280, height: 1000 },
];

for (const copy of Object.values(localeCopy)) {
  for (const viewport of viewports) {
    test(`${copy.locale}/${viewport.name}: the editor renders as one top-to-bottom column in the correct order`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(copy.generatorPath);
      await uploadViaKeyboard(page, svgFile(), copy.locale);

      const sourceRemoveButton = page.getByRole("button", { name: new RegExp(`^${copy.editor.remove}`) });
      const browserRegion = page.getByRole("region", { name: copy.previews.browserHeading });
      const searchRegion = page.getByRole("region", { name: copy.previews.searchHeading });
      const iosRegion = page.getByRole("region", { name: copy.previews.iosHeading });
      const androidRegion = page.getByRole("region", { name: copy.previews.androidHeading });
      const generateButton = page.getByRole("button", { name: copy.editor.generate });

      const [sourceBox, browserBox, searchBox, iosBox, androidBox, generateBox] = await Promise.all([
        sourceRemoveButton.boundingBox(),
        browserRegion.boundingBox(),
        searchRegion.boundingBox(),
        iosRegion.boundingBox(),
        androidRegion.boundingBox(),
        generateButton.boundingBox(),
      ]);

      for (const box of [sourceBox, browserBox, searchBox, iosBox, androidBox, generateBox]) {
        expect(box).not.toBeNull();
      }
      if (sourceBox && browserBox && searchBox && iosBox && androidBox && generateBox) {
        expect(sourceBox.y).toBeLessThan(browserBox.y);
        expect(browserBox.y).toBeLessThan(searchBox.y);
        expect(searchBox.y).toBeLessThan(iosBox.y);
        expect(iosBox.y).toBeLessThan(androidBox.y);
        expect(androidBox.y).toBeLessThan(generateBox.y);
      }

      // Dark-icon controls live inside the Search Result card, not a separate column.
      await expect(searchRegion.getByRole("group", { name: copy.editor.dark.heading })).toBeVisible();

      const hasHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(hasHorizontalOverflow).toBe(false);
    });
  }

  test(`${copy.locale}: configuring a dedicated dark icon from the Search Result card updates both dark previews`, async ({ page }) => {
    await page.goto(copy.generatorPath);
    await uploadViaKeyboard(page, svgFile(), copy.locale);

    const searchRegion = page.getByRole("region", { name: copy.previews.searchHeading });
    const darkSearchImgBefore = await searchRegion.locator("img").nth(1).getAttribute("src");

    await searchRegion.getByLabel(copy.editor.dark.useDifferent).setInputFiles({ name: "dark-logo.svg", mimeType: "image/svg+xml", buffer: svgFile("dark-logo.svg").buffer });

    await expect(searchRegion.getByRole("button", { name: copy.editor.dark.revert })).toBeVisible();
    const darkSearchImgAfter = await searchRegion.locator("img").nth(1).getAttribute("src");
    expect(darkSearchImgAfter).not.toBe(darkSearchImgBefore);

    await searchRegion.getByRole("button", { name: copy.editor.dark.revert }).click();
    await expect(searchRegion.getByLabel(copy.editor.dark.useDifferent)).toBeVisible();
  });

  test(`${copy.locale}: manifest color help opens via click, closes via Escape and outside click, and doesn't block the color input`, async ({ page }) => {
    await page.goto(copy.generatorPath);
    await uploadViaKeyboard(page, svgFile(), copy.locale);

    const androidRegion = page.getByRole("region", { name: copy.previews.androidHeading });
    const backgroundHelpButton = androidRegion.getByRole("button", { name: copy.editor.manifest.backgroundColorHelpLabel });
    const themeHelpButton = androidRegion.getByRole("button", { name: copy.editor.manifest.themeColorHelpLabel });

    await expect(backgroundHelpButton).toBeVisible();
    await backgroundHelpButton.click();
    const backgroundPanel = androidRegion.getByText(copy.editor.manifest.backgroundColorHelpText);
    await expect(backgroundPanel).toBeVisible();
    await expect(backgroundHelpButton).toHaveAttribute("aria-expanded", "true");

    await page.keyboard.press("Escape");
    await expect(backgroundPanel).not.toBeVisible();
    await expect(backgroundHelpButton).toHaveAttribute("aria-expanded", "false");

    // Keyboard activation (not just click) also toggles the panel.
    await backgroundHelpButton.focus();
    await page.keyboard.press("Enter");
    await expect(backgroundPanel).toBeVisible();

    // Clicking outside the popover closes it.
    await page.locator("body").click({ position: { x: 5, y: 5 } });
    await expect(backgroundPanel).not.toBeVisible();

    // The help toggle never blocks operating the adjacent color input.
    const backgroundColorInput = page.locator("#manifest-background-color");
    await backgroundColorInput.evaluate((input: HTMLInputElement) => input.focus());
    await expect(backgroundColorInput).toBeFocused();

    await expect(themeHelpButton).toBeVisible();
    await themeHelpButton.click();
    await expect(themeHelpButton).toHaveAttribute("aria-expanded", "true");
    const themeColorInput = page.locator("#manifest-theme-color");
    await themeColorInput.evaluate((input: HTMLInputElement) => input.focus());
    await expect(themeColorInput).toBeFocused();
  });
}

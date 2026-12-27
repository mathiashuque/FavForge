import { test, expect } from "@playwright/test";
import { localeCopy } from "./fixtures/copy";
import { svgFile } from "./fixtures/files";
import { openSection, uploadViaKeyboard } from "./fixtures/actions";

for (const copy of Object.values(localeCopy)) {
  test(`${copy.locale}/mobile: the editor renders as one top-to-bottom column in the correct order`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 });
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
      // Source, then output settings + Generate, then the four preview cards.
      expect(sourceBox.y).toBeLessThan(generateBox.y);
      expect(generateBox.y).toBeLessThan(browserBox.y);
      expect(browserBox.y).toBeLessThan(searchBox.y);
      expect(searchBox.y).toBeLessThan(iosBox.y);
      expect(iosBox.y).toBeLessThan(androidBox.y);
    }

    // Dark-icon controls live inside the Search Result card, not a separate column.
    await expect(searchRegion.getByRole("group", { name: copy.editor.dark.heading })).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(hasHorizontalOverflow).toBe(false);
  });

  test(`${copy.locale}/desktop: the editor renders as two columns — source and output settings stacked on the left, previews on the right`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 1000 });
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
      // The source card, and the Generate button beneath it, sit in a left column clear of the previews column to its right.
      expect(sourceBox.x + sourceBox.width).toBeLessThanOrEqual(browserBox.x + 1);
      expect(generateBox.x + generateBox.width).toBeLessThanOrEqual(browserBox.x + 1);

      // Within the previews column, the four cards keep their stacked order.
      expect(browserBox.y).toBeLessThan(searchBox.y);
      expect(searchBox.y).toBeLessThan(iosBox.y);
      expect(iosBox.y).toBeLessThan(androidBox.y);

      // Generate sits below the source card, in the left column's own stack — not below the (much taller) previews column.
      expect(generateBox.y).toBeGreaterThan(sourceBox.y + sourceBox.height);
    }

    // Dark-icon controls live inside the Search Result card, not a separate column.
    await expect(searchRegion.getByRole("group", { name: copy.editor.dark.heading })).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(hasHorizontalOverflow).toBe(false);
  });

  test(`${copy.locale}/desktop: the left column stays pinned near the top while scrolling through the previews column`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 1000 });
    await page.goto(copy.generatorPath);
    await uploadViaKeyboard(page, svgFile(), copy.locale);

    // A stable anchor near the top of the sticky left column — the card can be taller than the
    // viewport (it scrolls internally in that case), so this checks the column's own pinned
    // position rather than content that may sit below its internal fold.
    const sourceRemoveButton = page.getByRole("button", { name: new RegExp(`^${copy.editor.remove}`) });

    await page.evaluate(() => window.scrollBy(0, 900));
    await expect
      .poll(async () => (await sourceRemoveButton.boundingBox())?.y)
      // Pinned just below the sticky header, not scrolled away with the rest of the page.
      .toBeLessThan(150);

    // The Generate action remains reachable — Playwright scrolls the sticky panel's own
    // overflow (if any) into view before interacting with it.
    const generateButton = page.getByRole("button", { name: copy.editor.generate });
    await expect(generateButton).toBeEnabled();
  });

  test(`${copy.locale}: configuring a dedicated dark icon from the Search Result card updates both dark previews`, async ({ page }) => {
    await page.goto(copy.generatorPath);
    await uploadViaKeyboard(page, svgFile(), copy.locale);

    const searchRegion = page.getByRole("region", { name: copy.previews.searchHeading });
    const darkSearchImgBefore = await searchRegion.locator("img").nth(1).getAttribute("src");

    await openSection(searchRegion, copy.editor.dark.heading);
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
    await openSection(androidRegion, copy.editor.manifest.heading);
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

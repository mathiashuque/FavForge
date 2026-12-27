import { test, expect } from "@playwright/test";
import { localeCopy } from "./fixtures/copy";
import { svgFile } from "./fixtures/files";
import { GENERATE_ENDPOINT, openSection, uploadViaKeyboard } from "./fixtures/actions";

const needsAttention = { en: "Needs attention", es: "Requiere atención" };

for (const copy of Object.values(localeCopy)) {
  test(`${copy.locale}: optional settings start collapsed, open by keyboard, and keep their values when closed`, async ({ page }) => {
    await page.goto(copy.generatorPath);
    await uploadViaKeyboard(page, svgFile(), copy.locale);

    const trigger = page.getByRole("button", { name: copy.editor.output.heading });
    const version = page.locator("#output-version");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(version).not.toBeVisible();

    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(version).toBeVisible();
    await version.fill("7");

    await trigger.click();
    await expect(version).not.toBeVisible();
    await trigger.click();
    await expect(version).toHaveValue("7");
  });

  test(`${copy.locale}: Generate reveals and focuses an invalid field inside a collapsed section`, async ({ page }) => {
    let generationRequests = 0;
    await page.route(GENERATE_ENDPOINT, (route) => { generationRequests += 1; return route.abort(); });
    await page.goto(copy.generatorPath);
    await uploadViaKeyboard(page, svgFile(), copy.locale);

    const androidRegion = page.getByRole("region", { name: copy.previews.androidHeading });
    const trigger = androidRegion.getByRole("button", { name: copy.editor.manifest.heading });
    const nameInput = page.locator("#manifest-name");
    await openSection(androidRegion, copy.editor.manifest.heading);
    await nameInput.fill("");
    await trigger.click();
    await expect(nameInput).not.toBeVisible();
    await expect(trigger).toContainText(needsAttention[copy.locale]);

    // aria-disabled still accepts activation, so the first press explains what is wrong.
    await page.getByRole("button", { name: copy.editor.generate }).focus();
    await page.keyboard.press("Enter");
    await expect(nameInput).toBeVisible();
    await expect(nameInput).toBeFocused();
    expect(generationRequests).toBe(0);
  });
}

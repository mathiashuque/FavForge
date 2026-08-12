import { expect, test } from "@playwright/test";
import { generationResult, GENERATE_ENDPOINT, uploadViaKeyboard } from "./fixtures/actions";
import { localeCopy } from "./fixtures/copy";
import { svgFile } from "./fixtures/files";

const copy = localeCopy.en;

test("an open ready workspace becomes expired and removes download actions without a reload", async ({ page }) => {
  await page.route(GENERATE_ENDPOINT, (route) => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ result: generationResult({ expiresAt: Date.now() + 2_500 }) }),
  }));
  await page.goto(copy.generatorPath);
  await uploadViaKeyboard(page, svgFile());
  await page.getByRole("button", { name: copy.editor.generate }).click();

  await expect(page.getByRole("heading", { name: copy.ready.heading })).toBeVisible();
  await expect(page.getByRole("button", { name: copy.ready.download })).toBeVisible();
  await expect(page.getByRole("heading", { name: copy.ready.recoveryHeading })).toBeVisible({ timeout: 7_000 });
  await expect(page.getByRole("button", { name: copy.ready.download })).toHaveCount(0);
});

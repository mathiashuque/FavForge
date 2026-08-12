import { test, expect } from "@playwright/test";
import { localeCopy } from "./fixtures/copy";
import { svgFile } from "./fixtures/files";
import { GENERATE_ENDPOINT, generationResult, uploadViaKeyboard } from "./fixtures/actions";

const copy = localeCopy.es;

test("a server error shows a localized alert, preserves editor state, and a retry succeeds", async ({ page }) => {
  await page.goto(copy.generatorPath);
  await uploadViaKeyboard(page, svgFile(), "es");

  await page.getByLabel(copy.editor.regular.padding).fill("20");
  await expect(page.getByLabel(copy.editor.regular.padding)).toHaveValue("20");

  let firstRequestIntercepted = false;
  await page.route(GENERATE_ENDPOINT, async (route) => {
    if (firstRequestIntercepted) {
      await route.continue();
      return;
    }
    firstRequestIntercepted = true;
    await route.fulfill({
      status: 500,
      contentType: "application/json",
      body: JSON.stringify({ error: { code: "INTERNAL_ERROR", message: "Server error", details: [] } }),
    });
  });

  await page.getByRole("button", { name: copy.editor.generate }).click();

  await expect(page.getByRole("alert").filter({ hasText: copy.generation.errorInternal })).toBeVisible();
  await expect(page.getByRole("button", { name: copy.editor.remove })).toBeEnabled();
  await expect(page.getByLabel(copy.editor.regular.padding)).toHaveValue("20");
  await expect(page.getByText("logo.svg")).toBeVisible();
  await expect(page.getByText(copy.generation.readyHeading, { exact: true })).not.toBeVisible();

  await page.unroute(GENERATE_ENDPOINT);
  await page.route(GENERATE_ENDPOINT, (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ result: generationResult() }) }));
  await page.getByRole("button", { name: copy.editor.generate }).click();
  await expect(page.getByRole("heading", { name: copy.ready.heading })).toBeVisible();
});

import { test, expect } from "@playwright/test";
import { checkerCopy } from "./fixtures/checker-copy";

test("Spanish checker page renders localized copy", async ({ page }) => {
  await page.goto(checkerCopy.es.path);
  await expect(page.getByRole("heading", { name: checkerCopy.es.title })).toBeVisible();
  await expect(page.getByLabel(checkerCopy.es.urlLabel)).toBeVisible();
  await expect(page.getByRole("button", { name: checkerCopy.es.submit })).toBeVisible();
});

test("language switch from the checker page preserves the checker surface", async ({ page }) => {
  await page.goto(checkerCopy.en.path);
  await page.getByRole("link", { name: "Spanish" }).click();
  await expect(page).toHaveURL(/\/es\/checker$/);
  await expect(page.getByRole("heading", { name: checkerCopy.es.title })).toBeVisible();
});

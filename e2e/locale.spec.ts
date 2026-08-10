import { test, expect } from "@playwright/test";
import { localeCopy } from "./fixtures/copy";

for (const copy of Object.values(localeCopy)) {
  test.describe(`locale: ${copy.locale}`, () => {
    test(`renders the ${copy.locale} route with correct language and key copy`, async ({ page }) => {
      await page.goto(`/${copy.locale}`);

      await expect(page.locator("html")).toHaveAttribute("lang", copy.htmlLang);
      await expect(page.getByRole("heading", { name: copy.heroTitle })).toBeVisible();
      await expect(page.getByRole("button", { name: copy.uploadAriaLabel })).toBeVisible();
    });
  });
}

test("switching language navigates to the corresponding locale route without touching /api", async ({ page }) => {
  const apiRequests: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.pathname.startsWith("/api")) apiRequests.push(url.pathname);
  });

  await page.goto("/en");
  await page.getByRole("link", { name: "Spanish" }).click();
  await expect(page).toHaveURL(/\/es$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");

  await page.getByRole("link", { name: "Inglés" }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  expect(apiRequests).toEqual([]);
});

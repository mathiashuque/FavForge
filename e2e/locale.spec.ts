import { test, expect } from "@playwright/test";
import { localeCopy } from "./fixtures/copy";

for (const copy of Object.values(localeCopy)) {
  test.describe(`locale: ${copy.locale}`, () => {
    test(`renders the ${copy.locale} landing page with correct language and no upload UI`, async ({ page }) => {
      await page.goto(copy.landingPath);

      await expect(page.locator("html")).toHaveAttribute("lang", copy.htmlLang);
      await expect(page.getByRole("heading", { name: copy.landingHeroTitle, level: 1 })).toBeVisible();
      await expect(page.getByRole("link", { name: copy.landingPrimaryCta })).toBeVisible();
      await expect(page.getByRole("button", { name: copy.uploadAriaLabel })).not.toBeVisible();
      await expect(page.locator('input[type="file"]')).toHaveCount(0);
    });

    test(`renders the ${copy.locale} generator route with the localized upload/editor flow`, async ({ page }) => {
      await page.goto(copy.generatorPath);

      await expect(page.locator("html")).toHaveAttribute("lang", copy.htmlLang);
      await expect(page.getByRole("heading", { name: copy.generator.title, level: 1 })).toBeVisible();
      await expect(page.getByRole("button", { name: copy.uploadAriaLabel })).toBeVisible();
    });
  });
}

for (const copy of Object.values(localeCopy)) {
  test(`the ${copy.locale} landing page describes the package, not an API`, async ({ page }) => {
    await page.goto(copy.landingPath);

    await expect(page.getByRole("heading", { name: copy.package.heading })).toBeVisible();
    for (const file of copy.package.files) {
      await expect(page.getByText(file, { exact: true })).toBeVisible();
    }
    await expect(page.getByRole("link", { name: copy.landingSecondaryCta })).toHaveAttribute("href", "#package");

    const bodyText = (await page.locator("body").innerText()).toLowerCase();
    expect(bodyText).not.toContain("api");
    expect(bodyText).not.toContain("/api/v1");
    expect(bodyText).not.toContain("curl");
  });
}

test("the landing primary CTA navigates to the localized generator route", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: localeCopy.en.landingPrimaryCta }).click();
  await expect(page).toHaveURL(/\/generator$/);

  await page.goto("/es");
  await page.getByRole("link", { name: localeCopy.es.landingPrimaryCta }).click();
  await expect(page).toHaveURL(/\/es\/generator$/);
});

test("language switching preserves the landing surface", async ({ page }) => {
  const apiRequests: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.pathname.startsWith("/api")) apiRequests.push(url.pathname);
  });

  await page.goto("/");
  await page.getByRole("link", { name: localeCopy.en.navigation.spanish }).click();
  await expect(page).toHaveURL(/\/es$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");

  await page.getByRole("link", { name: localeCopy.es.navigation.english }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  expect(apiRequests).toEqual([]);
});

test("language switching preserves the generator surface", async ({ page }) => {
  await page.goto("/generator");
  await page.getByRole("link", { name: localeCopy.en.navigation.spanish }).click();
  await expect(page).toHaveURL(/\/es\/generator$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");

  await page.getByRole("link", { name: localeCopy.es.navigation.english }).click();
  await expect(page).toHaveURL(/\/generator$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("the generator header logo returns to the localized landing page", async ({ page }) => {
  await page.goto("/es/generator");
  await page.getByRole("link", { name: localeCopy.es.navigation.home }).click();
  await expect(page).toHaveURL(/\/es$/);
});

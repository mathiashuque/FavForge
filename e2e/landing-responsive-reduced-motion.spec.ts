import { test, expect } from "@playwright/test";
import { localeCopy } from "./fixtures/copy";

const copy = localeCopy.en;

test.use({ viewport: { width: 375, height: 667 }, contextOptions: { reducedMotion: "reduce" } });

test("the landing page stays usable at a narrow mobile viewport with reduced motion", async ({ page }) => {
  await page.goto(copy.landingPath);

  const hasHorizontalOverflow = () =>
    page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

  expect(await hasHorizontalOverflow()).toBe(false);

  await expect(page.getByRole("heading", { name: copy.landingHeroTitle, level: 1 })).toBeVisible();
  const primaryCta = page.getByRole("link", { name: copy.landingPrimaryCta });
  await expect(primaryCta).toBeVisible();

  await primaryCta.click();
  await expect(page).toHaveURL(/\/generator$/);
  await expect(page.getByRole("button", { name: copy.uploadAriaLabel })).toBeVisible();
  expect(await hasHorizontalOverflow()).toBe(false);
});

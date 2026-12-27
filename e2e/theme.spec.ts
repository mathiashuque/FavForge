import { test, expect, type Page } from "@playwright/test";

const LIGHT_PAPER = "rgb(251, 251, 252)";
const DARK_PAPER = "rgb(22, 24, 29)";

const paper = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const toggle = (page: Page, name = "Switch between light and dark theme") => page.getByRole("button", { name });

test("the first visit follows the operating system theme, live", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  expect(await paper(page)).toBe(DARK_PAPER);

  await page.emulateMedia({ colorScheme: "light" });
  await expect.poll(() => paper(page)).toBe(LIGHT_PAPER);
});

test("a chosen theme beats the operating system and survives reload and navigation", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await toggle(page).click();
  await expect.poll(() => paper(page)).toBe(DARK_PAPER);

  await page.reload();
  expect(await paper(page)).toBe(DARK_PAPER);

  await page.getByRole("link", { name: "Check a site" }).click();
  await expect(page).toHaveURL(/\/checker$/);
  expect(await paper(page)).toBe(DARK_PAPER);

  await toggle(page).click();
  await expect.poll(() => paper(page)).toBe(LIGHT_PAPER);
});

test("a chosen theme survives switching language in both directions", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/generator");
  await toggle(page).click();
  await expect.poll(() => paper(page)).toBe(DARK_PAPER);

  await page.getByRole("link", { name: "Spanish" }).click();
  await expect(page).toHaveURL(/\/es\/generator$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect.poll(() => paper(page)).toBe(DARK_PAPER);
  await expect(toggle(page, "Cambiar entre tema claro y oscuro")).toBeVisible();

  await page.getByRole("link", { name: "Inglés" }).click();
  await expect(page).toHaveURL(/\/generator$/);
  await expect.poll(() => paper(page)).toBe(DARK_PAPER);
});

test("a saved theme is applied before the body is parsed, without console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => {
    localStorage.setItem("favforge-theme", "dark");
    new MutationObserver((_, observer) => {
      if (!document.body) return;
      observer.disconnect();
      (window as unknown as { themeAtBody?: string }).themeAtBody = document.documentElement.dataset.theme;
    }).observe(document, { childList: true, subtree: true });
  });
  await page.goto("/");

  expect(await page.evaluate(() => (window as unknown as { themeAtBody?: string }).themeAtBody)).toBe("dark");
  await expect(toggle(page)).toBeVisible();
  expect(errors).toEqual([]);
});

test("the toggle works when browser storage is blocked", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get: () => { throw new Error("blocked"); } });
  });
  await page.goto("/");
  await toggle(page).click();
  await expect.poll(() => paper(page)).toBe(DARK_PAPER);
});

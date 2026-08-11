import { test, expect } from "@playwright/test";

const surfaces = [
  { path: "/", locale: "en", generator: "/generator", checker: "/checker", labels: { generator: "Open generator", checker: "Check a site", language: "Spanish" } },
  { path: "/generator", locale: "en", generator: "/generator", checker: "/checker", labels: { generator: "Open generator", checker: "Check a site", language: "Spanish" } },
  { path: "/checker", locale: "en", generator: "/generator", checker: "/checker", labels: { generator: "Open generator", checker: "Check a site", language: "Spanish" } },
  { path: "/your-favicon-is-ready?result=temporary-result", locale: "en", generator: "/generator", checker: "/checker", labels: { generator: "Open generator", checker: "Check a site", language: "Spanish" } },
  { path: "/es", locale: "es", generator: "/es/generator", checker: "/es/checker", labels: { generator: "Abrir el generador", checker: "Revisar un sitio", language: "Inglés" } },
  { path: "/es/generator", locale: "es", generator: "/es/generator", checker: "/es/checker", labels: { generator: "Abrir el generador", checker: "Revisar un sitio", language: "Inglés" } },
  { path: "/es/checker", locale: "es", generator: "/es/generator", checker: "/es/checker", labels: { generator: "Abrir el generador", checker: "Revisar un sitio", language: "Inglés" } },
  { path: "/es/tu-favicon-esta-listo?result=temporary-result", locale: "es", generator: "/es/generator", checker: "/es/checker", labels: { generator: "Abrir el generador", checker: "Revisar un sitio", language: "Inglés" } },
];

for (const surface of surfaces) {
  test(`persistent navigation is available on ${surface.path}`, async ({ page }) => {
    await page.goto(surface.path);

    await expect(page.getByRole("link", { name: surface.labels.generator })).toHaveAttribute("href", surface.generator);
    await expect(page.getByRole("link", { name: surface.labels.checker })).toHaveAttribute("href", surface.checker);
    await expect(page.getByRole("link", { name: surface.labels.language })).toBeVisible();

    const header = page.locator("header");
    await expect(header).toBeVisible();
    expect(await header.evaluate((element) => getComputedStyle(element).position)).toBe("sticky");
  });
}

test("active primary navigation retains link semantics", async ({ page }) => {
  await page.goto("/generator");
  await expect(page.getByRole("link", { name: "Open generator" })).toHaveAttribute("aria-current", "page");

  await page.goto("/checker");
  await expect(page.getByRole("link", { name: "Check a site" })).toHaveAttribute("aria-current", "page");
});

test("the header stays visible while scrolling and the skip link reaches main content", async ({ page }) => {
  await page.goto("/generator");

  await page.evaluate(() => window.scrollTo(0, 600));
  expect(await page.locator("header").evaluate((element) => element.getBoundingClientRect().top)).toBe(0);

  await page.keyboard.press("Tab");
  const skipLink = page.getByRole("link", { name: "Skip to content" });
  await expect(skipLink).toBeVisible();
  await skipLink.press("Enter");
  await expect(page).toHaveURL(/\/generator#main$/);
});

test("ready language switching keeps its opaque result identifier", async ({ page }) => {
  await page.goto("/your-favicon-is-ready?result=temporary-result");
  await page.getByRole("link", { name: "Spanish" }).click();
  await expect(page).toHaveURL(/\/es\/tu-favicon-esta-listo\?result=temporary-result$/);
});

test.describe("narrow navigation", () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test("keeps every control visible without horizontal overflow", async ({ page }) => {
    await page.goto("/es/checker");
    await expect(page.getByRole("link", { name: "Abrir el generador" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Revisar un sitio" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Inglés" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  });
});

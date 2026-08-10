import { test, expect, request } from "@playwright/test";

test.describe("legacy /en redirects", () => {
  test("/en permanently redirects to / while browser-followed navigation lands on the landing page", async ({ page }) => {
    await page.goto("/en");
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });

  test("/en/generator permanently redirects to /generator", async ({ page }) => {
    await page.goto("/en/generator");
    await expect(page).toHaveURL(/\/generator$/);
  });

  test("/en returns a 308 with Location: / at the HTTP level", async ({ baseURL }) => {
    const context = await request.newContext();
    const response = await context.get(`${baseURL}/en`, { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    expect(response.headers()["location"]).toBe("/");
    await context.dispose();
  });

  test("/en/generator returns a 308 with Location: /generator at the HTTP level", async ({ baseURL }) => {
    const context = await request.newContext();
    const response = await context.get(`${baseURL}/en/generator`, { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    expect(response.headers()["location"]).toBe("/generator");
    await context.dispose();
  });

  test("an English-prefixed path with a query string redirects and preserves it", async ({ baseURL }) => {
    const context = await request.newContext();
    const response = await context.get(`${baseURL}/en/generator?ref=old-link`, { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    expect(response.headers()["location"]).toBe("/generator?ref=old-link");
    await context.dispose();
  });
});

test("an Accept-Language: es request to / still resolves to the English landing page without redirect", async ({ baseURL }) => {
  const context = await request.newContext({ extraHTTPHeaders: { "Accept-Language": "es" } });
  const response = await context.get(`${baseURL}/`, { maxRedirects: 0 });
  expect(response.status()).toBe(200);
  const body = await response.text();
  expect(body).toContain('<html lang="en"');
  await context.dispose();
});

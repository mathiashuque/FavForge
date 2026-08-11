import { expect, request, test } from "@playwright/test";

test("both canonical ready-workspace paths render their localized document and preserve the result query", async ({ page }) => {
  await page.goto("/your-favicon-is-ready?result=english-result");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "/your-favicon-is-ready");
  await expect(page.getByRole("link", { name: "Spanish" })).toHaveAttribute("href", "/es/tu-favicon-esta-listo?result=english-result");

  await page.goto("/es/tu-favicon-esta-listo?result=spanish-result");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "/es/tu-favicon-esta-listo");
  await expect(page.getByRole("link", { name: "Inglés" })).toHaveAttribute("href", "/your-favicon-is-ready?result=spanish-result");
});

test("unsupported locale and ready-workspace slug paths remain unavailable", async ({ baseURL }) => {
  const context = await request.newContext();

  for (const path of ["/fr", "/fr/generator", "/es/your-favicon-is-ready"]) {
    const response = await context.get(`${baseURL}${path}`, { maxRedirects: 0 });
    expect(response.status(), path).toBe(404);
  }

  await context.dispose();
});

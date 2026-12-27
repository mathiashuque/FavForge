import { test, expect } from "@playwright/test";
import { CHECK_ENDPOINT, checkerCopy, samplePerfectReport } from "./fixtures/checker-copy";

const landing = {
  en: { path: "/", heading: "Check the site you already have", heroLink: "Already have a site? Score its SEO", empty: "Enter a website address", score: "10 out of 10" },
  es: { path: "/es", heading: "Revisa el sitio que ya tienes", heroLink: "¿Ya tienes un sitio? Califica su SEO", empty: "Ingresa una dirección", score: "10 de 10" },
};

for (const locale of ["en", "es"] as const) {
  const copy = landing[locale];
  const checker = checkerCopy[locale];

  test(`${locale}: the landing page introduces the checker and starts a check from its own field`, async ({ page }) => {
    const requests: unknown[] = [];
    await page.route(CHECK_ENDPOINT, (route) => {
      requests.push(route.request().postDataJSON());
      return route.fulfill({ contentType: "application/json", body: JSON.stringify(samplePerfectReport()) });
    });
    await page.goto(copy.path);
    await page.getByRole("link", { name: copy.heroLink }).click();
    await expect(page.getByRole("heading", { name: copy.heading })).toBeInViewport();

    await page.getByLabel(checker.urlLabel).fill("example.com/pricing");
    await page.getByRole("button", { name: checker.submit }).click();

    await expect(page.getByRole("heading", { name: copy.score })).toBeVisible();
    expect(new URL(page.url()).pathname + new URL(page.url()).search).toBe(checker.path);
    await expect(page.getByLabel(checker.urlLabel)).toHaveValue("https://example.com/pricing");
    expect(requests).toEqual([{ url: "https://example.com/pricing" }]);
  });

  test(`${locale}: an empty address is explained in place`, async ({ page }) => {
    await page.goto(copy.path);
    await page.getByRole("button", { name: checker.submit }).click();
    await expect(page.getByRole("alert").filter({ hasText: copy.empty })).toBeVisible();
    expect(new URL(page.url()).pathname).toBe(copy.path);
  });
}

import { test, expect } from "@playwright/test";

const surfaces = [
  { path: "/", description: "FavForge is a developer-focused portfolio project for previewing and generating favicon packages." },
  { path: "/generator", description: "FavForge is a developer-focused portfolio project for previewing and generating favicon packages." },
  { path: "/checker", description: "FavForge is a developer-focused portfolio project for previewing and generating favicon packages." },
  { path: "/your-favicon-is-ready", description: "FavForge is a developer-focused portfolio project for previewing and generating favicon packages." },
  { path: "/es", description: "FavForge es un proyecto de portafolio para desarrolladores enfocado en previsualizar y generar paquetes de favicons." },
  { path: "/es/generator", description: "FavForge es un proyecto de portafolio para desarrolladores enfocado en previsualizar y generar paquetes de favicons." },
  { path: "/es/checker", description: "FavForge es un proyecto de portafolio para desarrolladores enfocado en previsualizar y generar paquetes de favicons." },
  { path: "/es/tu-favicon-esta-listo", description: "FavForge es un proyecto de portafolio para desarrolladores enfocado en previsualizar y generar paquetes de favicons." },
];

for (const surface of surfaces) {
  test(`the shared footer appears exactly once on ${surface.path}`, async ({ page }) => {
    await page.goto(surface.path);

    const footers = page.locator("footer");
    await expect(footers).toHaveCount(1);
    await expect(footers.getByText(surface.description)).toBeVisible();
  });
}

test("the ready page's recovery state (no result query) still renders the shared footer", async ({ page }) => {
  await page.goto("/your-favicon-is-ready");
  await expect(page.getByRole("heading", { name: "Your package is no longer available" })).toBeVisible();

  const footers = page.locator("footer");
  await expect(footers).toHaveCount(1);
  await expect(footers.getByText("FavForge is a developer-focused portfolio project for previewing and generating favicon packages.")).toBeVisible();
});

test("the footer follows main content in document order", async ({ page }) => {
  await page.goto("/checker");
  const order = await page.evaluate(() => {
    const main = document.querySelector("main");
    const footer = document.querySelector("footer");
    if (!main || !footer) return "missing";
    return main.compareDocumentPosition(footer) & Node.DOCUMENT_POSITION_FOLLOWING ? "footer-after-main" : "footer-before-main";
  });
  expect(order).toBe("footer-after-main");
});

for (const { path, credit } of [{ path: "/", credit: "Forged, pixel by pixel, by" }, { path: "/es", credit: "Forjado píxel a píxel por" }]) {
  test(`the footer credits the author and links to their portfolio on ${path}`, async ({ page }) => {
    await page.goto(path);
    const footer = page.locator("footer");
    await expect(footer.getByText(credit)).toBeVisible();
    await expect(footer.getByRole("link", { name: "Mathias Huque" })).toHaveAttribute("href", "https://mathiashuque.dev");
  });
}

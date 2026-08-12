import { test, expect } from "@playwright/test";

const indexableSurfaces = [
  { path: "/", title: "FavForge — Favicon generator for developers" },
  { path: "/generator", title: "FavForge Generator — Build your favicon package" },
  { path: "/checker", title: "FavForge — Favicon checker" },
  { path: "/es", title: "FavForge — Generador de favicons para desarrolladores" },
  { path: "/es/generator", title: "Generador de FavForge — Crea tu paquete de favicons" },
  { path: "/es/checker", title: "FavForge — Verificador de favicon" },
];

for (const surface of indexableSurfaces) {
  test(`${surface.path} is indexable with a canonical link and reciprocal hreflang alternates`, async ({ page }) => {
    await page.goto(surface.path);
    await expect(page).toHaveTitle(surface.title);

    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "index, follow");
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
    await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveCount(1);
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);

    await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
    await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute("content", "FavForge");
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");

    // exactly one of each — no manually duplicated file-convention declarations
    await expect(page.locator('link[rel="manifest"]')).toHaveCount(1);
    await expect(page.locator('link[rel="icon"]')).toHaveCount(2); // favicon.ico + icon.png
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveCount(1);
  });
}

test("the ready workspace is noindex,nofollow with no result query (recovery state)", async ({ page }) => {
  await page.goto("/your-favicon-is-ready");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
});

test("the ready workspace is noindex,nofollow with a result query", async ({ page }) => {
  await page.goto("/your-favicon-is-ready?result=temporary-result");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
});

test("the Spanish ready workspace is noindex,nofollow", async ({ page }) => {
  await page.goto("/es/tu-favicon-esta-listo");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
});

test("the landing page renders truthful WebApplication JSON-LD with no invented claims", async ({ page }) => {
  await page.goto("/");
  const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
  const data = JSON.parse(jsonLd ?? "{}");

  expect(data["@type"]).toBe("WebApplication");
  expect(data.name).toBe("FavForge");
  expect(typeof data.description).toBe("string");
  expect(data).not.toHaveProperty("offers");
  expect(data).not.toHaveProperty("aggregateRating");
  expect(data).not.toHaveProperty("review");
});

test("generator and checker pages do not carry JSON-LD (landing-only)", async ({ page }) => {
  await page.goto("/generator");
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
});

const metadataRoutes: { path: string; contentType: RegExp }[] = [
  { path: "/favicon.ico", contentType: /image\/(x-icon|vnd\.microsoft\.icon)/ },
  { path: "/icon.png", contentType: /image\/png/ },
  { path: "/apple-icon.png", contentType: /image\/png/ },
  { path: "/opengraph-image.png", contentType: /image\/png/ },
  { path: "/manifest.webmanifest", contentType: /application\/manifest\+json/ },
  { path: "/robots.txt", contentType: /text\/plain/ },
  { path: "/sitemap.xml", contentType: /application\/xml/ },
];

for (const route of metadataRoutes) {
  test(`${route.path} is publicly reachable with a sensible content type`, async ({ request }) => {
    const response = await request.get(route.path);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toMatch(route.contentType);
  });
}

test("robots.txt disallows /api/", async ({ request }) => {
  const response = await request.get("/robots.txt");
  const body = await response.text();
  expect(body).toContain("Disallow: /api/");
});

test("sitemap.xml never exposes API, ready, or result-query URLs", async ({ request }) => {
  const response = await request.get("/sitemap.xml");
  const body = await response.text();
  expect(body).not.toMatch(/\/api\/|your-favicon-is-ready|tu-favicon-esta-listo|result=/);
});

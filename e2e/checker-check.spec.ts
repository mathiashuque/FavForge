import { test, expect } from "@playwright/test";
import { CHECK_ENDPOINT, checkerCopy, samplePerfectReport, sampleNeedsAttentionReport } from "./fixtures/checker-copy";

test("English form submission returns a perfect summary from an intercepted report", async ({ page }) => {
  await page.goto(checkerCopy.en.path);
  await expect(page.getByRole("heading", { name: checkerCopy.en.title })).toBeVisible();

  await page.route(CHECK_ENDPOINT, async (route) => {
    const body = samplePerfectReport("https://example.com/");
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) });
  });

  await page.getByLabel(checkerCopy.en.urlLabel).fill("https://example.com");
  await page.getByRole("button", { name: checkerCopy.en.submit }).click();

  await expect(page.getByRole("heading", { name: checkerCopy.en.perfectHeading })).toBeVisible();
  await expect(page.getByRole("button", { name: checkerCopy.en.checkAnother })).toBeVisible();
});

test("pending state shows busy feedback and prevents double submission", async ({ page }) => {
  await page.goto(checkerCopy.en.path);

  let requestCount = 0;
  await page.route(CHECK_ENDPOINT, async (route) => {
    requestCount += 1;
    await new Promise((resolve) => setTimeout(resolve, 300));
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(samplePerfectReport("https://example.com/")) });
  });

  await page.getByLabel(checkerCopy.en.urlLabel).fill("https://example.com");
  const submitButton = page.getByRole("button", { name: checkerCopy.en.submit });
  await submitButton.click();

  await expect(page.getByRole("button", { name: checkerCopy.en.submitting })).toBeVisible();
  await expect(page.getByRole("button", { name: checkerCopy.en.submitting })).toHaveAttribute("aria-busy", "true");
  await page.getByRole("button", { name: checkerCopy.en.submitting }).click({ force: true });

  await expect(page.getByRole("heading", { name: checkerCopy.en.perfectHeading })).toBeVisible();
  expect(requestCount).toBe(1);
});

test("an unreachable-target error is shown and the entered URL is preserved", async ({ page }) => {
  await page.goto(checkerCopy.en.path);

  await page.route(CHECK_ENDPOINT, async (route) => {
    await route.fulfill({
      status: 502,
      contentType: "application/json",
      body: JSON.stringify({ error: { code: "UNREACHABLE_TARGET", message: "down", details: [] } }),
    });
  });

  await page.getByLabel(checkerCopy.en.urlLabel).fill("https://unreachable.example");
  await page.getByRole("button", { name: checkerCopy.en.submit }).click();

  await expect(page.getByRole("alert").filter({ hasText: checkerCopy.en.errorUnreachable })).toBeVisible();
  await expect(page.getByLabel(checkerCopy.en.urlLabel)).toHaveValue("https://unreachable.example");
});

test("grouped findings are collapsible by keyboard and warnings expand by default", async ({ page }) => {
  await page.goto(checkerCopy.en.path);

  await page.route(CHECK_ENDPOINT, async (route) => {
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(sampleNeedsAttentionReport("https://example.com/")) });
  });

  await page.getByLabel(checkerCopy.en.urlLabel).fill("https://example.com");
  await page.getByRole("button", { name: checkerCopy.en.submit }).click();
  await expect(page.getByRole("heading", { name: checkerCopy.en.needsAttentionHeading })).toBeVisible();

  const classicToggle = page.getByRole("button", { name: new RegExp(checkerCopy.en.categoryClassic) });
  await expect(classicToggle).toHaveAttribute("aria-expanded", "true");

  await classicToggle.focus();
  await page.keyboard.press("Enter");
  await expect(classicToggle).toHaveAttribute("aria-expanded", "false");

  await page.keyboard.press("Enter");
  await expect(classicToggle).toHaveAttribute("aria-expanded", "true");
});

test("preview cards fall back gracefully when no assets are available", async ({ page }) => {
  await page.goto(checkerCopy.en.path);

  await page.route(CHECK_ENDPOINT, async (route) => {
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(sampleNeedsAttentionReport("https://example.com/")) });
  });

  await page.getByLabel(checkerCopy.en.urlLabel).fill("https://example.com");
  await page.getByRole("button", { name: checkerCopy.en.submit }).click();

  await expect(page.getByText("No preview available").first()).toBeVisible();
});

test("narrow viewport keeps the form and result usable", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto(checkerCopy.en.path);
  await expect(page.getByLabel(checkerCopy.en.urlLabel)).toBeVisible();

  await page.route(CHECK_ENDPOINT, async (route) => {
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(samplePerfectReport("https://example.com/")) });
  });

  await page.getByLabel(checkerCopy.en.urlLabel).fill("https://example.com");
  await page.getByRole("button", { name: checkerCopy.en.submit }).click();
  await expect(page.getByRole("heading", { name: checkerCopy.en.perfectHeading })).toBeVisible();
});
